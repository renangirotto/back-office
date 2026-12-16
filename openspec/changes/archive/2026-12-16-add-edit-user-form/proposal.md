# Proposal

## Why

The Users table already renders an edit button for every row, but those buttons
are no-ops. Adding an EditUser form inside a shadcn Drawer, opened by those edit
buttons and styled like the existing NewUser Drawer, gives the table's edit
action a concrete UI entry point without committing to user data flow or
persistence.

## What Changes

- Add a `forms/EditUser/` TanStack Form + Zod module with Full Name and Email
  fields. Reuse `nameValidator` and `emailValidator` from
  `forms/validators.shared.ts` so the rules and messages match Signup, and do
  not add Password or Confirm Password fields.
- Use the project's submit-then-change validation timing, generic invalid-submit
  callback, and placeholder submit action pattern.
- Add one controlled Edit User Drawer on `/dashboard/users` used by every row's
  edit button. Opening from any edit button shows the shared EditUser form and
  a title of `Edit User <FULL_NAME>`, with `<FULL_NAME>` taken from the clicked
  row. The Drawer is right-side and otherwise matches the NewUser Drawer.
- Render Cancel (ghost variant) and Update (default variant) buttons side by
  side in a pinned footer, both sharing the action-row width equally. Cancel
  closes the Drawer without submitting; Update submits and validates.
- Keep this UI-only: fields start empty, no selected-user data is prefilled into
  the form, no EditUser API or persistence is wired, the mocked users table is
  unchanged, and the delete action remains a no-op. The shared form is reset
  for each open.
- Change the row edit button from no action to opening the Edit User Drawer,
  while retaining the no-op requirement for delete.

## Capabilities

### New Capabilities

- `edit-user-form`: The EditUser form module and Edit User Drawer experience —
  Signup-equivalent Name and Email validation, Cancel and Update actions,
  dynamic user-name title, reset behavior, and placeholder submission.

### Modified Capabilities

- `users-list`: The row edit button now opens the shared Edit User Drawer
  instead of performing no action. The delete button remains a no-op, and the
  old combined no-action requirement is removed.

## Impact

- New form module at `forms/EditUser/` (`index.tsx`, `form.config.ts`,
  `hooks/useForm.ts`).
- `app/dashboard/users/page.tsx` gains edit selection state, Drawer state, and
  edit-button handlers. The mocked users, table columns, delete button, and
  NewUser Drawer remain unchanged.
- `forms/validators.shared.ts` and `forms/Signup/` are reused as-is; no
  validation rules are duplicated or changed. The shadcn Drawer component is
  already installed.
- No backend, API, dependency, routing, or authentication changes. A valid
  Update submission validates and runs the placeholder submit action without
  changing the table or closing the Drawer.
