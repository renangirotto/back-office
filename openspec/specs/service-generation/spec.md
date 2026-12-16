# service-generation Specification

## Purpose

Define the `service-add` skill and the service module blueprint it enforces, so
every generated API service shares a consistent, typed structure that TanStack
Query can consume.

## Requirements

### Requirement: Skill collects endpoint information

The `service-add` skill SHALL determine, from the user's request or by asking,
the endpoint path, the HTTP methods to support (GET, POST, PUT, DELETE), any
query parameters, and the service name. When the user does not supply a
service name, the skill SHALL derive it from the endpoint path.

#### Scenario: User supplies the service name

- **WHEN** the user requests a service for `/api/users/` and names it `users`
- **THEN** the skill generates the service under `services/users/`

#### Scenario: Service name is derived from the path

- **WHEN** the user requests a service for `/api/users/` without naming it
- **THEN** the skill derives the name `users` and generates under
  `services/users/`

### Requirement: One function per HTTP method

For each HTTP method the user requests, the skill SHALL generate one exported
async function named with the HTTP verb followed by the service name, for
example `GetUsers`, `PostUsers`, `PutUsers`, and `DeleteUsers`. The generated
module SHALL NOT use a default export.

#### Scenario: Multiple methods produce multiple functions

- **WHEN** the user requests GET and POST for the `users` service
- **THEN** the skill generates `GetUsers` and `PostUsers` functions, each
  exported and non-default

### Requirement: Typed request and response contract

Every generated function SHALL type its parameters and response body. The
service SHALL place those types in a `types.ts` file and import them into
`index.ts`.

#### Scenario: Types live in a per-service file

- **WHEN** a service defines request and response data
- **THEN** the skill generates `services/<name>/types.ts` holding the parameter
  and response types, imported by `index.ts`

### Requirement: Calls go through the shared HTTP wrapper

Every generated function SHALL perform its API call through
`@/services/httpWrapper`.

#### Scenario: Function uses the wrapper

- **WHEN** a generated function is invoked
- **THEN** it sends its request via the shared HTTP wrapper

### Requirement: Required data is validated before the request

A generated function SHALL validate its required inputs — path identifiers,
query parameters, and request-body fields — and SHALL throw the error object
without sending the request when required data is missing.

#### Scenario: Missing path identifier

- **WHEN** a function for `/api/users/:id` is invoked without an `id`
- **THEN** the function throws an error object and does not send the request

### Requirement: Error object shape

When a generated function reports missing data or a request error, it SHALL
throw an error object carrying a `code` (the request status code or a related
code) and a `message` (formatted for display), in a form TanStack Query
surfaces as the query error.

#### Scenario: Request error surfaces to TanStack Query

- **WHEN** the underlying request fails
- **THEN** the function throws an error with a `code` and a `message` readable
  as the TanStack Query error

### Requirement: Optional formatters

When the user requests request or response formatting, the skill SHALL generate
a `formatters.ts` file in the service folder that exports the formatter
functions.

#### Scenario: Formatting is requested

- **WHEN** the user asks for request or response formatting for a service
- **THEN** the skill generates `services/<name>/formatters.ts` exporting the
  formatter functions
