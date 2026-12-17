# Spec Delta

## REMOVED Requirements

### Requirement: Empty Home child page

**Reason**: `/dashboard/home` now displays the centered account summary defined
by the new `account-summary` capability.

**Migration**: No consumer action is required. Expectations for the Home page
content move to `account-summary`; the dashboard sidebar, its placeholder
`Sign out` footer button, navigation, icons, active state, and the Users page
remain governed by `dashboard-shell`.
