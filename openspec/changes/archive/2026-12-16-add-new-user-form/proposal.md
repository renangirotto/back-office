# Proposal

## Why

The Users page already shows a `New user` button, but activating it does nothing
and the back office has no way to create a user from the dashboard. Adding a
NewUser form with the same fields and validation as Signup, inside a shadcn
Drawer opened by that button, gives the action a concrete entry point and
establishes the create-user form module without committing to persistence. To
keep that validation parity maintainable, both forms should compose the same
shared field validators rather than duplicate them.

## What Changes

- Add `forms/validators.shared.ts` exporting the per-field Zod validation
  shared by Signup and NewUser (Full Name, Email, Password, Confirm Password,
  and the password-confirmation match), and refactor
  `forms/Signup/form.config.ts` to compose that shared validation without
  changing Signup's behavior.
- Add a `forms/NewUser/` TanStack Form + Zod module using the shared field
  validators: Full Name, Email, Password, and Confirm Password fields with
  Signup's validation timing.
- Install the shadcn `drawer` component (not currently installed).
- Open the Drawer from the existing `New user` button on `/dashboard/users`,
  with the title `Add new user`, positioned on the right side of the screen and
  opening from right to left into the screen.
- Render the NewUser form inside the Drawer with a Cancel button using the
  ghost variant and an Add button with no variant. Both buttons sit side by
  side at the end of the Drawer in a footer and share the action row width
  equally, filling the row. Cancel closes the Drawer; Add submits the form.
- Clear the form fields whenever the Drawer closes, so reopening starts with
  empty fields and no stale values or validation errors.
- Change the Users page `New user` button from a no-op to the Drawer trigger.

## Capabilities

### New Capabilities

- `new-user-form`: The NewUser form module and the Add new user Drawer
  experience — Signup-equivalent fields and validation, Cancel and Add
  actions, and clearing fields when the Drawer closes.

### Modified Capabilities

- `tanstack-form`: Add a shared-validators requirement so forms with identical
  field validation compose it from `forms/validators.shared.ts`; Signup is
  refactored onto it without behavior changes, and NewUser consumes the same
  field validators.
- `users-list`: The `New user` button no longer performs no action; activating
  it opens the Add new user Drawer. The obsolete no-action requirement is
  removed.

## Impact

- New form module at `forms/NewUser/` (`index.tsx`, `form.config.ts`,
  `hooks/useForm.ts`).
- New `forms/validators.shared.ts` exporting the name, email, password, and
  confirm-password validators and the password-match refinement.
- `forms/Signup/form.config.ts` now composes the shared validators instead of
  defining them inline; Signup's rendered form, validation rules, and error
  messages are unchanged. `forms/Login/` is untouched because its validation
  rules differ.
- `app/dashboard/users/page.tsx` gains client-side Drawer state and imports
  the Drawer and NewUser form.
- One new shadcn/ui component is installed (`drawer`); existing UI components
  are reused unchanged.
- No backend, API, routing, authentication, or table-data changes. A valid Add
  submit runs the same placeholder submit behavior as Signup: it validates and
  submits without persisting a user, updating the table, or closing the
  Drawer.
