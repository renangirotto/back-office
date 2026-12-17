# Spec Delta

## MODIFIED Requirements

### Requirement: Fetched users are available to the drawers

The Users page SHALL keep the fetched user list available so each row's edit
button can pass that row's `id`, `name`, and `email` to the EditUser form and
open the Edit User Drawer with those values prefilled. The New User Drawer and
its form SHALL remain unchanged.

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
- **THEN** the New User Drawer and NewUser form still open and behave as before

## ADDED Requirements

### Requirement: Successful update refreshes the current users page

After an EditUser update succeeds, the Users page SHALL refetch the users list
for the current route's `page` query parameter and display the refreshed rows.
It SHALL preserve the route's current page rather than navigating to another
page or dropping the `page` parameter.

#### Scenario: Current page is refetched after success

- **WHEN** an EditUser update succeeds while the route is
  `/dashboard/users?page=2`
- **THEN** the Users list is fetched again for page `2` and the route remains
  `/dashboard/users?page=2`

#### Scenario: Refreshed row values replace the edited row's displayed values

- **WHEN** an EditUser update succeeds and the refreshed list returns the
  updated name and email for that row
- **THEN** the row on the current Users page displays the returned name and
  email

#### Scenario: Default page is preserved when no page parameter exists

- **WHEN** an EditUser update succeeds while the route is `/dashboard/users`
  without a `page` parameter
- **THEN** the Users list is fetched again for its default page `1` and the
  route remains `/dashboard/users`
