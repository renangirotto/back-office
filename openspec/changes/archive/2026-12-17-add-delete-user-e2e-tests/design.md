# Design

## Context

See `proposal.md` - Why. The repository already has Playwright specs for login
(`e2e/login.spec.ts`), signup (`e2e/signup.spec.ts`), edit-user
(`e2e/edit-user.spec.ts`), and new-user (`e2e/new-user.spec.ts`). The edit-user
and new-user specs demonstrate the `/dashboard/users` entry setup: seeding a
future-dated admin `_back-office-access` cookie and mocking the raw
`GET /api/users?page=1` contract. The delete-user service sends
`DELETE /api/users/<id>` through `httpRequest` with no body, and the dialog's
mutation on success shows the `User deleted` toast and invalidates the
`list-users` query; on error it shows the `Delete failed` toast and leaves the
dialog open.

## Goals / Non-Goals

**Goals:**

- Add isolated, parallel-safe Playwright tests in `e2e/delete-user.spec.ts`
  covering dialog opening from the first row, cancel, confirm, success with
  list refresh, and bad-request failure.
- Mock all API traffic (`/api/users` list `GET`, item `DELETE`, and OPTIONS
  preflight) at the browser boundary so no real request leaves the test.

**Non-Goals:**

- Change application code, services, dialog behavior, or Playwright
  configuration.
- Re-test login UI/session creation; tests seed the admin cookie directly.
- Add tests for other rows, pending-state guards, retry after failure, or
  non-dialog deletion paths.

## Decisions

- **Interpret "bad request" as HTTP 400.** The request's failure scenario is
  incomplete; the existing login, edit-user, and new-user specs use HTTP 400
  with a JSON error body, and the dialog `onError` path surfaces
  `Request failed with status 400`. Covering HTTP 400 matches that established
  contract and the existing `delete-user-dialog` spec.
- **Follow existing specs' local-helper structure.** Keep CORS headers,
  `fulfillPreflight`, request recording, cookie seeding, and page-opening
  helpers local to `e2e/delete-user.spec.ts`, matching `e2e/edit-user.spec.ts`.
  Extend `Access-Control-Allow-Methods` to `GET, DELETE, OPTIONS` because the
  flow performs list reads and delete requests.
- **Seed the session via `context.addCookies`.** Use a future-dated
  `expiration_date` in the JSON-encoded `_back-office-access` cookie with
  `role: "admin"`, matching the cookie contract read by `auth-provider` and
  `httpWrapper`. This keeps every test independent of login.
- **Mock raw API contracts.** The users list route returns raw rows with
  `first_name` and `last_name` (the UI composes the display name). The initial
  response contains `George Edwards` (id `7`) and `Janet Weaver` (id `12`); the
  refreshed response omits id `7` so the success test can assert the deleted
  row disappears. The delete route records the request method/path and whether
  a body exists, and returns either HTTP 204 with no body or HTTP 400 with a
  JSON error body.
- **Match `DELETE` explicitly inside the shared `**/api/users**` route.**
  Distinguish the list `GET /api/users?page=1` from `DELETE /api/users/7` by
  method and pathname; record and abort any unexpected method/path so calls
  cannot leak to the real service.
- **Guard cancel and opening at the network boundary.** Register the delete
  mock before navigation so opening and cancel scenarios can assert zero
  `DELETE` requests after the dialog opens/closes. For failure, assert no
  second list `GET` is sent after the 400 toast appears.
- **Assert user-visible outcomes with web-first assertions.** Open the dialog
  from the first row's `Delete user` button and scope title, description, and
  footer button interactions to the `dialog` named `Delete user`. Assert toast
  title/description text, dialog hidden/visible state, request method/path/body
  and counts, refreshed row visibility/counts, and the `/dashboard/users`
  pathname.

## Risks / Trade-offs

- **Ambiguous row/button names** → Both the row action and dialog title use
  "Delete user"; scope row button to the first user row and footer actions to
  the visible dialog.
- **Toast auto-dismissal timing** → Assert toast visibility immediately once the
  action completes; do not add sleeps.
- **Dialog closing animation** → `expect(dialog).toBeHidden()` auto-waits for
  the close transition and unmount.
- **Unexpected API calls leaking to the real service** → The route handler
  records and aborts any unexpected method/path, while preflight OPTIONS
  responses are fulfilled locally.
