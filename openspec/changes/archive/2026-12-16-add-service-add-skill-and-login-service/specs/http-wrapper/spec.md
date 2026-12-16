# Spec Delta

## ADDED Requirements

### Requirement: API key header on every request

The wrapper SHALL attach an `x-api-key` header to every request, with the value
read from the public `NEXT_PUBLIC_API_KEY` environment variable.

#### Scenario: API key header is attached

- **WHEN** the wrapper sends a request
- **THEN** the request includes an `x-api-key` header carrying the configured
  API key

### Requirement: User token header on every request

The wrapper SHALL attach a `user-token` header to every request, with the value
taken from the `token` field of the access cookie named by
`NEXT_PUBLIC_ACCESS_COOKIE_NAME`, and SHALL send no `user-token` value when the
cookie is absent or unreadable.

#### Scenario: Token is forwarded

- **WHEN** the access cookie holds a token
- **THEN** the request includes a `user-token` header with that token

#### Scenario: No token is available

- **WHEN** the access cookie is absent
- **THEN** the request is sent without a `user-token` value

### Requirement: API key environment variable

The project SHALL provide the public `NEXT_PUBLIC_API_KEY` environment
variable, set to the test API key in the project-root `.env`, and the wrapper
SHALL read the API key from that variable.

#### Scenario: API key is configured

- **WHEN** the wrapper attaches the `x-api-key` header
- **THEN** it reads `NEXT_PUBLIC_API_KEY` from the environment

## MODIFIED Requirements

### Requirement: Access cookie validation before every request

The wrapper SHALL validate the access cookie named by
`NEXT_PUBLIC_ACCESS_COOKIE_NAME` (configured as `_back-office-access`) before
sending a request that requires access. A request MAY opt out of access
validation, in which case the wrapper SHALL send it without checking the
cookie.

#### Scenario: Unexpired access is allowed

- **WHEN** a request that requires access is made and the cookie's
  `expiration_date` is later than the current time
- **THEN** the request is sent

#### Scenario: Expired access is rejected

- **WHEN** a request that requires access is made and the cookie's
  `expiration_date` has already passed the current time
- **THEN** the request is not sent and an access error is thrown

#### Scenario: Opt-out request skips validation

- **WHEN** a request opts out of access validation and no access cookie is
  present
- **THEN** the request is sent without an access error

### Requirement: Missing or unreadable access cookie

When a request that requires access is made and the access cookie is absent or
cannot be read as the expected object, the wrapper SHALL treat access as
invalid and throw an access error. A request that opts out of access validation
SHALL be allowed to proceed without the cookie.

#### Scenario: Missing cookie is rejected

- **WHEN** a request that requires access is made and no access cookie is
  present
- **THEN** the request is not sent and an access error is thrown

#### Scenario: Opt-out request without a cookie is allowed

- **WHEN** a request opts out of access validation and no access cookie is
  present
- **THEN** the request is sent and no access error is thrown
