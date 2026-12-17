# auth-provider Specification

## Purpose

Provide client-side authentication and route access control driven by the
access cookie named by `NEXT_PUBLIC_ACCESS_COOKIE_NAME`, exposing the session to
the whole app and redirecting invalid access.

## Requirements

### Requirement: Cookie name comes from configuration

The system SHALL resolve the access cookie name from
`NEXT_PUBLIC_ACCESS_COOKIE_NAME` and SHALL use that configured name for every
session read and for deleting an expired or signed-out session. It SHALL NOT
fall back to a hard-coded cookie name. When the variable is unset or empty, the
system SHALL treat the session as missing.

#### Scenario: Configured cookie name is used for reads and deletion

- **WHEN** `NEXT_PUBLIC_ACCESS_COOKIE_NAME` is set to a cookie name and that
  cookie contains an expired session
- **THEN** the provider reads that cookie and deletes the cookie with the
  configured name

#### Scenario: Cookie name is not configured

- **WHEN** `NEXT_PUBLIC_ACCESS_COOKIE_NAME` is unset or empty
- **THEN** the provider treats the session as missing without falling back to a
  hard-coded cookie name

### Requirement: Session state is exposed to descendants

The system SHALL expose the parsed session object from the cookie named by
`NEXT_PUBLIC_ACCESS_COOKIE_NAME` — containing `expiration_date`, `token`, `name`,
and `role` — to every component rendered inside the provider.

#### Scenario: Descendant reads the session

- **WHEN** a component rendered inside the provider reads the auth context
- **THEN** it receives the session object parsed from the configured cookie, or
  an empty value when no cookie is present

### Requirement: Session is read on mount and on every route change

The system SHALL read the cookie named by `NEXT_PUBLIC_ACCESS_COOKIE_NAME` when
the provider mounts and each time the current route changes, and SHALL update the
session state from it. When the session state is empty after a full page
refresh, the mount read SHALL repopulate it.

#### Scenario: State is repopulated after a refresh

- **WHEN** the application is loaded with a valid access cookie under the
  configured name
- **THEN** the provider reads the cookie and exposes the parsed session object

#### Scenario: Route change re-reads the cookie

- **WHEN** the user navigates to another route
- **THEN** the provider re-reads the configured cookie and updates the session
  state

### Requirement: Expired session redirects to login and clears the cookie

The system SHALL treat a session whose `expiration_date` is not later than the
current time, or whose `expiration_date` cannot be read as a date, as expired.
On any route, an expired session SHALL delete the cookie named by
`NEXT_PUBLIC_ACCESS_COOKIE_NAME` and redirect the application to `/login`.

#### Scenario: Expired session is rejected

- **WHEN** the route changes and the access cookie's `expiration_date` is older
  than the current time
- **THEN** the configured cookie is deleted and the application redirects to
  `/login`

#### Scenario: Unreadable expiration date is treated as expired

- **WHEN** the access cookie's `expiration_date` cannot be parsed as a date
- **THEN** the application treats the session as expired, deletes the configured
  cookie, and redirects to `/login`

### Requirement: Missing session is allowed only on login and signup

The system SHALL allow a missing access cookie only when the current route is
`/login` or `/signup`. On every other route, when no access cookie with the
configured name is present, the system SHALL redirect the application to
`/login`.

#### Scenario: Anonymous visitor opens login or signup

- **WHEN** a visitor opens `/login` or `/signup` without an access cookie named
  by `NEXT_PUBLIC_ACCESS_COOKIE_NAME`
- **THEN** the application keeps the visitor on that route without a
  missing-cookie redirect

#### Scenario: Anonymous visitor opens any other route

- **WHEN** a visitor opens any route other than `/login` or `/signup` without an
  access cookie named by `NEXT_PUBLIC_ACCESS_COOKIE_NAME`
- **THEN** the application redirects to `/login`

### Requirement: Authenticated sessions are redirected away from login and signup

When a valid access cookie is present and the current route is `/login` or
`/signup`, the system SHALL redirect the visitor to their landing route:
`/dashboard/users` when the session role equals `"admin"`, otherwise `/home`.
The redirect SHALL NOT clear or modify the access cookie.

#### Scenario: Admin with a valid session opens login or signup

- **WHEN** a valid session has `role` equal to `"admin"` and the current route
  is `/login` or `/signup`
- **THEN** the application redirects to `/dashboard/users`

#### Scenario: Member with a valid session opens login or signup

- **WHEN** a valid session has a role other than `"admin"` and the current route
  is `/login` or `/signup`
- **THEN** the application redirects to `/home`

#### Scenario: Session is preserved by the auth-route redirect

- **WHEN** an authenticated visitor is redirected away from `/login` or
  `/signup`
- **THEN** the access cookie and the session it holds are not cleared or
  modified

### Requirement: Admin-only dashboard access

The system SHALL allow access to `/dashboard` and `/dashboard/*` only when the
session's `role` equals `"admin"`. When a valid session has a different role and
the current route is under `/dashboard/`, the system SHALL redirect to `/home`.

#### Scenario: Admin accesses the dashboard

- **WHEN** a valid session has `role` equal to `"admin"` and the current route
  is under `/dashboard/`
- **THEN** the dashboard route is displayed

#### Scenario: Non-admin is redirected away from the dashboard

- **WHEN** a valid session has a `role` other than `"admin"` and the current
  route is under `/dashboard/`
- **THEN** the application redirects to `/home`

### Requirement: No role restriction outside the dashboard

The system SHALL apply no role-based access rule to routes other than
`/dashboard` and `/dashboard/*`, except the redirect away from `/login` and
`/signup` for a visitor with a valid session. Every other non-dashboard route
SHALL display without a role-based redirect.

#### Scenario: Non-admin visits a non-dashboard route

- **WHEN** a valid session has a role other than `"admin"` and the current route
  is not under `/dashboard/`, `/login`, or `/signup`
- **THEN** the route is displayed without a role-based redirect

### Requirement: Home route constant

The system SHALL provide a `home` route destination (`/home`) in the shared
routes constant.

#### Scenario: Home route is available in the routes constant

- **WHEN** code references the shared routes constant
- **THEN** it provides a `home` destination pointing to `/home`

### Requirement: Sign-out action clears session data and redirects to login

The system SHALL expose a callable sign-out action through the auth context
returned by `useAuth()`. Invoking it SHALL delete the access cookie named by
`NEXT_PUBLIC_ACCESS_COOKIE_NAME`, clear the exposed session state to `null`, and
navigate to `/login`. It SHALL NOT delete unrelated cookies.

#### Scenario: Signed-in visitor signs out

- **WHEN** a visitor with a session read from the configured access cookie
  invokes the sign-out action
- **THEN** the access cookie under the configured name is deleted
- **AND** the exposed session state is `null`
- **AND** the browser displays `/login`

#### Scenario: Signing out preserves unrelated cookies

- **WHEN** a visitor with both the configured access cookie and an unrelated
  cookie invokes the sign-out action
- **THEN** the configured access cookie is deleted
- **AND** the unrelated cookie remains unchanged

#### Scenario: Signing out without an access cookie still opens login

- **WHEN** the sign-out action is invoked while the configured access cookie is
  absent
- **THEN** the exposed session state is `null`
- **AND** the browser displays `/login` without an error
