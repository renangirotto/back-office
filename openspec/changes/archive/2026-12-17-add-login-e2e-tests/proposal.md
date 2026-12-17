# Proposal

## Why

The login page is the entry point to the entire back-office, but it has no
automated end-to-end coverage: its field validation, error toast, and
role-based redirect are only verified by hand. Adding Playwright e2e tests
locks in the login UX and catches regressions before they reach users, while
mocking the API keeps the suite fast and independent of the real reqres.in
service.

## What Changes

- Add a Playwright e2e spec `e2e/login.spec.ts` covering four scenarios:
  submitting empty fields shows both field errors; an invalid email shows an
  email error; a failed login shows the error toast and stays on the page; a
  successful admin login redirects to `/dashboard/users`.
- Mock the API at the network layer with Playwright's `page.route()` so no test
  calls the real `https://reqres.in` service: intercept `POST /api/login` for
  both success and failure responses, and `GET /api/users` for the redirect
  target's user-list request.
- Configure `playwright.config.ts` with a `webServer` that starts the local
  `pnpm dev` server and a `baseURL`, so tests run against the local app.
- Remove the placeholder `e2e/example.spec.ts`, which navigates to the external
  playwright.dev site and does not exercise this application.
- Add `noValidate` to the login `<form>` so native browser email constraint
  validation no longer blocks submission; malformed emails reach the form's
  zod validation and display its `Enter a valid email address.` error.

## Capabilities

### New Capabilities

- `login-e2e-tests`: The login page's end-to-end test coverage — the validation
  and error-feedback scenarios the suite must verify and the guarantee that the
  suite mocks the login and user-list API instead of calling the real service.

### Modified Capabilities

- `login-submission`: add the requirement that the login form opts out of
  native browser constraint validation so malformed emails reach the zod
  schema and display its `Enter a valid email address.` error.

## Impact

- `e2e/login.spec.ts`: new Playwright spec for the login flow.
- `e2e/example.spec.ts`: removed placeholder.
- `playwright.config.ts`: add `webServer` and `baseURL` for local e2e runs.
- `forms/Login/index.tsx`: add `noValidate` to the login `<form>` so the zod
  email error renders for invalid submissions.
- No new runtime dependency (`@playwright/test` is already installed) and no
  API or route change. The only application source change is the single
  `noValidate` attribute on the login form.
