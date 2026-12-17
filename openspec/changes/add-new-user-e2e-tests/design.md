# Design

## Context

See `proposal.md` - Why. The repository already has Playwright specs for login
(`e2e/login.spec.ts`), signup (`e2e/signup.spec.ts`), and edit-user
(`e2e/edit-user.spec.ts`). The edit-user spec demonstrates the page-entry
setup needed for `/dashboard/users`: seeding a future-dated admin
`_back-office-access` cookie and mocking the raw `GET /api/users?page=1`
contract. The signup spec demonstrates the equivalent NewUser field validation
copy and the `POST /api/register` payload/mocking pattern. The NewUser form
itself calls `POST /api/register` with `requiresAccess: false` and, on success,
closes its drawer, shows a success toast, and invalidates the `list-users`
query.

## Goals / Non-Goals

**Goals:**

- Add isolated, parallel-safe Playwright tests in `e2e/new-user.spec.ts` for
  the NewUser drawer entry, every field validation, error submission, and
  successful submission with list refresh.
- Mock all API traffic (`/api/users` and `/api/register`, including OPTIONS
  preflight) at the browser boundary so no real request leaves the test.

**Non-Goals:**

- Change application code, services, form behavior, or Playwright
  configuration.
- Re-test login UI/session creation; tests seed the admin cookie directly.
- Add tests for pagination, editing, deleting, or cancelling the NewUser form.

## Decisions

- **Follow existing specs' local-helper structure.** Keep CORS headers,
  `fulfillPreflight`, request recording, cookie seeding, and page-opening
  helpers local to `e2e/new-user.spec.ts`, matching `e2e/edit-user.spec.ts`
  and `e2e/signup.spec.ts`. Extend `Access-Control-Allow-Methods` to
  `GET, POST, OPTIONS` because the flow performs both list reads and
  registration posts.
- **Seed the session via `context.addCookies`.** Use a future-dated
  `expiration_date` in the JSON-encoded `_back-office-access` cookie with
  `role: "admin"`, matching the cookie contract read by `auth-provider` and
  `httpWrapper`. This keeps every test independent of login.
- **Mock raw API contracts.** The users list route returns raw rows with
  `first_name` and `last_name` (the UI composes the display name), and can
  return a refreshed response on the second `GET /api/users?page=1` that
  includes the created user. The register route records the JSON body and
  returns either a 400 error body or a 200 response with `token` and the
  response envelope fields.
- **Guard validation scenarios at the network boundary.** Register a
  `**/api/register` route that fulfills preflight, records the request, and
  aborts the call; assert the record has length zero after each validation
  error appears.
- **Parameterize validation cases.** Use a table of invalid field overrides
  and expected copy, mirroring the signup/login specs, while keeping distinct
  requirement coverage for empty submission, bad name formats, malformed email,
  short password, and mismatched confirmation.
- **Assert user-visible outcomes with web-first assertions.** Scope field
  interactions and errors to the visible `dialog` named `Add new user`; assert
  toast title/description text, drawer visibility/hidden state, request
  payloads/counts via polled assertions, refreshed row text, and the
  `/dashboard/users` pathname. Where WebKit hydration can reset controlled
  inputs, wait for the users row and form input hydration before filling.

## Risks / Trade-offs

- **Hydration resets in WebKit** → Wait for the list row and React props on a
  form input before filling, following the existing `openLoginPage` /
  `openSignupPage` hydration guard pattern.
- **Toast auto-dismissal timing** → Assert toast visibility immediately once
  the action completes; do not add sleeps.
- **Drawer closing animation** → `expect(drawer).toBeHidden()` auto-waits for
  the close transition and unmount.
- **Unexpected API calls leaking to the real service** → Route handlers for
  both API patterns record and abort any unexpected method/path, while
  preflight OPTIONS responses are fulfilled locally.
