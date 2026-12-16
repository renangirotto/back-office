# Spec Delta

## MODIFIED Requirements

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
