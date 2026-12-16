# Spec Delta

## REMOVED Requirements

### Requirement: Empty dashboard child pages

**Reason**: The Users page no longer renders empty content; its content is now
specified by the new `users-list` capability.

**Migration**: The Users page content moves to the `users-list` capability; the
remaining Home-page emptiness is re-added below.

## ADDED Requirements

### Requirement: Empty Home child page

The Home page SHALL render no page-specific content in this change.

#### Scenario: Home page has no page-specific content

- **WHEN** a visitor opens `/dashboard/home`
- **THEN** the page content region contains no page-specific content
