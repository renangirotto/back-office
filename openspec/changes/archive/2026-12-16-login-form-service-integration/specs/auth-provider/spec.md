# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: No role restriction outside the dashboard

The system SHALL apply no role-based access rule to routes other than
`/dashboard` and `/dashboard/*`, except the redirect away from `/login` and
`/signup` for a visitor with a valid session. Every other non-dashboard route
SHALL display without a role-based redirect.

#### Scenario: Non-admin visits a non-dashboard route

- **WHEN** a valid session has a role other than `"admin"` and the current route
  is not under `/dashboard/`, `/login`, or `/signup`
- **THEN** the route is displayed without a role-based redirect
