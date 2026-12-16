# Proposal

## Why

The dashboard shell currently renders the Users page as an empty placeholder, so
the Users destination gives visitors nothing to see or act on. Adding a mocked
users list now turns that destination into a concrete visual surface for future
back-office user-management features, without committing to any real data or
behavior yet.

## What Changes

- Replace the empty `/dashboard/users` page content with a mocked users list
  rendered inside the dashboard layout, with 16px padding around the content
  area.
- Render a shadcn/ui table with four data columns — avatar, name, email, and
  role — plus a trailing actions column with no header text.
- Show a 24×24 rounded-square avatar image per row, using a fixed placeholder
  image URL for now.
- Display name, email, and role as plain text; render the role value `admin` in
  cyan-400.
- Add two accessible icon-only buttons at the end of each row: an edit button
  with a pencil icon and a delete button with a trash icon. Both perform no
  action in this change.
- Add a `New user` button with a plus icon above the table, aligned horizontally
  with the end of the content container, using the ghost (no background) variant.
  It performs no action in this change.
- Add the shadcn `table` and `avatar` components, which are not yet installed.

## Capabilities

### New Capabilities

- `users-list`: The mocked Users list page — a table of users with avatar, name,
  email, and role columns, per-row edit and delete actions, and a `New user`
  button.

### Modified Capabilities

- `dashboard-shell`: The `Empty dashboard child pages` requirement is removed
  and replaced with an `Empty Home child page` requirement, because the Users
  page now renders page-specific content (the mocked users list), which is
  covered by the new `users-list` capability.

## Impact

- `app/dashboard/users/page.tsx` gains page content; the shared dashboard shell
  and layout are unchanged.
- Two new shadcn/ui components are installed (`table`, `avatar`); the existing
  `button` component and lucide icon library are reused.
- No data model, API, routing, authentication, or navigation changes; every
  interactive control is a no-op placeholder in this change.
