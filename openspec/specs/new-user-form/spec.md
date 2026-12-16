# new-user-form Specification

## Purpose

Provide an Add new user Drawer and NewUser form opened from the Users page, with the same fields, validations, and validation timing as Signup.

## Requirements

### Requirement: NewUser form fields

The NewUser form SHALL display the Full Name, Email, Password, and Confirm Password fields, matching the Signup form's fields, and every field SHALL start empty.

#### Scenario: NewUser form shows the Signup fields

- **WHEN** a visitor opens the Add new user Drawer
- **THEN** the form displays the Full Name, Email, Password, and Confirm Password fields

#### Scenario: NewUser fields start empty

- **WHEN** a visitor opens the Add new user Drawer for the first time
- **THEN** the Full Name, Email, Password, and Confirm Password fields have empty values and no validation errors

### Requirement: NewUser form buttons

The NewUser form SHALL display a Cancel button using the ghost variant and an Add button using no variant (the default Button variant) at the end of the Drawer in a footer, side by side, with both buttons sharing the action row width equally and filling it.

#### Scenario: Cancel and Add buttons are displayed

- **WHEN** a visitor opens the Add new user Drawer
- **THEN** the form shows a Cancel button with the ghost variant and an Add button with the default variant

#### Scenario: Cancel and Add share the action row equally

- **WHEN** a visitor opens the Add new user Drawer
- **THEN** the Cancel and Add buttons appear side by side with equal widths that together fill the action row

#### Scenario: Action buttons are pinned to the end of the Drawer

- **WHEN** a visitor opens the Add new user Drawer
- **THEN** the Cancel and Add buttons appear in a footer at the bottom end of the Drawer, with the form fields scrolling above them

### Requirement: Cancel closes the Drawer

Activating the Cancel button SHALL close the Add new user Drawer without submitting the NewUser form.

#### Scenario: Cancel closes the Drawer without submitting

- **WHEN** a visitor activates the Cancel button in the Add new user Drawer
- **THEN** the Drawer closes and the form is not submitted

#### Scenario: Cancel does not trigger validation errors

- **WHEN** a visitor opens the Add new user Drawer and activates the Cancel button without filling any fields
- **THEN** the Drawer closes without showing validation errors

### Requirement: Add submits the form

Activating the Add button SHALL submit the NewUser form, which SHALL validate every field first and run its submit action only when validation passes.

#### Scenario: Add with invalid fields does not complete the submission

- **WHEN** a visitor activates the Add button while one or more fields are invalid
- **THEN** validation errors are shown and the submit action does not run

#### Scenario: Add with valid fields submits the form

- **WHEN** a visitor fills every field with valid values and activates the Add button
- **THEN** validation passes and the form's submit action runs

### Requirement: Add submission has no persistence

A valid Add submission SHALL use the placeholder submit action: no user SHALL be persisted, the Users table SHALL remain unchanged, and the Drawer SHALL remain open.

#### Scenario: Valid Add leaves the Users page unchanged

- **WHEN** a visitor completes a valid Add submission
- **THEN** the Users table is unchanged, no user is persisted, and the Drawer stays open

### Requirement: Add new user Drawer

Activating the `New user` button on `/dashboard/users` SHALL open a shadcn Drawer titled `Add new user`, positioned on the right side of the screen and opening from right to left into the screen, that contains the NewUser form.

#### Scenario: New user opens the Add new user Drawer

- **WHEN** a visitor activates the `New user` button on `/dashboard/users`
- **THEN** a Drawer opens with the title `Add new user` and contains the NewUser form

#### Scenario: Drawer opens from the right side of the screen

- **WHEN** a visitor activates the `New user` button on `/dashboard/users`
- **THEN** the Drawer appears on the right side of the screen and opens from right to left into the screen

### Requirement: Closing the Drawer clears the form

Closing the Add new user Drawer by any mechanism SHALL clear the NewUser form's field values and validation state, so reopening the Drawer shows all fields empty with no validation errors.

#### Scenario: Cancel and reopen shows empty fields

- **WHEN** a visitor enters values in the NewUser form, activates Cancel, and reopens the Drawer
- **THEN** all fields are empty and no validation errors are shown

#### Scenario: Dismissing the Drawer and reopening shows empty fields

- **WHEN** a visitor enters values in the NewUser form, dismisses the Drawer without Cancel, and reopens it
- **THEN** all fields are empty and no validation errors are shown

#### Scenario: Invalid submission errors are cleared after reopening

- **WHEN** a visitor submits the form with invalid fields, closes the Drawer, and reopens it
- **THEN** the fields are empty and no validation errors are shown

### Requirement: NewUser full name validation

The Full Name field SHALL reject empty or whitespace-only values and values that, after trimming, do not split on whitespace into at least two parts of at least two characters each.

#### Scenario: Name and surname are accepted

- **WHEN** a visitor submits the form with all other fields valid and the full name `John Smith`
- **THEN** the Full Name field shows no validation error

#### Scenario: Multiple surnames are accepted

- **WHEN** a visitor submits the form with all other fields valid and the full name `John van der Berg`
- **THEN** the Full Name field shows no validation error

#### Scenario: Surrounding and repeated whitespace is ignored

- **WHEN** a visitor submits the form with all other fields valid and the full name `  John   Smith  `
- **THEN** the Full Name field shows no validation error

#### Scenario: A single name is rejected

- **WHEN** a visitor submits the form with the full name `John`
- **THEN** the Full Name field shows an error

#### Scenario: A name part shorter than two characters is rejected

- **WHEN** a visitor submits the form with the full name `John S`
- **THEN** the Full Name field shows an error

#### Scenario: An empty or whitespace-only name is rejected

- **WHEN** a visitor submits the form with the full name `   `
- **THEN** the Full Name field shows an error indicating a name is required

### Requirement: NewUser email validation

The Email field SHALL require a non-empty value in a valid email address format.

#### Scenario: Empty email is rejected

- **WHEN** a visitor submits the form with an empty Email field
- **THEN** the Email field shows an error indicating an email address is required

#### Scenario: Invalid email format is rejected

- **WHEN** a visitor submits the form with the email `not-an-email`
- **THEN** the Email field shows an error indicating a valid email address is required

#### Scenario: Valid email is accepted

- **WHEN** a visitor submits the form with all other fields valid and the email `m@example.com`
- **THEN** the Email field shows no validation error

### Requirement: NewUser password validation

The Password field SHALL require a non-empty value of at least 8 characters.

#### Scenario: Empty password is rejected

- **WHEN** a visitor submits the form with an empty Password field
- **THEN** the Password field shows an error

#### Scenario: Password shorter than eight characters is rejected

- **WHEN** a visitor submits the form with the password `1234567`
- **THEN** the Password field shows an error

#### Scenario: Password of exactly eight characters is accepted

- **WHEN** a visitor submits the form with all other fields valid and the password `12345678`
- **THEN** the Password field shows no validation error

### Requirement: NewUser confirm password validation

The Confirm Password field SHALL require a non-empty value that exactly equals the Password field.

#### Scenario: Empty confirmation is rejected

- **WHEN** a visitor submits the form with an empty Confirm Password field
- **THEN** the Confirm Password field shows an error indicating confirmation is required

#### Scenario: Mismatched confirmation is rejected

- **WHEN** a visitor submits the form with the password `12345678` and confirmation `12345679`
- **THEN** the Confirm Password field shows an error indicating the passwords do not match

#### Scenario: Matching confirmation is accepted

- **WHEN** a visitor submits the form with all other fields valid and the password and confirmation both set to `12345678`
- **THEN** the Confirm Password field shows no validation error

#### Scenario: Changing the password updates a matching confirmation

- **WHEN** a visitor has submitted the form with matching password and confirmation, then changes the password to another value of at least eight characters that differs from the confirmation
- **THEN** the Confirm Password field shows an error indicating the passwords do not match

### Requirement: NewUser validation timing

The NewUser form SHALL show no field errors before the first submission attempt, SHALL validate every field on submission without completing an invalid submission, and SHALL revalidate field changes after the first submission attempt.

#### Scenario: No errors appear before the first submission

- **WHEN** a visitor enters an invalid email and moves focus away without submitting the form
- **THEN** no field validation error is shown

#### Scenario: Empty submission shows errors for every field

- **WHEN** a visitor submits the form with all fields empty
- **THEN** every field shows an error and the submission does not complete

#### Scenario: Correcting a field after submission clears its error

- **WHEN** a visitor has submitted the form with an invalid password and then enters a password of at least eight characters
- **THEN** the Password field's error is cleared

#### Scenario: Invalidating a field after submission shows its error

- **WHEN** a visitor has submitted the form with a valid name and then changes the full name to `John`
- **THEN** the Full Name field shows an error
