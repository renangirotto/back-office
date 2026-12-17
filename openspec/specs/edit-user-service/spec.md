# edit-user-service Specification

## Purpose

Provide an authenticated client contract for updating an existing user with a
required identifier in the URL and a required name and email body, surfacing
request failures in a form TanStack Query can consume.

## Requirements

### Requirement: Update user endpoint and method

The edit-user service SHALL update a user by sending `PUT /api/users/<id>`,
where `<id>` is the required dynamic user identifier, and SHALL send only
`name` and `email` in the JSON request body.

#### Scenario: Update request uses the selected user's id

- **WHEN** the service is invoked to update user `7`
- **THEN** it sends a PUT request to `/api/users/7`

#### Scenario: Request body contains only editable fields

- **WHEN** the service is invoked with the name `Janet Weaver` and email
  `janet.weaver@reqres.in`
- **THEN** the JSON request body is
  `{ "name": "Janet Weaver", "email": "janet.weaver@reqres.in" }` and contains
  no `id` field

### Requirement: Identifier is required before requesting

The service SHALL require a user identifier and SHALL throw an error carrying a
`code` and displayable `message` without sending a request when it is missing.

#### Scenario: Missing identifier

- **WHEN** the service is invoked without a user identifier
- **THEN** it throws a `ServiceError` and sends no request

#### Scenario: Blank identifier

- **WHEN** the service is invoked with an empty or whitespace-only identifier
- **THEN** it throws a `ServiceError` and sends no request

### Requirement: Name and email are required before requesting

The service SHALL require `name` and `email` strings using the New User
service's required-value rule: each value's trimmed form SHALL be non-empty.
The service SHALL throw a `ServiceError` without sending a request when either
value is missing or blank.

#### Scenario: Missing name

- **WHEN** the service is invoked without a name
- **THEN** it throws a `ServiceError` with a missing-name message and sends no
  request

#### Scenario: Whitespace-only name

- **WHEN** the service is invoked with a name containing only whitespace
- **THEN** it throws a `ServiceError` with a missing-name message and sends no
  request

#### Scenario: Missing email

- **WHEN** the service is invoked without an email
- **THEN** it throws a `ServiceError` with a missing-email message and sends no
  request

#### Scenario: Whitespace-only email

- **WHEN** the service is invoked with an email containing only whitespace
- **THEN** it throws a `ServiceError` with a missing-email message and sends no
  request

### Requirement: Successful update does not require a response payload

After a successful PUT response, the service SHALL resolve without requiring
the caller to consume a response body.

#### Scenario: Successful update resolves

- **WHEN** the PUT request succeeds
- **THEN** the service resolves and makes no response field available to the
  caller

### Requirement: Updating requires a valid access session

The update request SHALL use the shared HTTP wrapper with access validation
enabled and SHALL NOT provide an access-opt-out option.

#### Scenario: Request validates access

- **WHEN** the service sends an update request
- **THEN** the shared wrapper validates the access cookie before sending it

### Requirement: Request failures surface as service errors

When the underlying request fails, the service SHALL throw a `ServiceError`
whose `code` is the request status when available, or a related error code, and
whose `message` is suitable for display to the user.

#### Scenario: Failed request throws a readable error

- **WHEN** the `PUT /api/users/<id>` request fails
- **THEN** the service throws an error with `code` and `message` properties
  available to TanStack Query as the mutation error
