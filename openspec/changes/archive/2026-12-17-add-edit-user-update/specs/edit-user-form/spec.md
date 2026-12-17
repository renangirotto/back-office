# Spec Delta

## ADDED Requirements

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

## REMOVED Requirements

### Requirement: EditUser form fields

**Reason**: Fields now load the selected row's name and email instead of
starting empty on every open.

**Migration**: Use `EditUser fields load the selected row` for the field
contract.

### Requirement: Closing the Drawer clears the EditUser form

**Reason**: Reopening now resets the form to the selected row's current values
rather than clearing both fields to empty.

**Migration**: Use `Closing the Drawer resets the EditUser form` for reset
behavior.

### Requirement: Update submission has no persistence

**Reason**: Update now calls the edit-user service, persists edited values,
closes the Drawer on success, and refreshes the Users list.

**Migration**: Use `Valid Update sends the selected user's edit`, `Successful
update closes the Edit User Drawer`, and `Successful update shows a success
toast` for the replacement behavior.
