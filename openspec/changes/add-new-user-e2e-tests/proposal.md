# Proposal

## Why

The NewUser form on the Users page has no browser-level end-to-end coverage, so
regressions in its validation rules, registration failure feedback, and
successful creation flow (drawer closure, toast, and users-list refresh) can go
unnoticed. The existing login, signup, and edit-user Playwright specs already
establish the mocked-API pattern; the NewUser flow needs the same coverage.

## What Changes

- Add a Playwright spec `e2e/new-user.spec.ts` that opens `/dashboard/users`
  with an admin `_back-office-access` cookie and a mocked users-list request,
  then opens the `Add new user` drawer from the `New user` button above the
  table.
- Add field-validation coverage for every NewUser field (Full Name, Email,
  Password, Confirm Password), asserting each error message and that invalid
  submissions send no registration request. Validation scenarios follow the
  same style and observable expectations as `e2e/login.spec.ts` (plus the
  shared NewUser rules for name format, password length, and confirmation
  match).
- Add a failed-submission scenario where the mocked `POST /api/register` returns
  an error, verifying the `User creation failed` toast, normalized error
  description, preserved drawer and field values, and no list refresh.
- Add a successful-submission scenario verifying the mapped registration
  payload, drawer closure, `User created` success toast, and users-list refresh
  showing the created user.
- No application code or runtime behavior changes.

## Capabilities

### New Capabilities

- `new-user-e2e-tests`: Browser-level Playwright coverage for opening the
  NewUser drawer from the Users page, validating every NewUser field, and
  handling failed and successful dashboard user creation with mocked HTTP.

### Modified Capabilities

<!-- None: this change only adds end-to-end test coverage; existing behavior specs are unchanged. -->

## Impact

- New file: `e2e/new-user.spec.ts`.
- No changes to `forms/NewUser/`, `app/dashboard/users/`, services, shared
  components, or Playwright configuration.
- Tests intercept `/api/users` and `/api/register` (including CORS preflight) at
  the browser network boundary and never call the real API.
