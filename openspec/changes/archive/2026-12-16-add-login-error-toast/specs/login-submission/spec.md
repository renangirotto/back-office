# Spec Delta

## ADDED Requirements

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
