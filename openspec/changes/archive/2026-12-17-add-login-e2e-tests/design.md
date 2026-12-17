# Design

## Context

See `proposal.md` for the motivation. The current seams that shape this
change:

- The login page (`app/login/page.tsx`) renders `LoginForm`, which validates
  through TanStack Form (`forms/Login/form.config.ts`) and submits through the
  login mutation (`forms/Login/hooks/useQuery.ts`).
- Validation errors render as `role="alert"` field errors with the exact
  messages `Email is required.`, `Password is required.`, and
  `Enter a valid email address.`. On submit TanStack Form marks fields
  touched, so these errors appear after an empty or invalid submit.
- The login `<form>` has no `noValidate` attribute. Because the email input is
  `type="email"`, native constraint validation blocks the submit event for a
  malformed address and prevents the `Enter a valid email address.` error from
  rendering. This change adds `noValidate` to route invalid submissions
  through the form's zod validation.
- A failed request surfaces a Base UI toast titled `Login failed` whose
  description is the normalized error message, and the app stays on `/login`.
- A successful admin login (`eve.holt@reqres.in`) redirects to
  `/dashboard/users`, whose page then fetches `GET /api/users?page=1` using the
  access cookie written by the login service.
- `services/httpWrapper.ts` resolves `/api/login` and `/api/users` against
  `NEXT_PUBLIC_API_BASE_URL` (`https://reqres.in`) and normalizes non-2xx
  responses to `Request failed with status <status>`.
- Playwright is already installed and `playwright.config.ts` exists, but it has
  no `webServer` or `baseURL`, and `e2e/example.spec.ts` navigates to the
  external playwright.dev site.

## Goals / Non-Goals

**Goals:**

- Cover the four requested scenarios plus the "no real API" guarantee with
  Playwright's built-in network interception, adding no runtime dependency.
- Run the suite against the local app (`pnpm dev`) in an isolated browser
  context per test, so each scenario starts on a reachable, logged-out login
  page.
- Keep the tests readable and resilient by asserting on accessible names and
  visible text rather than CSS classes or DOM structure.
- Let malformed email submissions reach the form's zod validation by adding
  `noValidate` to the login `<form>`, so the existing error message renders.

**Non-Goals:**

- Do not add MSW or a separate mock server; Playwright route mocking is enough.
- Do not change validation messages, toast copy, redirects, or the login and
  user-list service contracts; the only application source change is adding
  `noValidate` to the login `<form>`.
- Do not add visual/accessibility audits, screenshot comparison, or cross-browser
  matrix expansion beyond the existing configured projects.

## Decisions

### 1. Mock the API with `page.route()` per test

Each test registers Playwright route handlers that fulfill the requests the
flow makes, so no request reaches `https://reqres.in`:

- `**/api/login` (POST) is intercepted in every scenario. Validation-only
  scenarios leave the handler in place and assert it was never called; the
  error scenario fulfills with HTTP `400`; the success scenario fulfills with
  `200` and a JSON body containing a `token`.
- `**/api/users**` (GET) is intercepted only in the success scenario, because
  the redirect target fetches the users list. It fulfills with a minimal list
  response so `/dashboard/users` renders without a real request.

Alternatives considered: MSW (in-browser service worker) and a standalone mock
server. Both were rejected because `page.route()` is built into Playwright,
requires no new dependency or process, and lets a scenario assert that a
request was never made by checking a flag set inside the handler.

### 2. Derive role from the admin email, not the mock token

The login service computes the session role with `formatRole(email)`:
`eve.holt@reqres.in` maps to `"admin"` and redirects to `/dashboard/users`. The
success mock therefore only needs to return a body with a non-empty `token`
(the service checks `response?.token`); role and redirect are driven by the
submitted email. The test submits `eve.holt@reqres.in` / `cityslicka`, the
credentials the user specified, and asserts the URL becomes
`/dashboard/users`.

### 3. Assert the error toast by its stable title

`httpRequest` normalizes any non-2xx response to
`Request failed with status <status>`, which becomes the toast description. The
test asserts the stable title `Login failed` (and, where helpful, the
`400`-based description) rather than a backend error string, because the
backend body is discarded by the current wrapper. The toast is located through
its visible text or the `[data-slot="toast"]` container.

### 4. Use accessible selectors

- Email: `getByLabel("Email")`; Password: `getByLabel("Password")`.
- Submit: `getByRole("button", { name: "Login" })`.
- Field errors: `getByText("Email is required.")`, etc., or
  `getByRole("alert")` when multiple errors are expected.
- Toast: `getByText("Login failed")`.

These match the current markup (label `htmlFor`, button text, and the
`role="alert"` field error) and stay valid if styling changes.

### 5. Opt the login form out of native constraint validation

The email input is `type="email"`. Without `noValidate` on the `<form>`, the
browser blocks the submit event for a malformed address, so the React submit
handler and Zod schema never run and `Enter a valid email address.` cannot
render. Add the boolean `noValidate` attribute to the login `<form>` in
`forms/Login/index.tsx`.

This keeps `type="email"` for mobile keyboards and semantic input while
routing validation through the existing Zod schema and its consistent
message. Removing `type="email"` or keeping native validation and changing the
test expectation would lose that semantic input mode or leave validation split
across two different messages. The attribute affects only this form's
constraint validation; password rules, the submit handler, schema, toast
behavior, service calls, and redirects are unchanged.

### 6. Run against the local dev server

Add `webServer` to `playwright.config.ts` that runs `pnpm dev` with
`reuseExistingServer: !process.env.CI`, and set `use.baseURL` to
`http://localhost:3000`. Tests then use `page.goto("/login")`. Each test gets a
fresh context with no cookies, so the auth provider leaves the login page open
until the success scenario writes the access cookie.

### 7. Remove the placeholder spec

Delete `e2e/example.spec.ts`. It hits an external URL, exercises none of this
application, and would run (and could fail) as part of the login suite.

## Risks / Trade-offs

- **Route globs could match unintended requests** → Use `**/api/login` and
  `**/api/users**`, which are specific enough for this app; keep the handlers
  in the file next to the scenarios they serve.
- **The success scenario depends on the redirect target's fetch** → Mock
  `**/api/users**` in the same test so the page renders; otherwise the test
  would depend on the real service and fail offline.
- **The error toast description reflects HTTP status, not the backend message** →
  Assert the title and the documented `400` description; do not assert a
  reqres.in error string that the wrapper discards.
- **Field errors render only after a submit marks fields touched** → Every
  validation scenario triggers a real submit (click or form submit), never a
  blur-only interaction.
- **Native browser validation blocks the zod email error** → Add `noValidate`
  to the login `<form>` so submission reaches the schema; keep `type="email"`
  for the input semantics.
- **`pnpm dev` must be startable for `webServer`** → Reuse an existing dev
  server locally, and let CI start its own; document that the suite requires
  the app to build/compile.

## Migration Plan

Add the spec file, add `noValidate` to the login form, update the config, and
delete the placeholder in one change. No data or API schema migrates. To roll
back, delete `e2e/login.spec.ts`, restore `e2e/example.spec.ts`, revert the
`webServer`/`baseURL` config addition, and remove `noValidate` from the login
`<form>`.

## Verification

Run `pnpm exec playwright test e2e/login.spec.ts` (or the project's
`playwright test` equivalent) with the local dev server available and confirm
all scenarios pass with no request reaching the real API, including the
invalid-email scenario reaching the zod error after `noValidate` is added.
Also run `pnpm typecheck` and `pnpm lint` to confirm the new spec, the form
change, and config type-check and lint cleanly. The default `pnpm build` is not
required.
