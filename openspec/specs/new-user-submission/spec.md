# new-user-submission Specification

## Purpose

Define the dashboard Add new user submission lifecycle, from a validated form
value through the registration request, user feedback, and Drawer closure.

## Requirements

### Requirement: Valid dashboard submission sends registration data

On a valid Add submit, the NewUser form SHALL send the full name split into a
given name and surname, the entered email and password, and no confirmation
password to the registration service. The first whitespace-separated name token
SHALL be the given name and the remaining tokens joined by one space SHALL be
the surname.

#### Scenario: Two-part name is mapped

- **WHEN** a visitor submits the NewUser form with the valid full name
  `John Smith`, an email, and a matching password
- **THEN** the registration request contains `first_name` `John`, `last_name`
  `Smith`, the entered email, and the entered password

#### Scenario: Multi-word surname is mapped

- **WHEN** a visitor submits the NewUser form with the valid full name
  `John van der Berg`
- **THEN** the registration request contains `first_name` `John` and
  `last_name` `van der Berg`

#### Scenario: Repeated and surrounding name whitespace is normalized

- **WHEN** a visitor submits the NewUser form with the valid full name
  `  John   van der Berg  `
- **THEN** the registration request contains `first_name` `John` and
  `last_name` `van der Berg`

#### Scenario: Confirmation password is not requested

- **WHEN** a visitor submits the NewUser form with valid matching password and
  confirmation values
- **THEN** the registration request does not contain a `confirmPassword` or
  `confirm_password` field

### Requirement: Add is protected while creation is in flight

The Add button SHALL be disabled and expose a busy state while the creation
request is in flight. A second valid submit of that open form SHALL NOT start
another request until the current request settles.

#### Scenario: Add is disabled during the request

- **WHEN** a valid Add submission is in flight
- **THEN** the Add button is disabled and marked busy

#### Scenario: Duplicate submit is ignored while pending

- **WHEN** the creation request is already in flight and another valid submit
  is attempted from the same open form
- **THEN** no second creation request is sent

#### Scenario: Add is enabled after the request settles

- **WHEN** the creation request succeeds or fails
- **THEN** the Add button is enabled again and no longer marked busy

### Requirement: Successful creation closes the Drawer with a success toast

When the dashboard creation request succeeds, the system SHALL close the Add
new user Drawer and dispatch a `success` toast stating that the user was
created. The success feedback SHALL NOT depend on the Drawer remaining mounted.

#### Scenario: Success closes the Drawer

- **WHEN** a valid Add submission succeeds
- **THEN** the Add new user Drawer closes

#### Scenario: Success dispatches a success toast

- **WHEN** a valid Add submission succeeds
- **THEN** a `success` toast stating that the user was created is displayed

#### Scenario: Reopening after success starts a fresh form

- **WHEN** the Drawer closes after a successful Add and the visitor reopens it
- **THEN** all NewUser fields are empty and show no validation errors

### Requirement: Failed creation keeps the Drawer open with an error toast

When the dashboard creation request fails, the system SHALL dispatch an `error`
toast whose description is the error's displayable message. It SHALL leave the
Add new user Drawer open with the entered values and validation state intact
so the visitor can correct or retry the submission.

#### Scenario: Failure dispatches an error toast with the error message

- **WHEN** the creation request fails with an error whose message is
  `Email already exists.`
- **THEN** an `error` toast is displayed with the description
  `Email already exists.`

#### Scenario: Failure keeps the entered values in the Drawer

- **WHEN** the creation request fails after a valid submit
- **THEN** the Add new user Drawer remains open with the submitted field
  values available for editing

#### Scenario: A failed submission can be retried

- **WHEN** the creation request fails and the visitor submits the corrected
  form after the request has settled
- **THEN** a new registration request is sent with the corrected values
