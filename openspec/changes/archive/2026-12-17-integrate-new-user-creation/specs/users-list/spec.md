# Spec Delta

## ADDED Requirements

### Requirement: Successful creation refreshes the current users page

After a successful dashboard user creation closes the Drawer, the Users page
SHALL refetch the active users list for the current route's `page` query
parameter, using page `1` when it is absent, and display the refreshed rows. It
SHALL preserve the route and its query parameter without navigating or
replacing the URL.

#### Scenario: Current page is refetched after creation

- **WHEN** dashboard user creation succeeds while the route is
  `/dashboard/users?page=2`
- **THEN** the Users list is fetched again for page `2` and the route remains
  `/dashboard/users?page=2`

#### Scenario: Refreshed response shows the created user

- **WHEN** dashboard user creation succeeds and the refreshed list response for
  the current page includes the created user
- **THEN** the Users table displays the created user's returned name, email,
  role, and avatar on its row

#### Scenario: Default page is preserved when no page parameter exists

- **WHEN** dashboard user creation succeeds while the route is
  `/dashboard/users` without a `page` parameter
- **THEN** the Users list is fetched again for its default page `1` and the
  route remains `/dashboard/users` without a `page` parameter

#### Scenario: Failed creation does not refresh the list

- **WHEN** dashboard user creation fails
- **THEN** the creation flow does not refetch the Users list

#### Scenario: Refresh follows the route active when creation succeeds

- **WHEN** the route's `page` parameter changes from `2` to `3` while a
  creation request is in flight and that request then succeeds
- **THEN** the active Users list for page `3` is refetched and the route remains
  `/dashboard/users?page=3`

## MODIFIED Requirements

### Requirement: Fetched users are available to the drawers

The Users page SHALL keep the fetched user list available so each row's edit
button can pass that row's `id`, `name`, and `email` to the EditUser form and
open the Edit User Drawer with those values prefilled. The New User Drawer and
its form SHALL use their own creation flow and SHALL NOT depend on the selected
edit user.

#### Scenario: Page retains the fetched users

- **WHEN** the users list has been fetched
- **THEN** the page has each user's `id`, `name`, `email`, `avatar`, and `role`
  available

#### Scenario: Edit passes only the selected row's editable identity

- **WHEN** a visitor activates the edit button on a fetched user row
- **THEN** the EditUser form receives that row's `id`, `name`, and `email`
  values for the update target and prefilled fields

#### Scenario: New User is unaffected

- **WHEN** a visitor activates the `New user` button
- **THEN** the Add new user Drawer still opens for creation independently of the
  edit flow and does not assign or change an edit target
