# signup-submission Specification

## Purpose

Wire the signup form's submit to the registration service through a TanStack
Query hook so a valid registration creates the account and redirects to home,
with an error toast when registration fails.

## Requirements

### Requirement: Signup submit maps the full name and sends the registration data

On a valid submit, the signup form SHALL map the full name to `first_name` (the
first whitespace-separated token) and `last_name` (the remaining tokens joined by
a single space) and SHALL send `{ first_name, last_name, email, password }` to
the registration service through a TanStack Query hook at
`forms/Signup/hooks/useQuery.ts`.

#### Scenario: Two-part name is mapped

- **WHEN** a visitor submits the form with a valid full name `John Smith`, email,
  and password
- **THEN** the service is called with `first_name` `John`, `last_name` `Smith`,
  and the entered email and password

#### Scenario: Multi-word surname is mapped

- **WHEN** a visitor submits the form with a valid full name `John van der Berg`
- **THEN** the service is called with `first_name` `John` and `last_name`
  `van der Berg`

#### Scenario: Repeated whitespace is collapsed

- **WHEN** a visitor submits the form with a valid full name `  John   Smith  `
- **THEN** the service is called with `first_name` `John` and `last_name` `Smith`

### Requirement: Submit button shows loading and is disabled during the request

The signup form's submit button SHALL show a loading state and SHALL be disabled
while the registration request is in flight.

#### Scenario: Button is disabled while the request runs

- **WHEN** a valid signup submit is in flight
- **THEN** the submit button is disabled and shows a loading state

#### Scenario: Button is re-enabled after the request settles

- **WHEN** the registration request finishes, successfully or with an error
- **THEN** the submit button is enabled again and no longer shows the loading
  state

### Requirement: Successful registration redirects to home

When the registration request succeeds, the system SHALL redirect to the
top-level home route `/home`.

#### Scenario: Success redirects to home

- **WHEN** registration succeeds
- **THEN** the application redirects to `/home`

### Requirement: Failed registration shows an error toast and stays on signup

When the registration request fails, the system SHALL display a toast of type
error carrying the service error message and SHALL NOT redirect.

#### Scenario: Error toast is shown

- **WHEN** registration fails with an error message
- **THEN** an error toast is displayed with that error message

#### Scenario: Visitor stays on signup

- **WHEN** registration fails
- **THEN** the application stays on the signup page and does not redirect
