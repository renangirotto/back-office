# signup-e2e-tests Specification

## Purpose

Define browser-level Playwright coverage for signup field validation,
registration feedback, navigation, and isolation from the real registration
API.

## Requirements

### Requirement: Empty submission reports every required field

The signup e2e suite SHALL verify that submitting the form with all four
fields empty shows the required-error message for each field and sends no
registration request.

#### Scenario: All fields are empty

- **WHEN** the test submits the signup form without entering any values
- **THEN** the Full Name field shows "Full name is required."
- **AND** the Email field shows "Email is required."
- **AND** the Password field shows "Password is required."
- **AND** the Confirm Password field shows "Confirm password is required."
- **AND** no registration API request is sent

### Requirement: Full-name validation rejects invalid formats

With the other fields valid, the signup e2e suite SHALL verify that names
failing the format rules show the full-name format error and send no
registration request.

#### Scenario: Only one name is supplied

- **WHEN** the test submits the valid values with the Full Name `John`
- **THEN** the Full Name field shows "Enter a first name and at least one surname, each at least 2 characters."
- **AND** no registration API request is sent

#### Scenario: A name part is shorter than two characters

- **WHEN** the test submits the valid values with the Full Name `John S`
- **THEN** the Full Name field shows "Enter a first name and at least one surname, each at least 2 characters."
- **AND** no registration API request is sent

### Requirement: Email validation rejects malformed addresses

With the other fields valid, the signup e2e suite SHALL verify that a
malformed email address shows the email format error and sends no registration
request.

#### Scenario: The email has no valid address format

- **WHEN** the test submits the valid values with the Email `not-an-email`
- **THEN** the Email field shows "Enter a valid email address."
- **AND** no registration API request is sent

### Requirement: Password validation rejects short passwords

With the other fields valid, the signup e2e suite SHALL verify that a password
shorter than eight characters shows the minimum-length error and sends no
registration request.

#### Scenario: The password is seven characters long

- **WHEN** the test submits the valid values with the Password and Confirm Password both set to `1234567`
- **THEN** the Password field shows "Password must be at least 8 characters."
- **AND** no registration API request is sent

### Requirement: Confirmation validation rejects mismatched passwords

With the other fields valid, the signup e2e suite SHALL verify that a
confirmation differing from the password shows the mismatch error and sends
no registration request.

#### Scenario: The confirmation differs from the password

- **WHEN** the test submits the valid values with the Password `12345678` and Confirm Password `12345679`
- **THEN** the Confirm Password field shows "Passwords do not match."
- **AND** no registration API request is sent

### Requirement: Failed registration shows an error toast

The signup e2e suite SHALL verify that when the mocked registration endpoint
rejects a valid submission, an error toast reports the normalized failure and
the visitor remains on `/signup`.

#### Scenario: The registration endpoint returns HTTP 400

- **WHEN** the mocked `POST /api/register` returns HTTP 400 with a JSON error body for a valid form submission
- **THEN** a toast titled "Registration failed" is shown
- **AND** the toast shows "Request failed with status 400"
- **AND** the browser remains on `/signup`

### Requirement: Successful registration sends the mapped payload

The signup e2e suite SHALL verify that a valid submission sends one
registration request whose raw body contains the first name, surname, email,
and password, without the confirmation field.

#### Scenario: A valid form is submitted

- **WHEN** the test submits Full Name `Ada Lovelace`, Email `ada@example.com`, Password `12345678`, and matching confirmation
- **THEN** exactly one `POST /api/register` request is sent
- **AND** its JSON body is `{ "first_name": "Ada", "last_name": "Lovelace", "email": "ada@example.com", "password": "12345678" }`

### Requirement: Successful registration redirects to home

The signup e2e suite SHALL verify that a successful registration containing a
token navigates to `/home` and displays the member account summary for the
registered visitor.

#### Scenario: The registration endpoint returns a token

- **WHEN** the mocked `POST /api/register` returns HTTP 200 with a token for a valid form submission
- **THEN** the browser pathname becomes `/home`
- **AND** the page shows "Hello, Ada."
- **AND** the page shows "This is a member access role."

### Requirement: The sign-in link opens the login page

The signup e2e suite SHALL verify that selecting the signup page's `Sign in`
link navigates to `/login` and displays the login form.

#### Scenario: The visitor selects Sign in

- **WHEN** the test selects the `Sign in` link on `/signup`
- **THEN** the browser pathname becomes `/login`
- **AND** the login form heading "Login to your account" is shown

### Requirement: Tests mock the registration API

The signup e2e suite SHALL intercept every registration API request and its
CORS preflight at the browser network boundary so that no request reaches the
configured real API.

#### Scenario: Any signup scenario runs

- **WHEN** a signup e2e scenario causes an API request or preflight
- **THEN** a Playwright route mock fulfills it without contacting the real service
- **AND** validation-only scenarios record no non-preflight registration request

#### Scenario: Registration succeeds or fails

- **WHEN** a signup e2e scenario triggers registration
- **THEN** its route mock returns the scenario's success or error response
- **AND** the request record is isolated to that test
