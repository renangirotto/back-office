# Proposal

## Why

The signup page is a public entry point, but its validation, registration
feedback, success redirect, and sign-in link are covered only by manual checks.
Adding browser-level Playwright tests will lock in that behavior and catch
regressions without depending on the real registration service.

## What Changes

- Add `e2e/signup.spec.ts`, following the structure and mocked-network approach
  of `e2e/login.spec.ts`.
- Verify validation for every field: required errors on an empty submit, the
  full-name format rule, malformed email, short password, and mismatched
  password confirmation. Validation-only submissions must send no registration
  request.
- Verify a failed registration submission: mock `POST /api/register` with an
  error status, assert the `Registration failed` error toast includes the
  normalized error message, and assert the visitor remains on `/signup`.
- Verify a successful registration submission: assert the mapped request
  payload, mock a success response containing a token, and assert the app
  redirects to `/home` and renders the member account summary.
- Verify the `Sign in` link navigates to `/login`.
- Mock the registration endpoint and its CORS preflight in every relevant
  scenario, record requests per test, and never contact the configured real
  API.

## Capabilities

### New Capabilities

- `signup-e2e-tests`: browser-level coverage for signup field validation,
  registration success and failure feedback, redirects, and API isolation.

### Modified Capabilities

None.

## Impact

- Adds the Playwright spec `e2e/signup.spec.ts`.
- Reuses the existing Playwright configuration, browser projects, local
  `webServer`, signup route, form, and registration API contract.
- No production code, API contract, dependency, or configuration change is
  planned.
