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

### Requirement: Action buttons perform no action

Activating the edit or delete button SHALL perform no action in this change.

#### Scenario: Activating actions changes nothing

- **WHEN** a visitor activates the edit or delete button
- **THEN** the page remains unchanged and no edit or delete behavior occurs

### Requirement: New user button

Above the table, aligned horizontally with the end of the content container, the
page SHALL display a `New user` button with a plus icon and no variant.

#### Scenario: New user button placement and appearance

- **WHEN** a visitor opens `/dashboard/users`
- **THEN** a `New user` button with a plus icon and no variant is displayed
  above the table, aligned with the end of the content container

### Requirement: New user button performs no action

Activating the `New user` button SHALL perform no action in this change.

#### Scenario: Activating New user changes nothing

- **WHEN** a visitor activates the `New user` button
- **THEN** the page remains unchanged and no new-user behavior occurs
