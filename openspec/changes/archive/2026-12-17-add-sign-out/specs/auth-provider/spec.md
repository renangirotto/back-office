# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
