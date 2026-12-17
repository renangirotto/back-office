# Design

## Context

See `proposal.md` for motivation and `specs/signup-e2e-tests/spec.md` for the
required coverage.

The current seams that shape the tests:

- `app/signup/page.tsx` renders `forms/Signup`. The form uses TanStack Form and
  Zod, already has `noValidate`, and validates on submit then on change.
  Validation messages and field association are rendered by the existing
  `FieldError` components.
- A valid submit calls `PostNewUser` through `useSignupQuery`. The service maps
  the single name to `first_name` and `last_name`, sends
  `POST /api/register` with `{ first_name, last_name, email, password }`, and
  treats the request as not requiring access.
- A successful response must contain a `token`. The service builds and stores
  a member access cookie, then the mutation replaces the route with `/home`.
  The home page's account summary reads the session and renders the visitor's
  first name and member role without another API request.
- `httpWrapper` discards a non-2xx response body and throws
  `Request failed with status <status>`. The signup mutation's error handler
  shows a toast titled `Registration failed` with that message as its
  description and does not navigate.
- `AuthProvider` permits `/signup` without a session and permits `/home` for
  the member session written by a successful signup.
- `e2e/login.spec.ts` establishes the local patterns: accessible locators,
  `page.route()` handlers with CORS preflight support, per-test request
  records, React hydration synchronization, and Playwright's configured local
  server and browser projects.

## Goals / Non-Goals

**Goals:**

- Add one self-contained `e2e/signup.spec.ts` with isolated tests for all
  scenarios in the delta spec.
- Exercise the real form, validation, mutation, toast, cookie-backed session,
  and navigation while fulfilling every API response locally.
- Use explicit literal expected values in the spec so tests detect changes to
  routes, messages, payload mapping, and status feedback.
- Reuse the existing Playwright configuration and keep the production code
  untouched.

**Non-Goals:**

- Do not add an exhaustive boundary matrix for rules outside the requested
  signup flow, such as every equivalent name-format combination or
  revalidation on change.
- Do not test the request-in-flight loading state, sign-out, visual styling,
  accessibility audits, or unrelated pages.
- Do not refactor `e2e/login.spec.ts`, extract shared test utilities, alter
  Playwright projects, or change the registration API contract.
- Do not add test-only application hooks, browser storage seeding, MSW, or a
  mock server.

## Decisions

### 1. Use a dedicated signup spec with local helpers

Create `e2e/signup.spec.ts` using the default `page` fixture and a
`test.describe("signup", ...)` group. Register routes and collect requests
inside each test or generated test case. Do not use serial mode or share
cookies, storage, or request arrays.

Keep the small CORS/preflight helper and the `openSignupPage` helper local to
this spec instead of refactoring the login spec. The duplicated setup is
small, and leaving the existing login coverage unchanged keeps this change
limited to one new file.

### 2. Open the page only after React has hydrated the inputs

`openSignupPage(page)` navigates to `/signup`, waits for `networkidle`, then
waits until a signup input has React's `__reactProps` property. This adapts
the login spec's observed WebKit hydration safeguard: without it, values typed
into controlled inputs can be reset before React attaches. The spec will not
use fixed sleeps or treat `networkidle` alone as readiness.

Interact through accessible locators: `getByLabel` for Full Name, Email,
Password, and Confirm Password; `getByRole("button", { name: "Create
Account" })` for submission; `getByRole("link", { name: "Sign in" })` for
navigation; and visible exact error/toast/account-summary text for assertions.
Use web-first assertions so the spec waits for validation, toast, and
navigation outcomes.

### 3. Mock the raw registration boundary and its preflight

Use one origin-agnostic route pattern, `**/api/register`, in every test that
can submit the form. Each handler first recognizes `OPTIONS`, returns `204`
with CORS headers allowing `POST` and the request headers (`Content-Type` and
`x-api-key`), and does not add that preflight to the request count. This works
when `NEXT_PUBLIC_API_BASE_URL` points to a different origin.

For success and server-error tests, record the non-preflight request's method,
URL, and parsed JSON body in a typed per-test array, then fulfill the exact
response for that scenario. For validation-only tests, register a recording
handler that aborts if unexpectedly called. Wait for the expected errors and
then assert the record is empty.

The failure response is HTTP `400` with a JSON body such as
`{ "error": "Missing password" }`. Assert the toast title `Registration
failed` and description `Request failed with status 400`; do not assert the
discarded backend error string.

The successful response is a contract-valid raw registration response:

```json
{
  "id": 4242,
  "token": "test-access-token",
  "support": {
    "url": "https://example.test/support",
    "text": "Test support",
    "sponsored_by": "Test sponsor"
  },
  "_meta": {
    "powered_by": "Test",
    "docs_url": "https://example.test/docs",
    "upgrade_url": "https://example.test/upgrade",
    "example_url": "https://example.test/example",
    "variant": "test",
    "message": "Test response",
    "cta": { "label": "Docs", "url": "https://example.test/docs" },
    "context": "test",
    "persisted": false,
    "persistence": "test"
  }
}
```

The test asserts the request body itself, not a value produced by the app's
formatter. For the valid input Full Name `Ada Lovelace`, Email
`ada@example.com`, Password `12345678`, and matching confirmation, the single
request must be `POST /api/register` with exactly:

```json
{
  "first_name": "Ada",
  "last_name": "Lovelace",
  "email": "ada@example.com",
  "password": "12345678"
}
```

This confirms the name mapping and that the confirmation-only field is not
sent. After the mock succeeds, assert the pathname is `/home` and the account
summary shows `Hello, Ada.` and `This is a member access role.` The summary
appears only after the stored member session is read, so this also verifies
that the success path produced a usable session without seeding one.

### 4. Cover the validation rules with a small independent matrix

Start from valid values except for the field under test. Generate one
independent Playwright test per invalid case so each receives a fresh context
and route recorder:

| Field under test | Input replacement | Expected field error |
| --- | --- | --- |
| Full Name | `John` | `Enter a first name and at least one surname, each at least 2 characters.` |
| Full Name | `John S` | `Enter a first name and at least one surname, each at least 2 characters.` |
| Email | `not-an-email` | `Enter a valid email address.` |
| Password | Password and Confirm Password `1234567` | `Password must be at least 8 characters.` |
| Confirm Password | Password `12345678`, Confirm Password `12345679` | `Passwords do not match.` |

Keep the all-empty submission as its own test because it must show all four
required messages at once. The success test's exactly-eight-character password
and matching confirmation demonstrate the positive boundary as part of the
real registration path. Each invalid test waits for its exact field message
before asserting that no registration request was recorded.

### 5. Assert the sign-in link with a real navigation

On a fresh `/signup` page, select the `Sign in` link by role. Wait for the URL
pathname to become `/login` and assert the heading `Login to your account` is
visible. This verifies the destination and loaded page without depending on
the menu's markup or its full-page navigation behavior.

### 6. Verify the focused spec, then all configured browsers

During implementation, format only the new spec with Prettier and run
typecheck plus ESLint on the new spec. Use `--project=chromium` for iteration,
then run the targeted spec without a project filter so Chromium, Firefox, and
WebKit all run. Do not run the full E2E suite or a production build unless the
user asks.

## Risks / Trade-offs

- **Controlled inputs reset during hydration in some browsers** → Use
  `openSignupPage` with the React-attachment wait before typing; the final run
  includes all configured browser projects.
- **Cross-origin preflight is mistaken for a registration call** → Fulfill
  `OPTIONS` separately and exclude it from the per-test request record.
- **The toast may dismiss before a slow assertion** → Trigger it after a
  hydrated submission and use Playwright's auto-waiting visibility assertions
  immediately; do not add sleeps.
- **The success redirect could pass while `/home` immediately falls back to
  `/login`** → Assert the visible member summary on `/home`, not just the URL.
- **Literal messages and payloads can drift** → Keep expected values in the
  test as literal copies of the product contract. If a real assertion reveals
  behavior that contradicts the request or delta spec, report it rather than
  weakening the assertion or editing production code in this change.

## Migration Plan

This is a test-only addition. Create `e2e/signup.spec.ts`; no data, runtime,
API, or configuration migration is required. Rollback is deletion of the spec
and this planning change.

## Verification

After implementation, run:

1. `pnpm exec prettier --write e2e/signup.spec.ts`
2. `pnpm typecheck`
3. `pnpm exec eslint e2e/signup.spec.ts`
4. `pnpm exec playwright test e2e/signup.spec.ts`

Confirm every scenario passes in all configured browsers. Do not run the full
E2E suite, `pnpm build`, or unrelated browser checks.
