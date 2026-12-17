# delete-user-e2e-tests Specification

## Purpose

Define browser-level Playwright coverage for opening the delete-user confirmation dialog from the Users list, cancelling safely, and handling successful and bad-request deletion without contacting the real users API.

## ADDED Requirements

### Requirement: Admin session opens the mocked users list

The delete-user e2e suite SHALL open `/dashboard/users` with an admin session in the `_back-office-access` cookie and a mocked users list response.

#### Scenario: Admin session reaches the users page

- **WHEN** the test seeds a future-dated `_back-office-access` cookie with role `admin` and opens `/dashboard/users`
- **THEN** the browser pathname is `/dashboard/users`
- **AND** the mocked user rows are displayed in the users table

#### Scenario: Users list request is fulfilled by the mock

- **WHEN** the users page loads
- **THEN** the initial `GET /api/users?page=1` request is fulfilled by a Playwright mock returning the raw users-list contract
- **AND** the table displays the mocked users

### Requirement: First row delete button opens the confirmation dialog

The delete-user e2e suite SHALL activate the delete button on the first user row and verify that the confirmation dialog opens for that row's user without sending a delete request.

#### Scenario: Delete button on the first row opens the dialog

- **WHEN** the test activates the delete button on the first user row for `George Edwards`
- **THEN** a dialog titled `Delete user` is visible
- **AND** the dialog description reads `Are you sure you want to delete the user George Edwards?`
- **AND** the `Cancel` and `Yes, Delete` buttons are visible
- **AND** no `DELETE /api/users/<id>` request is sent

### Requirement: Cancel closes the dialog without deleting

The delete-user e2e suite SHALL verify that activating `Cancel` closes the confirmation dialog without sending a delete request, showing a toast, or changing the users list.

#### Scenario: Cancel is activated

- **WHEN** the confirmation dialog is open and the test activates `Cancel`
- **THEN** the dialog closes
- **AND** no `DELETE /api/users/<id>` request is sent
- **AND** no toast is shown
- **AND** the original mocked user rows remain displayed

### Requirement: Confirm deletes the first row's user id

The delete-user e2e suite SHALL verify that activating `Yes, Delete` sends one delete request for the selected first row's id with no request body.

#### Scenario: Yes, Delete is activated

- **WHEN** the confirmation dialog was opened for first row user id `7` and the test activates `Yes, Delete`
- **THEN** exactly one `DELETE /api/users/7` request is sent
- **AND** the request has no JSON body

### Requirement: Successful deletion closes the dialog, shows a toast, and refreshes the list

The delete-user e2e suite SHALL verify that a successful delete closes the dialog, shows the success toast, and refetches the current users list so the deleted row is removed.

#### Scenario: The delete endpoint returns HTTP 204

- **WHEN** the mocked `DELETE /api/users/7` returns HTTP 204
- **THEN** the confirmation dialog closes
- **AND** a toast titled `User deleted` with description `The user was deleted successfully.` is shown
- **AND** a second `GET /api/users?page=1` request is sent
- **AND** the refreshed mock response no longer includes user `7`
- **AND** the row for `George Edwards` is no longer displayed
- **AND** the other mocked user row remains displayed
- **AND** the browser pathname remains `/dashboard/users`

### Requirement: Failed deletion shows an error toast and keeps the dialog open

The delete-user e2e suite SHALL verify that when the mocked delete endpoint returns HTTP 400, an error toast reports the normalized failure and the dialog remains open with no list refresh.

#### Scenario: The delete endpoint returns HTTP 400

- **WHEN** the mocked `DELETE /api/users/7` returns HTTP 400 with a JSON error body
- **THEN** a toast titled `Delete failed` is shown
- **AND** the toast shows `Request failed with status 400`
- **AND** no toast titled `User deleted` is shown
- **AND** the confirmation dialog remains open for `George Edwards`
- **AND** no users-list refetch is sent

### Requirement: Tests mock the users API and isolate requests

The delete-user e2e suite SHALL intercept every users-list and delete API request and its CORS preflight at the browser network boundary so that no request reaches the configured real API.

#### Scenario: Any delete-user scenario runs

- **WHEN** a delete-user e2e scenario causes a users-list or delete API request or preflight
- **THEN** a Playwright route mock fulfills it without contacting the real service
- **AND** the request record is isolated to that test
