# Proposal

## Why

The Users table already shows a delete button on every row, but it is a UI
placeholder that performs no action. Users need a safe way to confirm deletion
of a specific user, call the API, and get immediate success or failure feedback
without leaving the current page of the list.

## What Changes

- Add the `services/delete-user/` service module with a typed `DeleteUser`
  function that sends `DELETE /api/users/<id>` for the selected user, validates
  the required identifier before requesting, and maps request failures to a
  displayable `ServiceError`.
- Resolve a successful delete without requiring a response payload for the
  consumer.
- Add the missing shadcn Base UI Dialog component and a centered Delete User
  confirmation dialog opened by each row's trash button. The row passes its
  `id` and `name` to the dialog; the paragraph uses that name and confirmation
  uses that id.
- Give the dialog the title `Delete user`, a description
  `Are you sure you want to delete the user <NAME>?`, and two equal-width footer
  buttons: `Cancel` with the `ghost` variant and `Yes, Delete` with a
  `rose-500` background and white text.
- Call `DeleteUser` through a TanStack Query mutation when the visitor confirms.
  On success, close the dialog, dispatch a success toast, and refresh the active
  Users list without changing the current `page` query parameter. On failure,
  dispatch an error toast containing the service error message and leave the
  dialog open.
- Guard the confirmation while a delete is in flight so the same user cannot be
  submitted twice.

## Capabilities

### New Capabilities

- `delete-user-service`: The typed `DeleteUser` client contract for
  `DELETE /api/users/<id>`, including required-identifier validation, no
  response payload contract, authenticated access, and error normalization.
- `delete-user-dialog`: The per-row Delete User confirmation dialog, including
  its copy, row identity, equal-width actions, close/cancel behavior, pending
  guard, TanStack Query mutation, and success/error toasts.

### Modified Capabilities

- `users-list`: Replace the no-op delete button requirement with a delete button
  that opens the confirmation dialog with the clicked row's `id` and `name`;
  add refresh of the active Users page after a successful deletion while the
  current route and `page` value remain unchanged.

## Impact

- New `services/delete-user/index.ts` and `services/delete-user/types.ts` using
  the existing `httpRequest` wrapper and `ServiceError` convention. No
  `formatters.ts` is needed.
- New `components/ui/dialog.tsx` added through the project's shadcn CLI for the
  existing Base UI `base-rhea` setup. No new toast provider or response schema
  is introduced.
- A dedicated Delete User dialog and its TanStack Query mutation hook, wired
  from `app/dashboard/users/page.tsx`; the page holds the selected row target
  for the single shared dialog.
- The existing `["list-users", page]` query is invalidated by its
  `["list-users"]` prefix after success, matching the existing edit and create
  flows. Pagination links, route helpers, the shared HTTP wrapper, auth
  handling, and the New User/Edit User flows remain unchanged.
