# Proposal

## Why

The Edit User flow on the Users dashboard is covered only by manual checks.
Adding browser-level Playwright tests will lock in opening the drawer from the
first user row, field validation, failed-update feedback, and successful update
behavior without depending on the real users API.

## What Changes

- Add `e2e/edit-user.spec.ts`, following the mocked-network and isolation
  patterns established by `e2e/login.spec.ts` and `e2e/signup.spec.ts`.
- Seed the `_back-office-access` cookie with an admin session before opening
  `/dashboard/users`, and mock the users list request.
- Open the users list, activate the edit button on the first user row, and
  assert the Edit User drawer opens with the row's values prefilled.
- Verify each field's validation rules: required errors when submitting empty
  fields, full-name format errors, and malformed-email errors. Validation-only
  submissions must send no update request.
- Verify a failed update submission: mock `PUT /api/users/<id>` with an error
  status, assert the `Update failed` error toast includes the normalized error
  message, and assert the drawer stays open with the entered values.
- Verify a successful update submission: assert the PUT request path and
  payload, assert the drawer closes, mock the refreshed users list response,
  and assert the `User updated` success toast, the list refresh, and the
  refreshed row values.
- Mock the users list, update endpoint, and their CORS preflights in every
  scenario, record requests per test, and never contact the configured real
  API.

## Capabilities

### New Capabilities

- `edit-user-e2e-tests`: browser-level coverage for opening the Edit User
  drawer from the Users list, field validation, update failure and success
  feedback, list refresh, and API isolation.

### Modified Capabilities

None.

## Impact

- Adds the Playwright spec `e2e/edit-user.spec.ts`.
- Reuses the existing Playwright configuration, browser projects, local
  `webServer`, dashboard users route, EditUser form, auth cookie contract,
  toast, and edit-user/list-users API contracts.
- No production code, API contract, dependency, or configuration change is
  planned.
