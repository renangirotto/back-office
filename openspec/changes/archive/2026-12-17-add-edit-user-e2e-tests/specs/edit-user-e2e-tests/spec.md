# edit-user-e2e-tests Specification

## Purpose

Define browser-level Playwright coverage for opening the Edit User drawer from
the Users list, validating its fields, and handling failed and successful user
updates without contacting the real users API.

## ADDED Requirements

### Requirement: Admin access opens the mocked users list

The edit-user e2e suite SHALL open `/dashboard/users` with an admin session in
the `_back-office-access` cookie and a mocked users list response.

#### Scenario: Admin session reaches the users page

- **WHEN** the test seeds a future-dated `_back-office-access` cookie with role
  `admin` and opens `/dashboard/users`
- **THEN** the browser pathname is `/dashboard/users`
- **AND** the mocked first user row is displayed in the users table

#### Scenario: Users list request is fulfilled by the mock

- **WHEN** the users page loads
- **THEN** the initial `GET /api/users?page=1` request is fulfilled by a
  Playwright mock returning the raw users-list contract
- **AND** the table displays the first mocked user row

### Requirement: First row opens the Edit User drawer

The edit-user e2e suite SHALL activate the edit button on the first user row
and verify that the Edit User drawer opens with that row's values prefilled.

#### Scenario: Edit button on the first row opens the drawer

- **WHEN** the test activates the edit button on the first user row for
  `George Edwards`
- **THEN** the Edit User drawer is visible with the title
  `Edit User George Edwards`
- **AND** the Full Name field contains `George Edwards`
- **AND** the Email field contains `george.edwards@example.com`
- **AND** no validation error is shown

### Requirement: Empty submission reports every required field

The edit-user e2e suite SHALL verify that submitting the form with both fields
empty shows the required-error message for each field and sends no update
request.

#### Scenario: Both fields are cleared before submitting

- **WHEN** the test clears Full Name and Email and activates Update
- **THEN** the Full Name field shows `Full name is required.`
- **AND** the Email field shows `Email is required.`
- **AND** no `PUT /api/users/<id>` request is sent
- **AND** the drawer remains open

### Requirement: Full-name validation rejects invalid formats

With the Email field valid, the edit-user e2e suite SHALL verify that invalid
full names show the full-name format error and send no update request.

#### Scenario: Only one name is supplied

- **WHEN** the test sets Full Name to `John` and activates Update
- **THEN** the Full Name field shows
  `Enter a first name and at least one surname, each at least 2 characters.`
- **AND** no `PUT /api/users/<id>` request is sent

#### Scenario: A name part is shorter than two characters

- **WHEN** the test sets Full Name to `John S` and activates Update
- **THEN** the Full Name field shows
  `Enter a first name and at least one surname, each at least 2 characters.`
- **AND** no `PUT /api/users/<id>` request is sent

### Requirement: Email validation rejects malformed addresses

With the Full Name field valid, the edit-user e2e suite SHALL verify that a
malformed email address shows the email format error and sends no update
request.

#### Scenario: The email has no valid address format

- **WHEN** the test sets Email to `not-an-email` and activates Update
- **THEN** the Email field shows `Enter a valid email address.`
- **AND** no `PUT /api/users/<id>` request is sent

### Requirement: Failed update shows an error toast and preserves the form

The edit-user e2e suite SHALL verify that when the mocked update endpoint
rejects a valid submission, an error toast reports the normalized failure and
the drawer remains open with the entered values.

#### Scenario: The update endpoint returns HTTP 400

- **WHEN** the mocked `PUT /api/users/7` returns HTTP 400 with a JSON error
  body for a valid edited form submission
- **THEN** a toast titled `Update failed` is shown
- **AND** the toast shows `Request failed with status 400`
- **AND** no toast titled `User updated` is shown
- **AND** the drawer remains open with the entered Full Name and Email values
- **AND** no users-list refetch is sent

### Requirement: Successful update sends the mapped request

The edit-user e2e suite SHALL verify that a valid submission sends one update
request for the selected row's id with only the edited name and email in the
body.

#### Scenario: Valid edited values are submitted

- **WHEN** the test edits the first user row to Full Name `George Updated` and
  Email `george.updated@example.com` and activates Update
- **THEN** exactly one `PUT /api/users/7` request is sent
- **AND** its JSON body is
  `{ "name": "George Updated", "email": "george.updated@example.com" }`
- **AND** the body contains no `id` field

### Requirement: Successful update closes the drawer, shows a toast, and refreshes the list

The edit-user e2e suite SHALL verify that a successful update closes the
drawer, shows the success toast, and refetches the current users list so the
edited row displays the refreshed values.

#### Scenario: The update endpoint succeeds

- **WHEN** the mocked `PUT /api/users/7` returns HTTP 204 for a valid edit
- **THEN** the Edit User drawer closes
- **AND** a toast titled `User updated` with description
  `The user was updated successfully.` is shown
- **AND** a second `GET /api/users?page=1` request is sent
- **AND** the refreshed mock response returns the updated name and email for
  the row
- **AND** the users table displays `George Updated` and
  `george.updated@example.com`
- **AND** the browser pathname remains `/dashboard/users`

### Requirement: Tests mock the users API and isolate requests

The edit-user e2e suite SHALL intercept every users-list and update API request
and its CORS preflight at the browser network boundary so that no request
reaches the configured real API.

#### Scenario: Any edit-user scenario runs

- **WHEN** an edit-user e2e scenario causes a users-list or update API request
  or preflight
- **THEN** a Playwright route mock fulfills it without contacting the real
  service
- **AND** validation-only scenarios record no non-preflight update request

#### Scenario: Update succeeds or fails

- **WHEN** an edit-user e2e scenario triggers an update
- **THEN** its route mock returns the scenario's success or error response
- **AND** the request record is isolated to that test
