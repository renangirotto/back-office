# list-users-service Specification

## Purpose

Define the service that lists users from `GET /api/users` with pagination and
returns a normalized page of users for the dashboard.

## Requirements
### Requirement: List users endpoint and method

The service SHALL list users by calling the `GET /api/users` endpoint.

#### Scenario: List request is sent

- **WHEN** the list function is invoked
- **THEN** it sends a GET request to `/api/users`

### Requirement: Page query parameter with a default

The service SHALL send a `page` query parameter with the request. When no page
is provided, the service SHALL default it to `1`.

#### Scenario: No page is provided

- **WHEN** the list function is invoked without a page
- **THEN** the request is sent with `page=1`

#### Scenario: A page is provided

- **WHEN** the list function is invoked with page `2`
- **THEN** the request is sent with `page=2`

### Requirement: Returned page shape

The service SHALL return an object containing only the keys `users`, `page`, and
`total_pages`.

#### Scenario: Response is normalized

- **WHEN** the list request succeeds
- **THEN** the returned object has the keys `users`, `page`, and `total_pages`
  and no other top-level keys

### Requirement: User name is merged from first and last name

Each item in `users` SHALL expose a `name` built by joining `first_name` and
`last_name` with a single space.

#### Scenario: First and last name are joined

- **WHEN** the response contains a user with `first_name` `Michael` and
  `last_name` `Lawson`
- **THEN** the user's `name` is `Michael Lawson`

### Requirement: User role is derived from email

Each item in `users` SHALL expose a `role` of `admin` when its email is
`eve.holt@reqres.in` and `member` otherwise.

#### Scenario: Admin email

- **WHEN** the response contains a user whose email is `eve.holt@reqres.in`
- **THEN** the user's `role` is `admin`

#### Scenario: Any other email

- **WHEN** the response contains a user whose email is not
  `eve.holt@reqres.in`
- **THEN** the user's `role` is `member`

### Requirement: Remaining user fields are preserved

Each item in `users` SHALL keep the `id`, `email`, and `avatar` values returned
by the API unchanged, and SHALL NOT include the raw `first_name` and `last_name`
keys.

#### Scenario: Fields are preserved and split fields are removed

- **WHEN** the response contains a user with `id`, `email`, `first_name`,
  `last_name`, and `avatar`
- **THEN** the user exposes `id`, `email`, and `avatar` with their original
  values and exposes neither `first_name` nor `last_name`

### Requirement: Request failures surface as service errors

When the underlying request fails, the service SHALL throw an error carrying a
`code` (the response status or a related code) and a displayable `message`, in a
form TanStack Query surfaces as the query error.

#### Scenario: Failed request throws a readable error

- **WHEN** the `GET /api/users` request fails
- **THEN** the service throws an error with a `code` and a `message` available
  to TanStack Query as the query error

### Requirement: Listing requires a valid access session

The list request SHALL require a valid access session and SHALL NOT opt out of
access validation.

#### Scenario: Request requires access

- **WHEN** the list function is invoked
- **THEN** the request is sent through the shared wrapper with access validation
  enabled
