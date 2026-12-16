# Spec Delta

## MODIFIED Requirements

### Requirement: New user button

Above the table, aligned horizontally with the end of the content container, the
page SHALL display a `New user` button with a plus icon and no variant.
Activating the button SHALL open the Add new user Drawer on the Users page.

#### Scenario: New user button placement and appearance

- **WHEN** a visitor opens `/dashboard/users`
- **THEN** a `New user` button with a plus icon and no variant is displayed
  above the table, aligned with the end of the content container

#### Scenario: New user button opens the Add new user Drawer

- **WHEN** a visitor activates the `New user` button on `/dashboard/users`
- **THEN** the Add new user Drawer opens

## REMOVED Requirements

### Requirement: New user button performs no action

**Reason**: The `New user` button now opens the Add new user Drawer instead of
being a placeholder.

**Migration**: No migration is needed; the new behavior is specified by the
modified `New user button` requirement and the `new-user-form` capability.
