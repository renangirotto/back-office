# login-submission Specification

## Purpose

Wire the login form's submit to the login service through a TanStack Query hook
so valid credentials authenticate the visitor and redirect by role — admins to
the users dashboard and everyone else to the home page — with a loading and
disabled submit button during the request.

## Requirements

### Requirement: Login submit sends the credentials to the login service

On a valid submit, the login form SHALL send the entered email and password to
the login service as a single `{ email, password }` object through a TanStack
Query hook at `forms/Login/hooks/useQuery.ts`.

#### Scenario: Valid submit sends the credentials

- **WHEN** a visitor submits the login form with a valid email and password
- **THEN** the login service is called with a `{ email, password }` object
  containing the entered values

### Requirement: Submit button shows loading and is disabled during the request

The login form's submit button SHALL show a loading state and SHALL be disabled
while the login request is in flight, so a second submit cannot be triggered
until the request settles.

#### Scenario: Button is disabled while the request runs

- **WHEN** a valid login submit is in flight
- **THEN** the submit button is disabled and shows a loading state

#### Scenario: Button is re-enabled after the request settles

- **WHEN** the login request finishes, successfully or with an error
- **THEN** the submit button is enabled again and no longer shows the loading
  state

### Requirement: Admin login redirects to the users dashboard

When the login request succeeds and the returned role is `"admin"`, the system
SHALL redirect to `/dashboard/users`.

#### Scenario: Admin role redirects to users

- **WHEN** login succeeds with a returned role of `"admin"`
- **THEN** the application redirects to `/dashboard/users`

### Requirement: Non-admin login redirects to home

When the login request succeeds and the returned role is not `"admin"`, the
system SHALL redirect to the top-level home route `/home`.

#### Scenario: Member role redirects to home

- **WHEN** login succeeds with a returned role of `"member"`
- **THEN** the application redirects to `/home`

### Requirement: Failed login stays on the login page

When the login request fails, the system SHALL NOT redirect and SHALL leave the
visitor on the login page.

#### Scenario: Error leaves the visitor on login

- **WHEN** the login request fails
- **THEN** the application stays on the login page and does not redirect

### Requirement: Dashboard route constants

The shared routes constant SHALL expose a `dashboard` destination group with
`home` pointing to `/dashboard/home` and `users` pointing to `/dashboard/users`.

#### Scenario: Dashboard home and users destinations are available

- **WHEN** code references the shared routes constant
- **THEN** it provides `dashboard.home` equal to `/dashboard/home` and
  `dashboard.users` equal to `/dashboard/users`

### Requirement: Failed login shows an error toast

When a valid login submit reaches the login service and the request fails, the
system SHALL display a shadcn Base UI toast of type `error` containing the
failure's error message and SHALL NOT redirect.

#### Scenario: Service error is shown in an error toast

- **WHEN** a visitor submits the login form with valid field values and the
  login request fails with an error message
- **THEN** the system displays a toast of type `error` containing that error
  message
- **AND** the visitor remains on the login page

#### Scenario: Successful login shows no error toast

- **WHEN** a visitor submits the login form with valid field values and the
  login request succeeds
- **THEN** no error toast is displayed and the existing role-based redirect
  occurs

### Requirement: Invalid email is validated by the form schema

The login form SHALL opt out of native browser constraint validation so that
submitting a malformed email reaches the form's zod validation and displays
"Enter a valid email address."

#### Scenario: Malformed email reaches zod validation

- **WHEN** a visitor submits the login form with a malformed email address and a non-empty password
- **THEN** the email field shows the error "Enter a valid email address."
- **AND** no login request is sent
