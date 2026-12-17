# new-user-service Specification

## Purpose

Define the registration service that creates a user against `POST /api/register`,
records the resulting session in the access cookie, and returns the created
session.

## Requirements

### Requirement: Registration endpoint and method

The registration service SHALL call the `POST /api/register` endpoint with a JSON
body of the form
`{ "first_name": string, "last_name": string, "email": string, "password": string }`.

#### Scenario: Registration request is sent

- **WHEN** the registration function is invoked with a first name, last name,
  email, and password
- **THEN** it sends a POST request to `/api/register` with that body

### Requirement: Registration does not require an existing session

The registration service SHALL send its request without validating the access
cookie, because no session exists before registration.

#### Scenario: Request is sent without a session

- **WHEN** the registration function is invoked and no access cookie is present
- **THEN** the request is sent without an access error

### Requirement: Required fields

The registration service SHALL validate the first name, last name, email, and
password and SHALL throw an error without sending the request when any of them
is missing or empty.

#### Scenario: Missing first name

- **WHEN** the registration function is invoked without a first name
- **THEN** it throws an error and does not send the request

#### Scenario: Missing last name

- **WHEN** the registration function is invoked without a last name
- **THEN** it throws an error and does not send the request

#### Scenario: Missing email

- **WHEN** the registration function is invoked without an email
- **THEN** it throws an error and does not send the request

#### Scenario: Missing password

- **WHEN** the registration function is invoked without a password
- **THEN** it throws an error and does not send the request

### Requirement: Typed request and response

The registration service SHALL type the request body and the response body,
including the `id`, `token`, `support`, and `_meta` fields, in its `types.ts`.

#### Scenario: Response is typed

- **WHEN** the registration service receives a response
- **THEN** the response is typed with the id, token, support, and meta fields
  described in the response example

### Requirement: Session cookie on success

On a successful response, the registration service SHALL write the access cookie
named by `NEXT_PUBLIC_ACCESS_COOKIE_NAME` (configured as `_back-office-access`)
containing an object with `expiration_date` 24 hours from the current time,
`token` taken from the response `token`, `name` set to the first name followed by
a single space and then the last name, and `role` set to `"member"`.

#### Scenario: Successful registration writes the cookie

- **WHEN** the registration request succeeds
- **THEN** the access cookie is written with an expiration 24 hours ahead, the
  response token, the joined first and last name, and role `"member"`

### Requirement: Return value

The registration service SHALL return an object containing the `name` and `role`
of the created session.

#### Scenario: Registration returns name and role

- **WHEN** the registration request succeeds
- **THEN** the service returns an object with `name` and `role`
