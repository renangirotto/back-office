# users-list Specification

## Purpose

Provide a mocked Users list page that shows users in a table with per-row edit
and delete actions and a `New user` button, all without any real data or
behavior yet.

## Requirements

### Requirement: Users list content area padding

The Users page SHALL render its content within the dashboard layout with 16
pixels of padding around the content area.

#### Scenario: Users page shows padded content

- **WHEN** a visitor opens `/dashboard/users`
- **THEN** the page content is displayed inside the dashboard layout with 16
  pixels of padding around the content area

### Requirement: Users table

The Users page SHALL display a table listing users, with one row per user.

#### Scenario: Users table is displayed

- **WHEN** a visitor opens `/dashboard/users`
- **THEN** the page displays a table with one row per user

### Requirement: Users table columns

The table SHALL contain columns in this order: avatar, name, email, role, and
actions.

#### Scenario: Column order

- **WHEN** the users table is displayed
- **THEN** the columns appear in the order avatar, name, email, role, actions

### Requirement: Users table headers

The name, email, and role columns SHALL display header text, and the avatar and
actions columns SHALL display no header text.

#### Scenario: Header text is shown only for name, email, and role

- **WHEN** the users table is displayed
- **THEN** the name, email, and role columns show header text and the avatar and
  actions columns show none

### Requirement: User avatar

Each user row SHALL display a rounded-square avatar image sized 24 pixels by 24
pixels, using that user's own `avatar` URL from the fetched list.

#### Scenario: Avatar rendering

- **WHEN** the users table is displayed
- **THEN** each row shows a 24-by-24-pixel rounded-square avatar using that
  user's `avatar` URL

### Requirement: User text columns

Each user row SHALL display the user's name, email, and role as text.

#### Scenario: Name, email, and role are text

- **WHEN** the users table is displayed
- **THEN** each row shows the user's name, email, and role as text

### Requirement: Admin role color

The role text SHALL be rendered in cyan-400 when its value is `admin`.

#### Scenario: Admin role is cyan-400

- **WHEN** a user's role value is `admin`
- **THEN** the role text is cyan-400

#### Scenario: Non-admin role uses default text color

- **WHEN** a user's role value is not `admin`
- **THEN** the role text uses the default text color

### Requirement: Row action buttons

Each user row SHALL display two icon-only buttons at the end of the row: an edit
button with a pencil icon and a delete button with a trash icon. The delete
button SHALL be rendered in rose-500. Each button SHALL have an accessible name.

#### Scenario: Edit and delete buttons

- **WHEN** the users table is displayed
- **THEN** each row ends with an accessible pencil-icon edit button and an
  accessible trash-icon delete button rendered in rose-500

### Requirement: Edit button opens the Edit User Drawer

Activating any row's accessible pencil-icon edit button SHALL open the single
Edit User Drawer. The edit button SHALL remain in the row's action area with its
pencil icon and accessible name.

#### Scenario: Edit button opens the shared Drawer

- **WHEN** a visitor activates the edit button on a user row
- **THEN** the single Edit User Drawer opens

#### Scenario: Edit buttons remain row actions

- **WHEN** the Users table is displayed
- **THEN** each row still ends with an edit button that has a pencil icon and an
  accessible name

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

### Requirement: New user button

Above the table, aligned horizontally with the end of the content container, the
page SHALL display a `New user` button with a plus icon and no variant.
Activating the button SHALL open the Add new user Drawer on the Users page.

#### Scenario: New user button placement and appearance

- **WHEN** a visitor opens `/dashboard/users`
- **THEN** a `New user` button with a plus icon and no variant is displayed
  above the table, aligned with the end of the content container

#### Scenario: New user button opens the Add new user Drawer

- **WHEN** a visitor activates the `New user` button on `/dashboard/users`
- **THEN** the Add new user Drawer opens

### Requirement: Users list is fetched on page load

The Users page SHALL fetch the user list through the list-users service on page
load and SHALL render the fetched users in the table.

#### Scenario: Page loads and renders fetched users

- **WHEN** a visitor opens `/dashboard/users`
- **THEN** the page fetches the user list for the current page and renders one
  row per fetched user

### Requirement: Current page comes from the URL query parameter

The Users page SHALL read the current page from the `page` URL query parameter
and SHALL default it to `1` when the parameter is missing.

#### Scenario: Page parameter is present

- **WHEN** a visitor opens `/dashboard/users?page=2`
- **THEN** the page uses page `2` as the current page

#### Scenario: Page parameter is missing

- **WHEN** a visitor opens `/dashboard/users` without a `page` parameter
- **THEN** the page uses page `1` as the current page

### Requirement: Pagination control at the bottom of the page

The Users page SHALL display a pagination control after the table, built from
the current `page` and `total_pages` of the fetched result.

#### Scenario: Pagination reflects the current page

- **WHEN** the users list is fetched
- **THEN** the page displays a pagination control after the table showing the
  current page out of `total_pages`

### Requirement: Pagination links navigate via the URL

Each page in the pagination control SHALL be a link that navigates to
`/dashboard/users?page=X`, where `X` is the target page number.

#### Scenario: Selecting a page navigates

- **WHEN** a visitor selects a page number in the pagination control
- **THEN** the browser navigates to `/dashboard/users?page=<selected page>`

### Requirement: Previous and next are bounded by the available pages

The pagination control SHALL disable the previous control when the current page
is `1` and the next control when the current page equals `total_pages`.

#### Scenario: First page disables previous

- **WHEN** the current page is `1`
- **THEN** the previous control is disabled

#### Scenario: Last page disables next

- **WHEN** the current page equals `total_pages`
- **THEN** the next control is disabled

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
