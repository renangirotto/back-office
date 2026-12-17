# Spec Delta

## ADDED Requirements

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

The Users page SHALL keep the fetched user list available so a selected user can
be passed to the Edit User drawer later. The New user and Edit user drawers and
their forms SHALL remain unchanged in this change.

#### Scenario: Page retains the fetched users

- **WHEN** the users list has been fetched
- **THEN** the page has the fetched users, including each user's `id`, `name`,
  `email`, `avatar`, and `role`, available to pass to the Edit User drawer

## MODIFIED Requirements

### Requirement: User avatar

Each user row SHALL display a rounded-square avatar image sized 24 pixels by 24
pixels, using that user's own `avatar` URL from the fetched list.

#### Scenario: Avatar rendering

- **WHEN** the users table is displayed
- **THEN** each row shows a 24-by-24-pixel rounded-square avatar using that
  user's `avatar` URL
