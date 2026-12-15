# Proposal

## Why

The back-office currently exposes only the starter page, so there is no shared
area for future internal features or navigation between them. Establishing the
dashboard route shell now provides a stable place for the Home and Users
features to grow without reorganizing routing or navigation later.

## What Changes

- Add a `/dashboard` route section with a shared sidebar layout and two child
  routes: `/dashboard/home` and `/dashboard/users`.
- Redirect `/dashboard` to `/dashboard/home` so the section always opens on a
  concrete child route.
- Render a shadcn/ui sidebar inside the dashboard layout with two navigation
  items:
  - Home, using a house icon, linking to `/dashboard/home`.
  - Users, using a people icon, linking to `/dashboard/users`.
- Highlight the sidebar item matching the current route.
- Add a full-width `Sign out` button to the sidebar footer; it has no action yet.
- Render only empty placeholder pages for the Home and Users child routes; no
  data, forms, or feature content is added yet.
- Add the shadcn sidebar and its missing supporting components.

## Capabilities

### New Capabilities

- `dashboard-shell`: Provides the dashboard route structure, shared sidebar
  navigation, active-route indication, empty Home and Users pages, and a
  placeholder Sign out footer button.

### Modified Capabilities

None.

## Impact

- New route files under `app/dashboard` and a new dashboard sidebar component
  with a placeholder `Sign out` footer action.
- New shadcn/ui components required by the sidebar; existing shadcn components
  and configuration are reused.
- No changes to the existing root page, APIs, data model, authentication, or
  other routes.
