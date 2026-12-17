# delete-user-service Specification

## Purpose

Provide an authenticated client contract for deleting one user through a
dynamic URL identifier, with required-input validation and displayable request
failures that TanStack Query can consume without expecting response data.

## Requirements

### Requirement: Delete request targets the selected user

The delete-user service SHALL delete a user by sending
`DELETE /api/users/<id>`, where `<id>` is the selected user's URL-encoded
identifier, and SHALL send no request body.

#### Scenario: Delete uses the selected user's id

- **WHEN** the service is invoked to delete user `7`
- **THEN** it sends a DELETE request to `/api/users/7` with no request body

#### Scenario: Dynamic identifiers are encoded as one path segment

- **WHEN** the service is invoked with the string identifier `team/7`
- **THEN** it sends a DELETE request to `/api/users/team%2F7`

#### Scenario: The identifier is not sent in a body

- **WHEN** the service sends a delete request
- **THEN** no id, name, email, or other field is included in a request body

### Requirement: A valid identifier is required before requesting

The delete-user service SHALL require a user identifier and SHALL throw a
`ServiceError` carrying a `code` and displayable `message` without sending a
request when the identifier is missing, blank, or not a finite number.

#### Scenario: Missing identifier

- **WHEN** the service is invoked without a user identifier
- **THEN** it throws a `ServiceError` with code `REQUIRED_ID` and sends no
  request

#### Scenario: Blank identifier

- **WHEN** the service is invoked with an empty or whitespace-only identifier
- **THEN** it throws a `ServiceError` with code `REQUIRED_ID` and sends no
  request

#### Scenario: Non-finite numeric identifier

- **WHEN** the service is invoked with a non-finite numeric identifier
- **THEN** it throws a `ServiceError` with code `REQUIRED_ID` and sends no
  request

### Requirement: Successful deletion requires no response payload

The delete-user service SHALL resolve with no value after a successful DELETE
response and SHALL NOT require the caller to consume a response body.

#### Scenario: Successful delete resolves without response data

- **WHEN** the DELETE request succeeds with no response payload
- **THEN** the service resolves with no response value for the caller

#### Scenario: A successful response body is discarded

- **WHEN** the DELETE request succeeds with a response body
- **THEN** the service still resolves with no response value for the caller

### Requirement: Deleting requires a valid access session

The delete request SHALL use the shared HTTP wrapper with access validation
enabled and SHALL NOT provide an access-opt-out option.

#### Scenario: Request validates access

- **WHEN** the service sends a delete request
- **THEN** the shared wrapper validates the access cookie before sending it

### Requirement: Request failures surface as service errors

When the underlying delete request fails, the service SHALL throw a
`ServiceError` whose `code` is the request status when available, or a related
error code, and whose `message` is suitable for display to the user.

#### Scenario: Failed request throws a readable error

- **WHEN** the `DELETE /api/users/<id>` request fails
- **THEN** the service throws a `ServiceError` with `code` and `message`
  properties available to TanStack Query as the mutation error

#### Scenario: Existing service errors are preserved

- **WHEN** a request failure is already represented by a `ServiceError`
- **THEN** the service rethrows that error without replacing its code or
  message
