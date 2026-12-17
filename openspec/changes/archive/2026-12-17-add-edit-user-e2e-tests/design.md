# Design

## Context

See `proposal.md` for motivation and `specs/edit-user-e2e-tests/spec.md` for
the required coverage.

The current seams that shape the tests:

- `app/dashboard/users/page.tsx` is a client page that fetches the users list
  through `GetListUsers` for the route's `page` query parameter (default `1`).
  Each row has an accessible `Edit user` button that opens a shared right-side
  Drawer and passes the row's `id`, `name`, and `email` to `EditUserForm`.
- `AuthProvider` reads the `_back-office-access` cookie on the client and
  redirects unauthenticated visitors to `/login` and non-admin visitors away
  from `/dashboard`. The cookie value is URI-encoded JSON containing
  `expiration_date`, `token`, `name`, and `role`.
- `forms/EditUser` prefills Full Name and Email from the selected row, uses
  `noValidate`, and validates with the shared name and email validators on
  submit, then on change. The row's `id` is kept outside the form fields.
- A valid submit calls `PutEditUser`, which sends `PUT /api/users/<id>` with
  only `{ name, email }` and requires access validation.
- `useEditUserQuery` shows a success toast titled `User updated` with
  description `The user was updated successfully.`, invalidates `list-users`,
  and closes the Drawer through `onUpdated`. On failure it shows an error toast
  titled `Update failed` with the normalized service error message and leaves
  the Drawer open.
- `httpWrapper` discards non-2xx bodies and throws
  `Request failed with status <status>`. It treats HTTP `204` as an empty
  success response without parsing JSON.
- `e2e/login.spec.ts` and `e2e/signup.spec.ts` establish the local patterns:
  accessible locators, `page.route()` mocks with CORS preflight handling,
  per-test request records, raw API-contract responses, and web-first
  assertions.

## Goals / Non-Goals

**Goals:**

- Add one self-contained `e2e/edit-user.spec.ts` covering every scenario in
  the delta spec.
- Reach the Edit User Drawer through the real dashboard UI, with an admin
  cookie and a mocked users list, without re-testing the login form.
- Exercise the real validation, mutation, toast, Drawer close, and list-refresh
  behavior while fulfilling every API response locally.
- Keep routes, validation copy, toast copy, request method, path, and payload
  as literal expectations in the spec so regressions are detected.

**Non-Goals:**

- Do not cover Cancel/Drawer dismissal, reopen reset behavior, pagination,
  delete, new-user creation, or visual styling/layout.
- Do not add an exhaustive boundary matrix beyond the requested field rules:
  required errors, single-part or short name parts, and malformed email.
- Do not test request-in-flight loading states, sign-out, accessibility
  audits, or unrelated pages.
- Do not refactor `e2e/login.spec.ts` or `e2e/signup.spec.ts`, extract shared
  utilities, alter Playwright projects/configuration, or change production
  code or API contracts.
- Do not add test-only app hooks, MSW, a mock server, or live API access.

## Decisions

### 1. Use a dedicated edit-user spec with local helpers

Create `e2e/edit-user.spec.ts` with a `test.describe("edit user", ...)` group.
Use the default `page` fixture and keep each test self-contained with its own
route handlers, list-response state, and request records. Playwright's fresh
context per test isolates cookies and browser state; no module-level mutable
state or serial mode is needed.

Keep CORS/preflight, admin-cookie, and page-opening helpers local to this spec.
Duplicating the small patterns from the login and signup specs avoids touching
existing coverage and keeps this change to one new file.

### 2. Seed the admin session cookie directly

Instead of driving the login UI, seed the browser context with an admin access
cookie before navigating. Use the literal cookie name `_back-office-access`
and encode the JSON value the same way the app stores/reads it:

```json
{
  "expiration_date": "<Date.now() + 24h in UTC string>",
  "token": "test-access-token",
  "name": "Test Admin",
  "role": "admin"
}
```

Add it with `context.addCookies` for the configured app origin and `/` path,
with a future expiration. The test must not import the app's cookie-name or
access-cookie constants as expected values. After navigating to
`/dashboard/users`, assert the pathname remains `/dashboard/users` and the
mocked table row is visible, proving the guard accepted the admin session.

### 3. Open the Drawer through the first mocked table row

Mock the users list with two contract-valid rows so the first row is a
meaningful choice:

- First row: id `7`, `first_name: "George"`, `last_name: "Edwards"`, email
  `george.edwards@reqres.in`.
- Second row: id `12`, `first_name: "Janet"`, `last_name: "Weaver"`, email
  `janet.weaver@reqres.in`.

Include the full raw list envelope (`page`, `per_page`, `total`,
`total_pages`, `data`, `support`, and `_meta`) even where the formatter ignores
fields. Wait for the `George Edwards` row to appear, then click the accessible
`Edit user` button scoped to that row.

Scope assertions and field interactions to the visible Drawer titled
`Edit User George Edwards`. Assert the title and prefilled Full Name/Email
values before editing, and assert no validation errors are present. Use
accessible `getByLabel` locators for `Full Name` and `Email`, the `Update`
button by role, and exact visible copy for validation and toast messages.
Playwright's web-first assertions handle Drawer, toast, and refetch waiting; do
not add fixed sleeps.

### 4. Mock the raw users API boundary and dispatch by method/path

Register an origin-agnostic `**/api/users**` route handler per test. Because the
pattern also matches `/api/users?page=1` and `/api/users/7` for several
methods, inspect the request method and pathname inside the handler:

- `OPTIONS`: fulfill `204` with CORS headers allowing `GET, PUT, OPTIONS` and
  headers `Content-Type, x-api-key`, then return without recording the
  preflight.
- `GET` on `/api/users` with `page=1`: return the raw list response for the
  scenario. For the success test, return the initial list for the first call
  and the refreshed list for the second call, using a per-test closure/counter.
- `PUT` on `/api/users/7`: record method, pathname, search, and parsed JSON
  body, then fulfill the scenario response. On validation-only tests, record
  the request and abort so an unexpected update is counted and cannot escape.

Record non-preflight requests in a typed per-test array. Assert only the
endpoint behavior under test: validation tests must show zero `PUT` requests;
the success test must show the initial `GET`, one `PUT /api/users/7` with the
literal body, and one refreshed `GET ?page=1`; the failure test must show one
`PUT` and no list refetch.

The failed update mock returns HTTP `400` with a JSON body such as
`{ "error": "Missing fields" }`. Assert the toast title `Update failed` and
description `Request failed with status 400`, not the discarded backend error
string. Also assert the Drawer remains visible with the edited values retained,
no `User updated` toast appears, and no second list `GET` occurred.

The successful update mock returns HTTP `204` with no body, which matches the
service's empty-success handling. After the updated row appears, assert the
Drawer is hidden, the success toast shows `User updated` and
`The user was updated successfully.`, the table row shows the refreshed name
and email, the route remains `/dashboard/users`, and the recorded list/update
requests match the expected sequence and payload. Waiting for the refreshed row
before asserting request counts ensures the invalidated query has settled.

### 5. Cover validation with independent cases and no update request

Start each validation test from the prefilled Drawer and use a small local
matrix so each invalid case gets a fresh context, mocked list, and PUT guard:

| Case | Field replacement | Expected exact error |
| --- | --- | --- |
| Empty submission | Clear Full Name and Email | `Full name is required.` and `Email is required.` |
| Single-part name | Full Name `John` | `Enter a first name and at least one surname, each at least 2 characters.` |
| Short name part | Full Name `John S` | `Enter a first name and at least one surname, each at least 2 characters.` |
| Malformed email | Email `not-an-email` | `Enter a valid email address.` |

The empty case waits for both required messages; each format case waits for its
exact field message. After the expected error is visible, assert the PUT record
is empty and the Drawer remains open. Keep the valid values from the first
mocked row for the other field. The success test demonstrates the positive
path and exact payload.

### 6. Verify the focused spec across all configured browsers

During implementation, format only the new spec with Prettier, run typecheck
and ESLint on the spec, then run the targeted Playwright spec. Use
`--project=chromium` for iteration and then run `e2e/edit-user.spec.ts` with no
project filter so Chromium, Firefox, and WebKit all run. Do not run the full
E2E suite or a production build unless requested.

## Risks / Trade-offs

- **Expired or malformed cookie causes a login redirect** → Build the cookie
  with a future `expiration_date`, the admin role, and URI-encoded JSON, and
  assert the users URL and row remain visible.
- **The broad `**/api/users**` pattern catches multiple methods** → Branch on
  method and pathname inside the handler and count only non-preflight requests.
- **React Query refetch timing is asynchronous** → Wait for the refreshed row
  to render before asserting the second GET count and route.
- **Toast visibility may be missed if assertions run after dismissal** → Use
  immediate web-first visibility assertions after the mutation resolves; no
  sleeps.
- **Success response parsing can fail on an empty 200 body** → Mock the update
  success as HTTP `204`, which the HTTP wrapper handles without JSON parsing.
- **Request data can be transformed incorrectly but still look valid** → Assert
  the literal PUT path, method, and JSON body against the raw contract; do not
  derive expected values from app constants or formatters.
- **Literal expected copy can drift from the product** → If a real assertion
  reveals behavior that contradicts the request or delta spec, report the
  discrepancy rather than weakening assertions or editing production code.

## Migration Plan

This is a test-only addition. Create `e2e/edit-user.spec.ts`; no runtime, API,
data, dependency, or configuration migration is required. Rollback is deletion
of the spec and this planning change.

## Verification

After implementation, run:

1. `pnpm exec prettier --write e2e/edit-user.spec.ts`
2. `pnpm typecheck`
3. `pnpm exec eslint e2e/edit-user.spec.ts`
4. `pnpm exec playwright test e2e/edit-user.spec.ts`

Confirm every scenario passes in all configured browser projects. Do not run
the full E2E suite, `pnpm build`, or unrelated browser checks.
