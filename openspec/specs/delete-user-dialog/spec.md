# delete-user-dialog Specification

## Purpose

Provide a centered confirmation dialog opened from a user row that identifies
the selected user, offers safe cancel and confirm actions, and reports
TanStack Query deletion outcomes through dialog state and toast feedback.

## Requirements

### Requirement: Delete dialog opens centered as a modal

Activating a row's trash-icon delete button SHALL open one controlled shadcn
Dialog in the middle of the viewport, above a modal overlay.

#### Scenario: Delete button opens a centered modal dialog

- **WHEN** a visitor activates the delete button on a user row
- **THEN** one modal dialog opens in the middle of the viewport

#### Scenario: Opening the dialog does not delete the user

- **WHEN** the confirmation dialog opens
- **THEN** no delete request has been sent yet

### Requirement: Dialog copy identifies the selected row's user

The dialog SHALL display the title `Delete user` and the description
`Are you sure you want to delete the user <NAME>?`, where `<NAME>` is the `name`
supplied by the clicked row. The dialog SHALL also receive that row's `id` for
the confirmation request.

#### Scenario: Dialog uses the clicked row's name

- **WHEN** the dialog opens for a row whose name is `George Edwards`
- **THEN** the title reads `Delete user` and the description reads
  `Are you sure you want to delete the user George Edwards?`

#### Scenario: A later open uses the newly clicked row's name

- **WHEN** the dialog was opened for `George Edwards`, closed, and then opened
  for `Janet Weaver`
- **THEN** the description reads
  `Are you sure you want to delete the user Janet Weaver?`

### Requirement: Footer actions have equal widths and requested styling

The dialog footer SHALL contain two buttons that share the footer width equally,
each taking 50%: `Cancel` with the `ghost` variant and `Yes, Delete` with a
`rose-500` background and white text.

#### Scenario: Cancel and Yes, Delete share the footer equally

- **WHEN** the confirmation dialog is displayed
- **THEN** its footer has two side-by-side buttons, each filling 50% of the
  footer width

#### Scenario: Cancel uses the ghost variant

- **WHEN** the confirmation dialog is displayed
- **THEN** its `Cancel` button uses the ghost variant

#### Scenario: Yes, Delete uses the destructive rose styling

- **WHEN** the confirmation dialog is displayed
- **THEN** its `Yes, Delete` button has a `rose-500` background and white text

### Requirement: Cancel or dismissal closes without deleting

Activating `Cancel` SHALL close the dialog without starting a delete request or
dispatching a toast. Dismissing the dialog through its other close controls
SHALL also close it without requesting a deletion while no delete is in flight.

#### Scenario: Cancel closes without a request

- **WHEN** a visitor activates `Cancel`
- **THEN** the dialog closes, no delete request is sent, and no toast is shown

#### Scenario: Dismissal closes without a request

- **WHEN** no delete request is in flight and the visitor dismisses the dialog
  without activating `Cancel`
- **THEN** the dialog closes, no delete request is sent, and no toast is shown

### Requirement: Confirm deletes the selected user's id

Activating `Yes, Delete` SHALL send exactly one `DELETE /api/users/<id>` request
for the `id` supplied by the selected row, not for its name or another row's id.

#### Scenario: Confirmation targets the selected user's id

- **WHEN** the dialog was opened for row id `7` and the visitor activates
  `Yes, Delete`
- **THEN** one `DELETE /api/users/7` request is sent with no request body

#### Scenario: A later confirmation targets the newly selected id

- **WHEN** the dialog is closed after viewing row id `7`, opened for row id
  `12`, and confirmed
- **THEN** one `DELETE /api/users/12` request is sent

### Requirement: Confirmation is guarded while deletion is in flight

While the delete request is pending, both footer buttons SHALL be disabled, the
dialog SHALL remain open, and further attempts to confirm or dismiss SHALL NOT
start another request.

#### Scenario: Pending deletion disables the actions

- **WHEN** a delete request is in flight
- **THEN** `Cancel` and `Yes, Delete` are disabled and the dialog remains open

#### Scenario: A repeated confirmation does not send a second request

- **WHEN** a delete request is already in flight and confirmation is attempted
  again
- **THEN** no second DELETE request is sent

#### Scenario: Dismissal is blocked while deletion is pending

- **WHEN** a delete request is in flight and a dismissal is attempted
- **THEN** the dialog remains open until the request settles

### Requirement: Successful deletion closes the dialog with a success toast

When the delete request succeeds, the system SHALL close the dialog and
dispatch one shadcn toast with type `success`, title `User deleted`, and
description `The user was deleted successfully.`

#### Scenario: Success closes the dialog

- **WHEN** the DELETE request succeeds
- **THEN** the confirmation dialog closes

#### Scenario: Success dispatches a success toast

- **WHEN** the DELETE request succeeds
- **THEN** one toast with type `success`, title `User deleted`, and description
  `The user was deleted successfully.` is shown

### Requirement: Failed deletion shows an error toast and keeps the dialog open

When the delete request fails, the system SHALL keep the dialog open and
dispatch one shadcn toast with type `error`, title `Delete failed`, and the
error's displayable message as its description. It SHALL NOT show a success
toast or close the dialog, and the visitor SHALL be able to retry.

#### Scenario: Failure shows the error message and keeps the dialog open

- **WHEN** the DELETE request fails with the displayable message
  `User not found.`
- **THEN** one toast with type `error`, title `Delete failed`, and description
  `User not found.` is shown, the dialog remains open, and no success toast is
  shown

#### Scenario: A failed deletion can be retried

- **WHEN** the DELETE request fails, has settled, and the visitor activates
  `Yes, Delete` again
- **THEN** another DELETE request is sent for the same selected user id
