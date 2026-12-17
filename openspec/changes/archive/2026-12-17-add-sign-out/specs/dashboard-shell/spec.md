# Spec Delta

## REMOVED Requirements

### Requirement: Sidebar footer sign-out button

**Reason**: The placeholder button now performs real sign-out through the shared
auth-provider action instead of leaving the route and session unchanged.

**Migration**: Keep the existing footer button's label, full-width layout, and
styling. Wire its activation to the auth-provider sign-out action, which clears
the configured access cookie and session and redirects to `/login`. No stored
data or consumer migration is required.

## ADDED Requirements

### Requirement: Sidebar footer button signs out

The dashboard sidebar footer SHALL contain a button labeled `Sign out` that spans
the available footer width. Activating it SHALL invoke the auth provider's shared
sign-out action, clearing the access cookie and session and redirecting to
`/login`.

#### Scenario: Sidebar footer displays the Sign out button

- **WHEN** the dashboard shell is displayed
- **THEN** the sidebar footer contains a button labeled `Sign out` that spans the
  available footer width

#### Scenario: Sidebar footer button signs out

- **WHEN** an authenticated visitor activates the `Sign out` button in the
  dashboard sidebar footer
- **THEN** the configured access cookie is removed and the session is cleared
- **AND** the browser displays `/login`
