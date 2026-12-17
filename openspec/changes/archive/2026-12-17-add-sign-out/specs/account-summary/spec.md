# Spec Delta

## REMOVED Requirements

### Requirement: Sign out button appears only on `/home`

**Reason**: The `/home` button now performs real sign-out through the shared
auth-provider action instead of leaving the route and session unchanged.

**Migration**: Keep the existing `/home` button's location, label, conditional
visibility, and default styling. Wire its activation to the auth-provider
sign-out action, which clears the configured access cookie and session and
redirects to `/login`. No stored data or consumer migration is required.

## ADDED Requirements

### Requirement: `/home` Sign out button uses the shared sign-out action

The `/home` account summary SHALL include a centered button below the role
sentence labeled `Sign out`, rendered with the existing button component's
default styling and no explicit `variant` override. The `/dashboard/home`
account summary SHALL NOT include this button. Activating the content-level
button SHALL invoke the auth provider's shared sign-out action, clearing the
access cookie and session and redirecting to `/login`.

#### Scenario: `/home` shows the default-variant button

- **WHEN** an authenticated visitor views the account summary on `/home`
- **THEN** a centered `Sign out` button appears below the role sentence
- **AND** the button uses the default styling with no variant selected

#### Scenario: Activating the content-level button signs out

- **WHEN** an authenticated visitor activates the `Sign out` button in the
  `/home` account summary
- **THEN** the configured access cookie is removed and the session is cleared
- **AND** the browser displays `/login`

#### Scenario: Dashboard account summary omits the button

- **WHEN** an authenticated admin views the account summary on
  `/dashboard/home`
- **THEN** the account summary contains no `Sign out` button
- **AND** the existing sidebar footer button remains unchanged
