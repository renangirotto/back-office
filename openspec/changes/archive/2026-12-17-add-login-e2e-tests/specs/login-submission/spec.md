## ADDED Requirements

### Requirement: Invalid email is validated by the form schema

The login form SHALL opt out of native browser constraint validation so that
submitting a malformed email reaches the form's zod validation and displays
"Enter a valid email address."

#### Scenario: Malformed email reaches zod validation

- **WHEN** a visitor submits the login form with a malformed email address and a non-empty password
- **THEN** the email field shows the error "Enter a valid email address."
- **AND** no login request is sent
