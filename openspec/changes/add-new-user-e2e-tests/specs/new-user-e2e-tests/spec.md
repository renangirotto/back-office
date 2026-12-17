# new-user-e2e-tests Specification

## Purpose

Define browser-level Playwright coverage for opening the NewUser drawer from
the Users page, validating every form field, and handling failed and successful
dashboard user creation without contacting the real users or registration API.

## ADDED Requirements

### Requirement: Admin session opens the mocked users list

The new-user e2e suite SHALL open `/dashboard/users` with an admin session in
the `_back-office-access` cookie and a mocked users list response.

#### Scenario: Admin session reaches the users page

- **WHEN** the test seeds a future-dated `_back-office-access` cookie with role
  `admin` and opens `/dashboard/users`
- **THEN** the browser pathname is `/dashboard/users`
- **AND** the mocked user rows are displayed in the users table

#### Scenario: Users list request is fulfilled by the mock

- **WHEN** the users page loads
- **THEN** the initial `GET /api/users?page=1` request is fulfilled by a
  Playwright mock returning the raw users-list contract
- **AND** the table displays the mocked users

### Requirement: New user button opens the Add new user drawer

The new-user e2e suite SHALL activate the `New user` button above the users
table and verify that the Add new user drawer opens with the NewUser form.

#### Scenario: New user button opens the drawer

- **WHEN** the test activates the `New user` button above the users table
- **THEN** the Add new user drawer is visible with the title `Add new user`
- **AND** the Full Name, Email, Password, and Confirm Password fields are
  visible and empty
- **AND** no validation error is shown

### Requirement: Empty submission reports every required field

The new-user e2e suite SHALL verify that submitting the empty NewUser form
shows the required-error message for each field and sends no registration
request.

#### Scenario: Empty fields are submitted

- **WHEN** the test activates Add with all fields empty
- **THEN** the Full Name field shows `Full name is required.`
- **AND** the Email field shows `Email is required.`
- **AND** the Password field shows `Password is required.`
- **AND** the Confirm Password field shows `Confirm password is required.`
- **AND** no `POST /api/register` request is sent
- **AND** the drawer remains open

### Requirement: Full-name validation rejects invalid formats

With the other fields valid, the new-user e2e suite SHALL verify that invalid
full names show the full-name format error and send no registration request.

#### Scenario: Only one name is supplied

- **WHEN** the test sets Full Name to `John` and activates Add
- **THEN** the Full Name field shows
  `Enter a first name and at least one surname, each at least 2 characters.`
- **AND** no `POST /api/register` request is sent

#### Scenario: A name part is shorter than two characters

- **WHEN** the test sets Full Name to `John S` and activates Add
- **THEN** the Full Name field shows
  `Enter a first name and at least one surname, each at least 2 characters.`
- **AND** no `POST /api/register` request is sent

### Requirement: Email validation rejects malformed addresses

With the other fields valid, the new-user e2e suite SHALL verify that a
malformed email address shows the email format error and sends no registration
request.

#### Scenario: The email has no valid address format

- **WHEN** the test sets Email to `not-an-email` and activates Add
- **THEN** the Email field shows `Enter a valid email address.`
- **AND** no `POST /api/register` request is sent

### Requirement: Password validation rejects short passwords

With the other fields valid, the new-user e2e suite SHALL verify that a password
shorter than eight characters shows the password length error and sends no
registration request.

#### Scenario: Password has seven characters

- **WHEN** the test sets Password and Confirm Password to `1234567` and
  activates Add
- **THEN** the Password field shows
  `Password must be at least 8 characters.`
- **AND** no `POST /api/register` request is sent

### Requirement: Confirm Password validation rejects mismatches

With the other fields valid, the new-user e2e suite SHALL verify that a
confirmation that differs from the password shows the mismatch error and sends
no registration request.

#### Scenario: Confirmation does not match the password

- **WHEN** the test sets Password to `12345678` and Confirm Password to
  `12345679` and activates Add
- **THEN** the Confirm Password field shows `Passwords do not match.`
- **AND** no `POST /api/register` request is sent

### Requirement: Failed creation shows an error toast and preserves the form

The new-user e2e suite SHALL verify that when the mocked registration endpoint
rejects a valid submission, an error toast reports the normalized failure and
the drawer remains open with the entered values.

#### Scenario: The registration endpoint returns HTTP 400

- **WHEN** the mocked `POST /api/register` returns HTTP 400 with a JSON error
  body for a valid form submission
- **THEN** a toast titled `User creation failed` is shown
- **AND** the toast shows `Request failed with status 400`
- **AND** no toast titled `User created` is shown
- **AND** the drawer remains open with the entered Full Name, Email, Password,
  and Confirm Password values
- **AND** no users-list refetch is sent

### Requirement: Successful submission sends the mapped registration request

The new-user e2e suite SHALL verify that a valid submission sends one
registration request with the full name split into `first_name` and `last_name`
and without the confirmation password.

#### Scenario: Valid values are submitted

- **WHEN** the test fills a valid Full Name, Email, Password, and Confirm
  Password and activates Add
- **THEN** exactly one `POST /api/register` request is sent
- **AND** its JSON body contains the split `first_name` and `last_name`, the
  entered Email, and the entered Password
- **AND** the body contains no `confirmPassword` or `confirm_password` field

### Requirement: Successful creation closes the drawer, shows a toast, and refreshes the list

The new-user e2e suite SHALL verify that a successful creation closes the
drawer, shows the success toast, and refetches the current users list so the
created user is displayed.

#### Scenario: The registration endpoint succeeds

- **WHEN** the mocked `POST /api/register` returns HTTP 200 with a token for a
  valid form submission
- **THEN** the Add new user drawer closes
- **AND** a toast titled `User created` with description
  `The user was created successfully.` is shown
- **AND** a second `GET /api/users?page=1` request is sent
- **AND** the refreshed mock response includes the created user
- **AND** the users table displays the created user's name and email
- **AND** the browser pathname remains `/dashboard/users`

### Requirement: Tests mock the APIs and isolate requests

The new-user e2e suite SHALL intercept every users-list and registration API
request and its CORS preflight at the browser network boundary so that no
request reaches the configured real API.

#### Scenario: Any new-user scenario runs

- **WHEN** a new-user e2e scenario causes a users-list or registration API
  request or preflight
- **THEN** a Playwright route mock fulfills it without contacting the real
  service
- **AND** validation-only scenarios record no non-preflight registration request

#### Scenario: Registration succeeds or fails

- **WHEN** a new-user e2e scenario triggers a registration request
- **THEN** its route mock returns the scenario's success or error response
- **AND** the request record is isolated to that test
