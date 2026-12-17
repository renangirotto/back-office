# Spec Delta

## REMOVED Requirements

### Requirement: Delete button performs no action

**Reason**: The delete action is now implemented through the confirmation
dialog and the delete-user service instead of remaining a UI placeholder.

**Migration**: Use the added `Delete button opens the Delete User dialog with
the selected row's identity` and `Successful deletion refreshes the current
users page` requirements. The delete button's icon, rose-500 color, accessible
name, and row action placement remain unchanged.

## ADDED Requirements

### Requirement: Delete button opens the Delete User dialog with the selected row's identity

Activating any row's accessible trash-icon delete button SHALL open the shared
Delete User confirmation dialog and pass that row's `id` and `name` to it. The
button SHALL remain in the row's action area with its trash icon and rose-500
styling.

#### Scenario: Delete passes the clicked row's id and name

- **WHEN** a visitor activates the delete button for the row for `George
  Edwards` with id `7`
- **THEN** the Delete User dialog opens with `George Edwards` as the selected
  name and `7` as the selected id used by the confirmation request

#### Scenario: A different row passes its own identity

- **WHEN** the visitor closes that dialog and activates the delete button for
  the row for `Janet Weaver` with id `12`
- **THEN** the Delete User dialog opens with `Janet Weaver` as the selected
  name and `12` as the selected id used by the confirmation request

#### Scenario: Other row actions remain available

- **WHEN** the Users table is displayed
- **THEN** every row still has its accessible edit button and its rose-500
  trash-icon delete button, and the edit and New User flows continue to work
  independently of the delete dialog

### Requirement: Successful deletion refreshes the current users page

After a user is deleted successfully, the Users page SHALL refetch the users
list for the current route's `page` query parameter, using page `1` when the
parameter is absent, and display the refreshed rows. It SHALL preserve the
current route and its `page` value without navigating.

#### Scenario: Current page is refetched after deletion

- **WHEN** a deletion succeeds while the route is
  `/dashboard/users?page=2`
- **THEN** the Users list is fetched again for page `2` and the route remains
  `/dashboard/users?page=2`

#### Scenario: The refreshed list replaces the displayed rows

- **WHEN** a deletion succeeds and the refreshed list response no longer
  includes the deleted user
- **THEN** the Users table no longer displays that user's row

#### Scenario: Default page is preserved when no page parameter exists

- **WHEN** a deletion succeeds while the route is `/dashboard/users` without a
  `page` parameter
- **THEN** the Users list is fetched again for its default page `1` and the
  route remains `/dashboard/users` without a `page` parameter

#### Scenario: Failed deletion does not refresh the list

- **WHEN** the delete request fails
- **THEN** the delete flow does not refetch the Users list
