# Spec Delta

## REMOVED Requirements

### Requirement: Add submission has no persistence

**Reason**: The placeholder Add behavior is replaced by real dashboard user
creation through the registration service, with close, feedback, and list
refresh behavior defined by the `new-user-submission`, `new-user-service`, and
`users-list` capabilities.

**Migration**: A valid Add now submits the mapped registration data and
persists the user. On success the Drawer closes, a success toast is shown, and
the current Users page is refreshed. On failure the Drawer remains open and an
error toast carries the error message. No placeholder is retained for callers.
