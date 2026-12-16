# Tasks

## 1. Create the EditUser form module

- [x] 1.1 Create `forms/EditUser/form.config.ts` that composes
  `nameValidator` and `emailValidator` from
  `forms/validators.shared.ts`, with no Password or Confirm Password field, and
  verify its default-value schema starts both fields empty.
- [x] 1.2 Create `forms/EditUser/hooks/useForm.ts` using the shared-schema
  `revalidateLogic` submit-then-change pattern, the generic `onError`
  `onSubmitInvalid` callback, and a placeholder `onSubmit`; verify the hook
  imports the EditUser schema and exposes the expected form behavior.
- [x] 1.3 Create `forms/EditUser/index.tsx` exporting `EditUserForm`, with
  `"use client"`, Full Name and Email fields, invalid-state wiring, and the
  NewUser-style scrollable body plus pinned Cancel/Update footer. Verify the
  component has no Card wrapper and that the fields use the shared validation
  messages.

## 2. Wire the Edit User Drawer into the Users page

- [x] 2.1 Add edit-Drawer state and a single edit-button handler to
  `app/dashboard/users/page.tsx` so every row's edit button selects its name,
  starts a fresh form session, and opens the shared Drawer; verify the delete
  button remains a no-op.
- [x] 2.2 Render the right-side controlled Edit User Drawer with a title of
  `Edit User <selected name>` and a keyed `EditUserForm`. Verify each row's
  edit button opens the same form, Cancel closes without submitting, and the
  Drawer dismissal paths close it.
- [x] 2.3 Verify the existing NewUser Drawer, mocked users table, edit-button
  icons and accessible names, and delete behavior are unchanged.

## 3. Verify the implementation

- [x] 3.1 Run `pnpm typecheck` and `pnpm lint`; verify both pass.
- [x] 3.2 Run `pnpm format`; review the diff and verify only the intended form
  and Users page files changed.
- [x] 3.3 Start `pnpm dev`, confirm `/dashboard/users` boots and compiles
  without errors, then stop the server.
- [x] 3.4 Review the implemented form and Users page against every scenario in
  `specs/edit-user-form/spec.md` and `specs/users-list/spec.md`; verify Update
  validates first and a valid Update still leaves the table unchanged.

## Workflow follow-up

- Archive the change after the implementation and project review are complete.
