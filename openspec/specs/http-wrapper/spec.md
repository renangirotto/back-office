# http-wrapper Specification

## Purpose

Provide a shared, typed HTTP request wrapper that sends requests to a
configured base URL and validates the access cookie named by
`NEXT_PUBLIC_ACCESS_COOKIE_NAME` before every request, rejecting expired
access with a structured error.

## Requirements

### Requirement: Base URL resolution

The wrapper SHALL resolve an endpoint path against a configured base URL before
sending the request.

#### Scenario: Endpoint path is joined to the base URL

- **WHEN** a request is made with the endpoint path `/api/users` and the base
  URL is `https://reqres.in`
- **THEN** the request targets `https://reqres.in/api/users`

### Requirement: Request method, headers, and body

The wrapper SHALL allow each request to specify an HTTP method, headers, and a
body.

#### Scenario: Method, headers, and body are applied

- **WHEN** a request is made with a given method, headers, and body
- **THEN** the underlying request uses that method, those headers, and that body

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

### Requirement: Access cookie shape

The access cookie configured by `NEXT_PUBLIC_ACCESS_COOKIE_NAME` SHALL hold an
object with the fields `expiration_date`, `token`, `name`, and `role`, where
`expiration_date` is a date string of the form produced by
`new Date(Date.now() + 86400 * 1000).toUTCString()`. The wrapper SHALL use
`expiration_date` to determine access validity.

#### Scenario: Expiration date drives validity

- **WHEN** the wrapper checks access for a request
- **THEN** it compares the cookie's `expiration_date` against the current time
  to decide whether access is valid

### Requirement: Expired access error structure

When access has expired, the wrapper SHALL throw an access error carrying an
`error` field with a code and a `message` field with the expiration message, in
a form TanStack Query surfaces as the query error.

#### Scenario: Expired access error is thrown with code and message

- **WHEN** access is expired
- **THEN** an error is thrown with an `error` code and a `message` containing
  the expiration message, available to a TanStack Query query as its error
  state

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

### Requirement: Base URL environment variable

The project SHALL provide the public `NEXT_PUBLIC_API_BASE_URL` environment
variable, set to `https://reqres.in` in the project-root `.env`, and the
wrapper SHALL use it as the base URL.

#### Scenario: Base URL is configured

- **WHEN** the wrapper resolves an endpoint path
- **THEN** it uses `NEXT_PUBLIC_API_BASE_URL` whose value is `https://reqres.in`

### Requirement: Access cookie name environment variable

The project SHALL configure the access cookie name as the public
`NEXT_PUBLIC_ACCESS_COOKIE_NAME` environment variable, set to
`_back-office-access` in the project-root `.env`, and the wrapper SHALL read
the cookie name from that variable.

#### Scenario: Wrapper reads the cookie name from the environment

- **WHEN** the wrapper validates access before a request
- **THEN** it reads `NEXT_PUBLIC_ACCESS_COOKIE_NAME` and looks up the cookie
  with that name

#### Scenario: Cookie name is available to the client

- **WHEN** client-side code reads `NEXT_PUBLIC_ACCESS_COOKIE_NAME`
- **THEN** Next.js exposes the configured `_back-office-access` value to the
  client because the variable uses the `NEXT_PUBLIC_` prefix

### Requirement: Public environment file

The project SHALL keep a project-root `.env` file that is not gitignored and
holds only client-safe `NEXT_PUBLIC_` variables, so Next.js can expose its
values to the browser bundle.

#### Scenario: Public env file can be committed

- **WHEN** git checks the project-root `.env` file
- **THEN** the file is not ignored and can be committed to the repository

#### Scenario: Only client-safe variables are in the public env file

- **WHEN** the project-root `.env` is inspected
- **THEN** every variable in it uses the `NEXT_PUBLIC_` prefix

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
