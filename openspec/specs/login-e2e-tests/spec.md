# login-e2e-tests Specification

## Purpose

Define the end-to-end test coverage for the login page: the field-validation,
error-feedback, and successful-redirect scenarios the Playwright suite must
verify, without ever calling the real login or user-list API.

## Requirements

### Requirement: Empty submit shows field errors

The login e2e suite SHALL verify that submitting the login form with both
fields empty displays a field error for each field and sends no login request.

#### Scenario: Empty email and password

- **WHEN** the test submits the login form with both fields empty
- **THEN** the email field shows the error "Email is required."
- **AND** the password field shows the error "Password is required."
- **AND** no login API request is sent

### Requirement: Invalid email shows an email error

The login e2e suite SHALL verify that submitting an invalid email address
displays an email field error and sends no login request.

#### Scenario: Malformed email address

- **WHEN** the test submits the login form with an invalid email address and a
  valid password
- **THEN** the email field shows the error "Enter a valid email address."
- **AND** no login API request is sent

### Requirement: Failed login shows an error toast

The login e2e suite SHALL verify that when the mocked login API returns a
failure, an error toast titled "Login failed" is displayed and the visitor
stays on the login page.

#### Scenario: API rejects the credentials

- **WHEN** the test mocks the login API to fail and submits valid credentials
- **THEN** an error toast titled "Login failed" is displayed
- **AND** the application stays on the login page

### Requirement: Successful admin login redirects to the users dashboard

The login e2e suite SHALL verify that when the mocked login API succeeds for
the admin email, the application redirects to `/dashboard/users`.

#### Scenario: Admin credentials succeed

- **WHEN** the test mocks the login API to return a token and submits the admin
  email and password
- **THEN** the application redirects to `/dashboard/users`

### Requirement: Tests mock the API instead of calling the real service

The login e2e suite SHALL intercept the login and user-list requests with
Playwright route mocks so that no request reaches the configured real API.

#### Scenario: No real API requests leave the browser

- **WHEN** any login e2e scenario runs
- **THEN** every `POST /api/login` request is fulfilled by a mock
- **AND** the user-list request for the redirect target is fulfilled by a mock
- **AND** no request reaches the real API
