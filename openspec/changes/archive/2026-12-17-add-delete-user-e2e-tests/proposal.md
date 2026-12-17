# Proposal

## Why

The delete-user confirmation dialog on the Users page has no browser-level
end-to-end coverage, so regressions in opening the dialog from a row, cancelling
safely, sending the `DELETE` request, success feedback and list refresh, or
failure handling can go unnoticed. The existing login, signup, edit-user, and
new-user Playwright specs already establish the mocked-API pattern; the delete
flow needs the same coverage.

## What Changes

- Add a Playwright spec `e2e/delete-user.spec.ts` that opens
  `/dashboard/users` with an admin `_back-office-access` cookie and a mocked
  users-list request, then activates the delete button on the first user row.
- Verify the confirmation dialog opens with the selected user's name, the
  `Delete user` title and confirmation description, and that opening it sends no
  delete request.
- Verify activating `Cancel` closes the dialog without sending a delete request,
  showing a toast, or changing the users list.
- Verify activating `Yes, Delete` sends exactly one `DELETE /api/users/<id>`
  request for the first row's id with no request body.
- Verify a successful `DELETE` (HTTP 204) closes the dialog, shows the
  `User deleted` / `The user was deleted successfully.` success toast, and
  refreshes the current users list so the deleted row is removed.
- Verify a bad request (`DELETE` returns HTTP 400) keeps the dialog open, shows
  the `Delete failed` toast with `Request failed with status 400`, shows no
  success toast, and sends no users-list refetch.
- No application code or runtime behavior changes.

## Capabilities

### New Capabilities

- `delete-user-e2e-tests`: Browser-level Playwright coverage for opening the
  delete-user confirmation dialog from the Users list, cancelling safely, and
  handling successful and bad-request deletion with mocked HTTP.

### Modified Capabilities

<!-- None: this change only adds end-to-end test coverage; existing behavior specs are unchanged. -->

## Impact

- New file: `e2e/delete-user.spec.ts`.
- No changes to `app/dashboard/users/`, `services/delete-user/`, shared
  components, or Playwright configuration.
- Tests intercept `/api/users` (list `GET` and item `DELETE`, including CORS
  preflight) at the browser network boundary and never call the real API.
