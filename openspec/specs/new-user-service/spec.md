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
cookie, whether or not a session already exists. This keeps one registration
request usable for both public signup and the authenticated dashboard.

#### Scenario: Request is sent without a session

- **WHEN** the registration function is invoked and no access cookie is present
- **THEN** the request is sent without an access error

#### Scenario: Request is sent while an administrator is logged in

- **WHEN** dashboard creation invokes registration while a valid access cookie
  is present
- **THEN** the request is sent without validating or consuming that cookie's
  session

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

### Requirement: Access-cookie behavior is an explicit caller choice

Every registration call SHALL explicitly choose whether a successful response
writes the access cookie. The service SHALL NOT infer that choice from the
current route, referrer, existing access cookie, or authentication state.

#### Scenario: Public signup requests a new session

- **WHEN** the public signup flow invokes registration to sign the new member in
- **THEN** it explicitly enables access-cookie writing

#### Scenario: Dashboard creation preserves the administrator's session

- **WHEN** the logged-in dashboard invokes registration to add a user
- **THEN** it explicitly disables access-cookie writing

### Requirement: Session cookie on success

When the caller enables access-cookie writing, a successful response SHALL
write the access cookie named by `NEXT_PUBLIC_ACCESS_COOKIE_NAME` (configured as
`_back-office-access`) containing an object with `expiration_date` 24 hours
from the current time, `token` taken from the response, `name` set to the given
name followed by a single space and the surname, and `role` set to `"member"`.

#### Scenario: Successful registration writes the cookie

- **WHEN** the registration request succeeds with access-cookie writing enabled
- **THEN** the access cookie is written with an expiration 24 hours ahead, the
  response token, the joined given name and surname, and role `"member"`

#### Scenario: Dashboard creation preserves the existing access cookie

- **WHEN** dashboard creation succeeds with access-cookie writing disabled while
  an access cookie is present
- **THEN** the existing access cookie remains unchanged and is neither replaced
  nor removed

#### Scenario: Dashboard creation creates no cookie when none exists

- **WHEN** cookie-neutral registration succeeds without an existing access
  cookie
- **THEN** no access cookie is created

### Requirement: Cookie-neutral creation does not require session artifacts

When access-cookie writing is disabled, the registration service SHALL NOT
require a token in the response, a configured cookie name, or browser access
to cookies in order to resolve a successful creation.

#### Scenario: Successful response omits a token

- **WHEN** cookie-neutral registration receives a successful response without a
  token
- **THEN** the service resolves successfully and writes no access cookie

#### Scenario: Cookie name is unavailable

- **WHEN** cookie-neutral registration succeeds and
  `NEXT_PUBLIC_ACCESS_COOKIE_NAME` is empty or unset
- **THEN** the service resolves successfully and does not report a
  configuration error

#### Scenario: Browser cookie storage is unavailable

- **WHEN** cookie-neutral registration succeeds in an environment without
  browser `document` access
- **THEN** the service resolves successfully and does not attempt cookie storage

### Requirement: Return value

For a successful registration, the registration service SHALL return an object
containing the created member's `name` and `role`, regardless of whether an
access cookie was written. The name SHALL be the given name followed by one
space and the surname, and the role SHALL be `"member"`.

#### Scenario: Registration returns name and role

- **WHEN** the registration request succeeds
- **THEN** the service returns an object with `name` and `role`

#### Scenario: Cookie-neutral creation returns member details

- **WHEN** dashboard creation succeeds with access-cookie writing disabled
- **THEN** the service returns the created member's joined name and member role
  without representing that a login session was created
