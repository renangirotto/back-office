---
name: playwright-e2e
description: Plan and create Playwright end-to-end tests under e2e/ from a user-described flow, with all HTTP API responses mocked through page.route. Use when asked to add or extend Playwright tests for a page, form, redirect, dialog, or UI behavior, including when mapping test steps to pages and validations.
user-invocable: true
---

# Playwright E2E Tests with Mocked HTTP

Create browser-level tests that drive this app's real UI and navigation while
Playwright controls every backend response. Use `e2e/login.spec.ts` as the
reference for file style, selectors, assertions, and mocking. Read the current
spec and the feature's source before writing a new test. Do not introduce MSW,
a mock server, or live API dependencies.

## Inputs

Expect the user to describe the test in plain language. Extract:

- **Scenarios** — what should work, and what should fail or be blocked.
- **Steps and pages** — the starting URL, interactions, and pages reached.
- **UI validations** — visible copy, URL changes, field state, enabled/disabled
  state, and request counts.
- **HTTP behavior** — success or failure responses where the user specifies
  them.

Discover the rest from the implementation. Read the relevant `app/` pages,
`forms/`, components, `constants/routes.ts`, `services/<name>/index.ts`,
`types.ts`, `formatters.ts`, `services/httpWrapper.ts`, and
`providers/auth-provider.tsx`.

- Mock the **raw API contract** from the service types and formatters, not the
  transformed values the UI renders. For example, the users endpoint returns
  `data` entries with `first_name` and `last_name`; the service composes
  `name` and derives `role` before rendering.
- Read the form schema, toast calls, redirects, and query hooks to find exact
  copy and the full request chain. Check URLs and copy in the app rather than
  guessing from names.
- Do not reuse the same app constant or formatter as the test's expected value
  when that value is what the test is checking. Read it to discover the
  behavior, then state the expected URL, text, or payload literally.
- Ask only for details that cannot be determined from the request or source
  and that materially change the test. Never invent product behavior.
- If the app's current behavior contradicts the requested expectation, report
  the discrepancy. Do not weaken the assertion or change app code unless the
  user asks for the fix.

## 1. Map Steps, Pages, and Validations

Before writing code, turn each scenario into a table with one row per
user-visible step or result:

| #   | Page / URL | User action or state | HTTP at this point | UI / URL / request validation |
| --- | ---------- | -------------------- | ------------------ | ----------------------------- |

Rules for the map:

- Give each independent scenario its own `test(...)`. Keep one scenario per
  row group or table.
- Describe **user actions**, not test internals: "fill Email and click Login",
  not "call `fill()` then `click()`".
- Include every page the flow reaches, including the page loaded after a
  redirect or mutation, and the request that page makes.
- Include negative outcomes explicitly: which request must not happen, which
  error is shown, or which URL must remain active.
- Identify the exact endpoint, method, query string, status, and response
  shape needed to produce each state. Use realistic, clearly fake test data.
- Check the map against the spec before finishing. If the map exposes an
  ambiguity, ask the user before implementing.

For example, the successful admin login in `e2e/login.spec.ts` maps to:

| #   | Page / URL         | User action or state                                            | HTTP at this point                                            | UI / URL / request validation                          |
| --- | ------------------ | --------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------ |
| 1   | `/login`           | Wait for the hydrated form, fill admin credentials, click Login | `POST /api/login` → `200` `{ "token": "test-access-token" }`  | The app navigates to the next page                     |
| 2   | `/dashboard/users` | The page loads the users list                                   | `GET /api/users?page=1` → `200` raw list containing Test User | URL ends in `/dashboard/users`; `Test User` is visible |
| 3   | `/dashboard/users` | Flow is complete                                                | —                                                             | Login and users requests each occurred once            |

Keep the completed map in the final response. Use it to drive the test order;
do not duplicate the whole table as test comments.

## 2. Write the Spec

### Structure and isolation

- Put tests in `e2e/<feature>.spec.ts`, with one feature or page group per
  file. Follow the naming and `test.describe` style in `e2e/login.spec.ts`.
- Import from `@playwright/test` and type helpers with `Page`, `Route`, and
  plain TypeScript types. Do not use `any`.
- Use the default `page` fixture and keep each test self-contained. Playwright
  gives every test a fresh browser context, and the project runs tests fully
  in parallel. Never rely on test order, cookies, local storage, or module-level
  mutable state left by another test.
- Register a test's routes and request collectors inside that test. For
  repeated setup, use local functions or fixtures; do not share response state
  between tests.
- Keep short tests linear and readable. Extract typed helpers for repeated
  actions or page opening, but leave route handlers and their assertions close
  to the scenario they serve. Avoid page objects and broad abstractions until
  reuse justifies them.
- Use `test.step` only when a long flow benefits from grouped reporting; its
  steps should mirror the plan. Do not add serial mode unless steps genuinely
  cannot be isolated.
- Use the real app UI and routes. Do not add test-only app hooks, monkeypatch
  `fetch`, or replace service functions with module mocks.

### Mock HTTP at the boundary

- Use `page.route()` before navigating or triggering the request. Register
  handlers for every API request the flow can cause, including requests made
  after a redirect or mutation. Never let an app API request reach the live
  service.
- Match paths with origin-agnostic patterns, as in `**/api/login` and
  `**/api/users**`, so tests work against the configured API base URL. Keep
  the pattern specific to the endpoint. Remember that `**/api/users**` also
  matches `/api/users?page=1`, `/api/users/1`, and PUT/DELETE requests; inspect
  the method and path inside the handler when a flow uses several of them.
- Fulfill responses with `route.fulfill({ status, headers, body })` and
  `JSON.stringify(...)`. Return the raw shape the service reads, with the
  fields its formatter uses and any fields that affect the UI state under
  test. Keep test data minimal but contract-valid.
- Backend requests are cross-origin when `NEXT_PUBLIC_API_BASE_URL` points to
  another host. Reuse the `CORS_HEADERS` and `fulfillPreflight` pattern from
  `e2e/login.spec.ts`: answer OPTIONS with `204`, include CORS headers on
  every mocked response, and do not record preflight calls as API calls.
  Extend `Access-Control-Allow-Methods` and
  `Access-Control-Allow-Headers` when the new flow uses methods or headers
  that the login helper does not allow (for example `PUT` and `DELETE`).
- Record the actual request data in a per-test array (at minimum the URL or
  pathname, and method/query/body when relevant). Then assert the recorded
  calls and payloads. Count only the endpoint under test.
- To assert that validation or a guard sends no request, register a handler
  that records the call and calls `route.abort()`, then assert the count is
  zero after the expected UI result appears. This prevents an accidental leak.
- For an expected HTTP rejection, fulfill with a non-2xx status and a JSON
  body; reserve `route.abort()` for network-failure scenarios and the
  must-not-be-called guards above. Assert what the app renders. For example,
  `httpWrapper` turns a non-2xx response into
  `Request failed with status <status>`; the login toast shows that normalized
  text, not the backend's `{ error }` string.
- Do not pause the test with sleeps to simulate pending UI. If the pending
  state itself is under test, hold the route handler on a promise, assert the
  pending UI, then resolve the promise and fulfill the response.

Example route shape, matching the login spec:

```ts
const loginRequests: string[] = []

await page.route("**/api/login", async (route) => {
  if (await fulfillPreflight(route)) return

  loginRequests.push(route.request().url())
  await route.fulfill({
    status: 200,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    body: JSON.stringify({ token: "test-access-token" }),
  })
})
```

Keep helpers local to the spec until multiple specs reuse them. Do not change
the shared Playwright config for one spec.

### Authentication setup

For a flow that starts after login, arrange an authenticated state rather than
re-testing the login UI unless login is part of the scenario. A small local
helper may log in through the mocked UI. If several specs need a shared
session, use a Playwright fixture or storage state derived from the cookie
contract in `providers/auth-provider.tsx` and `services/shared.ts`; use a
future expiration and fake tokens. Never use real credentials or tokens.

### Locators and assertions

- Prefer accessible, user-facing locators: `getByRole("button", { name: "Login" })`,
  `getByRole("button", { name: "Save" })`, `getByLabel("Email")`, and
  `getByText("Login failed", { exact: true })`. Use exact matching when
  shorter copy could match other text.
- Scope repeated or ambiguous elements. For a table row, start with
  `page.getByRole("row", { name: /Test User/ })` and find its Edit/Delete
  buttons inside that row. For portals such as dialogs or drawers, scope to
  the visible dialog or drawer before interacting.
- Avoid CSS classes, DOM structure, generated IDs, XPath, and index-based
  selectors. Use `data-testid` or another test-only attribute only as a last
  resort when no semantic locator is possible.
- Use web-first assertions so Playwright retries until the UI settles:
  `toBeVisible()`, `toBeHidden()`, `toHaveText()`, `toHaveValue()`,
  `toHaveCount()`, `toBeEnabled()`, `toBeDisabled()`, `toBeChecked()`, and
  `await expect(page).toHaveURL(...)`. Assert the URL path or query that the
  requirement names; for a rejection, assert the app stays on the expected
  page, as the login spec does with `new URL(page.url()).pathname`.
- Assert observable outcomes from the plan: user-visible messages, URL
  changes, element visibility or state, and request count/body. Use exact
  copy where the requirement or current UI defines it. Do not assert CSS,
  component internals, console output, or unrelated third-party markup.
- For asynchronous request records with no accompanying UI change, use
  `await expect.poll(() => requests.length).toBe(1)`. Wait for the
  response-driven UI result before synchronously asserting request counts when
  the UI change is the signal that the request completed.
- Keep request assertions tied to meaningful behavior (a call happened once,
  carried the expected query/body, or never happened). Do not make every test
  assert every incidental fetch.

### Synchronization

- Playwright auto-waits for actions and web-first assertions. Do not use
  `waitForTimeout`, arbitrary sleeps, or manual polling of the DOM.
- Do not treat `networkidle` alone as "the page is ready". In this Next.js
  app it can resolve before React hydrates controlled inputs, which can reset
  typed values (observed in WebKit). Follow the `openLoginPage` pattern for
  pages with this issue: navigate, wait for network idle, and wait until the
  target input has React attached before filling it. Keep the explanatory
  comment and reuse/adapt this helper only where needed.
- After an action, wait on the expected next visible state or URL rather than
  on navigation timing. For a validation-blocked submission, wait for the
  error text before asserting that no request was sent.

## 3. Verify

1. Format the touched spec:
   `pnpm exec prettier --write e2e/<feature>.spec.ts`.
2. Run `pnpm typecheck` and lint the touched spec with
   `pnpm exec eslint e2e/<feature>.spec.ts` (or `pnpm lint`).
3. Run the targeted spec:
   `pnpm exec playwright test e2e/<feature>.spec.ts`.
   `playwright.config.ts` supplies the base URL, starts or reuses `pnpm dev`
   through `webServer`, and runs Chromium, Firefox, and WebKit. During
   iteration `--project=chromium` is fine, but pass all configured browsers
   before calling the work complete. If a browser cannot run or was skipped,
   say so.
4. Fix failures in the spec, mocks, or synchronization. If the failure is a
   genuine app bug or contradicts the requirement, report it rather than
   weakening the test or changing app behavior without permission.

Do not run the full E2E suite, `pnpm build`, or unrelated browser checks unless
the user asks. Report the plan, files changed, commands run, and any skipped
verification in the final response.
