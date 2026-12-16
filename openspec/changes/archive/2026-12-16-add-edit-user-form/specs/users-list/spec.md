# Spec Delta

## REMOVED Requirements

### Requirement: Action buttons perform no action

**Reason**: The edit button now opens the shared Edit User Drawer instead of being a no-op; only the delete button remains without an action.

**Migration**: Use the `Edit button opens the Edit User Drawer` requirement for the edit action and the `Delete button performs no action` requirement for the delete action. No data migration is needed.

## ADDED Requirements

### Requirement: Edit button opens the Edit User Drawer

Activating any row's accessible pencil-icon edit button SHALL open the single Edit User Drawer. The edit button SHALL remain in the row's action area with its pencil icon and accessible name.

#### Scenario: Edit button opens the shared Drawer

- **WHEN** a visitor activates the edit button on a user row
- **THEN** the single Edit User Drawer opens

#### Scenario: Edit buttons remain row actions

- **WHEN** the Users table is displayed
- **THEN** each row still ends with an edit button that has a pencil icon and an accessible name

### Requirement: Delete button performs no action

Activating a row's delete button SHALL perform no action.

#### Scenario: Delete leaves the page unchanged

- **WHEN** a visitor activates a row's delete button
- **THEN** the page remains unchanged and no delete behavior occurs
