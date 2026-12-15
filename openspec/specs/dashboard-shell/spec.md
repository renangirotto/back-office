# dashboard-shell Specification

## Purpose

Provide a shared dashboard workspace with sidebar navigation, a placeholder
Sign out footer button, and empty Home and Users destinations for future
back-office features.

## Requirements

### Requirement: Dashboard child routes

The system SHALL expose `/dashboard/home` and `/dashboard/users` as pages within
the dashboard section.

#### Scenario: Home route is available

- **WHEN** a visitor opens `/dashboard/home`
- **THEN** the system displays the dashboard shell for the Home route

#### Scenario: Users route is available

- **WHEN** a visitor opens `/dashboard/users`
- **THEN** the system displays the dashboard shell for the Users route

### Requirement: Default dashboard destination

The system SHALL navigate visitors from `/dashboard` to `/dashboard/home`.

#### Scenario: Visitor opens the dashboard root

- **WHEN** a visitor opens `/dashboard`
- **THEN** the browser displays `/dashboard/home`

### Requirement: Dashboard sidebar navigation items

The dashboard shell SHALL display a sidebar containing exactly two navigation
items in this order: Home, then Users.

#### Scenario: Sidebar is shared by dashboard child routes

- **WHEN** a visitor opens `/dashboard/home` or `/dashboard/users`
- **THEN** the dashboard shell displays the sidebar with the Home and Users
  items in that order

### Requirement: Sidebar navigation destinations

The Home sidebar item SHALL navigate to `/dashboard/home`, and the Users sidebar
item SHALL navigate to `/dashboard/users`.

#### Scenario: Home item opens the Home route

- **WHEN** a visitor selects the Home item
- **THEN** the browser navigates to `/dashboard/home`

#### Scenario: Users item opens the Users route

- **WHEN** a visitor selects the Users item
- **THEN** the browser navigates to `/dashboard/users`

### Requirement: Sidebar navigation icons

The sidebar SHALL display a house icon for the Home item and a people icon for
the Users item.

#### Scenario: Home item shows a house icon

- **WHEN** the dashboard sidebar is displayed
- **THEN** the Home item shows a house icon

#### Scenario: Users item shows a people icon

- **WHEN** the dashboard sidebar is displayed
- **THEN** the Users item shows a people icon

### Requirement: Active sidebar item

The sidebar SHALL mark the item corresponding to the currently displayed
dashboard child route as active and leave the other item inactive.

#### Scenario: Home item is active on the Home route

- **WHEN** a visitor opens `/dashboard/home`
- **THEN** the Home item is active and the Users item is inactive

#### Scenario: Users item is active on the Users route

- **WHEN** a visitor opens `/dashboard/users`
- **THEN** the Users item is active and the Home item is inactive

### Requirement: Sidebar footer sign-out button

The dashboard sidebar footer SHALL contain a button labeled `Sign out` that spans
the available footer width. Activating it SHALL perform no action in this change.

#### Scenario: Sidebar footer displays the Sign out button

- **WHEN** the dashboard shell is displayed
- **THEN** the sidebar footer contains a button labeled `Sign out` that spans the
  available footer width

#### Scenario: Sign out button has no action yet

- **WHEN** a visitor activates the `Sign out` button
- **THEN** the current route remains displayed and no sign-out behavior occurs

### Requirement: Empty dashboard child pages

The Home and Users pages SHALL render no page-specific content in this change.

#### Scenario: Home page has no page-specific content

- **WHEN** a visitor opens `/dashboard/home`
- **THEN** the page content region contains no page-specific content

#### Scenario: Users page has no page-specific content

- **WHEN** a visitor opens `/dashboard/users`
- **THEN** the page content region contains no page-specific content
