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
pixels, using the placeholder image
`https://reqres.in/img/faces/8-image.jpg`.

#### Scenario: Avatar rendering

- **WHEN** the users table is displayed
- **THEN** each row shows a 24-by-24-pixel rounded-square avatar using the
  placeholder image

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

### Requirement: Delete button performs no action

Activating a row's delete button SHALL perform no action.

#### Scenario: Delete leaves the page unchanged

- **WHEN** a visitor activates a row's delete button
- **THEN** the page remains unchanged and no delete behavior occurs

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
