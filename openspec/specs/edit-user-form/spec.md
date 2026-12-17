# edit-user-form Specification

## Purpose

Provide an Edit User Drawer and EditUser form opened from every Users table
row's edit button, with Signup-equivalent Full Name and Email validation and
an intentionally UI-only Update action.

## Requirements

### Requirement: EditUser fields load the selected row

The EditUser form SHALL display only a Full Name field and an Email field. On
each Drawer open, the form SHALL receive the selected row's `id`, `name`, and
`email` and SHALL start with the Full Name and Email fields prefilled from that
row's `name` and `email`, with no validation errors. The `id` SHALL NOT be an
editable field.

#### Scenario: EditUser form shows only the required fields

- **WHEN** a visitor opens the Edit User Drawer
- **THEN** the form displays Full Name and Email fields and no Password,
  Confirm Password, or editable ID field

#### Scenario: EditUser fields load the selected row values

- **WHEN** a visitor activates the edit button for a row whose name is
  `George Edwards` and email is `george.edwards@reqres.in`
- **THEN** the Full Name field contains `George Edwards`, the Email field
  contains `george.edwards@reqres.in`, and neither field shows a validation
  error

#### Scenario: Each open loads the row that was clicked

- **WHEN** a visitor closes the Drawer for `George Edwards` and activates the
  edit button for `Janet Weaver`
- **THEN** the Full Name and Email fields contain Janet Weaver's row values

### Requirement: Closing the Drawer resets the EditUser form

Closing the Edit User Drawer by any mechanism SHALL discard unsaved edits and
discard validation state, so reopening the Drawer for a row shows that row's
current name and email with no validation errors.

#### Scenario: Cancel and reopen restores the selected row values

- **WHEN** a visitor changes both fields, activates Cancel, and reopens the
  Drawer for the same row
- **THEN** both fields show that row's name and email and no validation errors

#### Scenario: Dismissing the Drawer and reopening restores the selected row values

- **WHEN** a visitor changes both fields, dismisses the Drawer without Cancel,
  and reopens it for the same row
- **THEN** both fields show that row's name and email and no validation errors

#### Scenario: Invalid submission errors are cleared after reopening

- **WHEN** a visitor submits invalid values, closes the Drawer, and reopens it
- **THEN** both fields show the selected row's name and email and no validation
  errors

### Requirement: EditUser form buttons

The EditUser form SHALL display a Cancel button using the ghost variant and an
Update button using no variant (the default Button variant) in a footer at the
end of the Drawer, side by side, with both buttons sharing the action-row width
equally and filling it.

#### Scenario: Cancel and Update buttons are displayed

- **WHEN** a visitor opens the Edit User Drawer
- **THEN** the form shows a Cancel button with the ghost variant and an Update
  button with the default Button variant

#### Scenario: Cancel and Update share the action row equally

- **WHEN** a visitor opens the Edit User Drawer
- **THEN** the Cancel and Update buttons appear side by side with equal widths
  that together fill the action row

#### Scenario: Action buttons are pinned to the end of the Drawer

- **WHEN** a visitor opens the Edit User Drawer
- **THEN** the Cancel and Update buttons appear in a footer at the bottom end of
  the Drawer, with the form fields scrolling above them

### Requirement: Cancel closes the Edit User Drawer

Activating the Cancel button SHALL close the Edit User Drawer without
submitting the EditUser form.

#### Scenario: Cancel closes the Drawer without submitting

- **WHEN** a visitor activates Cancel in the Edit User Drawer
- **THEN** the Drawer closes and the form is not submitted

#### Scenario: Cancel does not trigger validation errors

- **WHEN** a visitor opens the Edit User Drawer and activates Cancel without
  filling either field
- **THEN** the Drawer closes without showing validation errors

### Requirement: Update submits the EditUser form

Activating Update SHALL submit the EditUser form, which SHALL validate both
fields first and run its submit action only when validation passes.

#### Scenario: Update with invalid fields does not complete the submission

- **WHEN** a visitor activates Update while one or more fields are invalid
- **THEN** validation errors are shown and the submit action does not run

#### Scenario: Update with valid fields submits the form

- **WHEN** a visitor fills both fields with valid values and activates Update
- **THEN** validation passes and the form's submit action runs

### Requirement: Valid Update sends the selected user's edit

A valid Update submission SHALL send a PUT request through the edit-user
service using the selected row's `id` and the current Full Name and Email field
values. A submission that fails validation SHALL NOT send a request.

#### Scenario: Valid Update sends id, name, and email

- **WHEN** a visitor changes the selected row's name and email to valid values
  and activates Update
- **THEN** one PUT request is sent to the selected row's user URL with those
  edited values as the name and email body

#### Scenario: Invalid Update sends no request

- **WHEN** a visitor activates Update while the name or email is invalid
- **THEN** validation errors are shown and no update request is sent

### Requirement: Successful update closes the Edit User Drawer

When the update request succeeds, the EditUser form SHALL close the Edit User
Drawer.

#### Scenario: Success closes the Drawer

- **WHEN** the update request succeeds
- **THEN** the Edit User Drawer closes

### Requirement: Successful update shows a success toast

When the update request succeeds, the EditUser flow SHALL dispatch one shadcn
toast with type `success` and a message stating that the user update succeeded.

#### Scenario: Success toast is shown

- **WHEN** the update request succeeds
- **THEN** a toast with type `success` titled `User updated` and description
  `The user was updated successfully.` is shown

### Requirement: Failed update shows an error toast and preserves edits

When the update request fails, the EditUser flow SHALL dispatch one shadcn toast
with type `error` and the error's displayable message. The Drawer SHALL remain
open and SHALL retain the entered name and email. No success toast SHALL be
shown for that failure.

#### Scenario: Failed update shows an error and keeps the form open

- **WHEN** the update request fails with a displayable error message
- **THEN** a toast with type `error` titled `Update failed` and the error's
  message is shown, the Drawer remains open, and the entered values remain in
  the form

### Requirement: Edit User Drawer layout

Opening the Edit User Drawer SHALL show a shadcn Drawer positioned on the right
side of the screen that opens from right to left and contains the EditUser
form.

#### Scenario: Drawer contains the EditUser form

- **WHEN** a visitor activates a row's edit button
- **THEN** a Drawer opens containing the EditUser form

#### Scenario: Drawer opens from the right side of the screen

- **WHEN** a visitor activates a row's edit button
- **THEN** the Drawer appears on the right side of the screen and opens from
  right to left into the screen

### Requirement: Dynamic Edit User Drawer title

The Edit User Drawer title SHALL read `Edit User <FULL_NAME>`, where
`<FULL_NAME>` is the full name of the user in the clicked table row.

#### Scenario: Title uses the clicked user's full name

- **WHEN** a visitor activates the edit button for `George Edwards`
- **THEN** the Drawer title reads `Edit User George Edwards`

#### Scenario: Title reflects a different clicked row

- **WHEN** a visitor closes the Drawer and activates the edit button for
  `Janet Weaver`
- **THEN** the Drawer title reads `Edit User Janet Weaver`

### Requirement: EditUser full name validation

The Full Name field SHALL reject empty or whitespace-only values and values
that, after trimming, do not split on whitespace into at least two parts of at
least two characters each.

#### Scenario: Name and surname are accepted

- **WHEN** a visitor submits the form with all other fields valid and the full
  name `John Smith`
- **THEN** the Full Name field shows no validation error

#### Scenario: Multiple surnames are accepted

- **WHEN** a visitor submits the form with all other fields valid and the full
  name `John van der Berg`
- **THEN** the Full Name field shows no validation error

#### Scenario: Surrounding and repeated whitespace is ignored

- **WHEN** a visitor submits the form with all other fields valid and the full
  name `  John   Smith  `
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

### Requirement: EditUser email validation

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

### Requirement: EditUser validation timing

The EditUser form SHALL show no field errors before the first submission
attempt, SHALL validate both fields on submission without completing an invalid
submission, and SHALL revalidate field changes after the first submission
attempt.

#### Scenario: No errors appear before the first submission

- **WHEN** a visitor enters an invalid full name and moves focus away without
  submitting the form
- **THEN** no field validation error is shown

#### Scenario: Empty submission shows errors for both fields

- **WHEN** a visitor submits the form with both fields empty
- **THEN** both fields show an error and the submission does not complete

#### Scenario: Correcting a field after submission clears its error

- **WHEN** a visitor has submitted the form with an invalid email and then
  enters a valid email address
- **THEN** the Email field's error is cleared

#### Scenario: Invalidating a field after submission shows its error

- **WHEN** a visitor has submitted the form with a valid full name and then
  changes the full name to `John`
- **THEN** the Full Name field shows an error
