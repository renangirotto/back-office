# login-service Specification

## Purpose

Define the login service that authenticates a user against `POST /api/login`,
records the resulting session in the access cookie, and returns the signed-in
user's name and role.

## Requirements

### Requirement: Login endpoint and method

The login service SHALL call the `POST /api/login` endpoint with a JSON body of
the form `{ "email": string, "password": string }`.

#### Scenario: Login request is sent

- **WHEN** the login function is invoked with an email and password
- **THEN** it sends a POST request to `/api/login` with that body

### Requirement: Required credentials

The login service SHALL validate the email and password and SHALL throw the
error object without sending the request when either value is missing or empty.

#### Scenario: Missing email

- **WHEN** the login function is invoked without an email
- **THEN** it throws an error object and does not send the request

#### Scenario: Missing password

- **WHEN** the login function is invoked without a password
- **THEN** it throws an error object and does not send the request

### Requirement: Typed request and response

The login service SHALL type the request body and the response body, including
the `token`, `support`, and `_meta` fields, in its `types.ts`.

#### Scenario: Response is typed

- **WHEN** the login service receives a response
- **THEN** the response is typed with the token, support, and meta fields
  described in the response example

### Requirement: Session cookie on success

On a successful response, the login service SHALL write the access cookie named
by `NEXT_PUBLIC_ACCESS_COOKIE_NAME` (configured as `_back-office-access`)
containing an object with `expiration_date` 24 hours from the current time,
`token` taken from the response `token`, `name` set to an empty string, and
`role` derived from the email.

#### Scenario: Successful login writes the cookie

- **WHEN** the login request succeeds
- **THEN** the access cookie is written with an expiration 24 hours ahead, the
  response token, an empty name, and the derived role

### Requirement: Role derivation from email

The login service SHALL set the session role to `"admin"` when the email is
`lindsay.ferguson@reqres.in` and to `"member"` otherwise.

#### Scenario: Admin email

- **WHEN** the login email is `lindsay.ferguson@reqres.in`
- **THEN** the role is `"admin"`

#### Scenario: Non-admin email

- **WHEN** the login email is any value other than `lindsay.ferguson@reqres.in`
- **THEN** the role is `"member"`

### Requirement: Return value

The login service SHALL return an object containing the `name` and `role` of
the signed-in session.

#### Scenario: Login returns name and role

- **WHEN** the login request succeeds
- **THEN** the service returns an object with `name` and `role`
