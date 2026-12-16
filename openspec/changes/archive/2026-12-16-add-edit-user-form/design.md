# Design

## Context

See `proposal.md` for motivation and `specs/edit-user-form/spec.md` plus
`specs/users-list/spec.md` for required behavior.

The Users page (`app/dashboard/users/page.tsx`) is already a Client Component.
It renders a static mocked user list and owns a controlled shadcn Drawer for the
existing NewUser form. Each row's edit button is currently rendered without a
handler, while the delete button remains a no-op.

`forms/validators.shared.ts` already exports the per-field validators used by
Signup and NewUser. `nameValidator` and `emailValidator` are the only shared
validators this form needs. The existing TanStack Form modules establish the
`form.config.ts` / `hooks/useForm.ts` / `index.tsx` pattern, including
submit-then-change validation. The shadcn Drawer, Field, Button, and Input
components are already available, and the repository contains no EditUser API
or service action to call in this change.

## Goals / Non-Goals

**Goals:**

- Add a reusable `EditUserForm` that reuses the exact Signup Name and Email
  validation without changing the shared validators or the other forms.
- Open one shared Edit User Drawer from every row edit button, with the selected
  row's name in the title and a form that starts fresh each time.
- Match the NewUser Drawer's layout and footer behavior while changing the
  action label to Update and using Cancel as the other action.

**Non-Goals:**

- Wiring the eventual EditUser API, persistence, success/error feedback, or a
  close-on-success behavior.
- Prefilling the selected user's information into the form fields. Only the
  selected user's name is used now, for the Drawer title.
- Changing the NewUser Drawer, the mocked Users table data, the delete action,
  or shared validation behavior.

## Decisions

### Compose the EditUser schema from the existing shared validators

`forms/EditUser/form.config.ts` imports `nameValidator` and
`emailValidator` from `forms/validators.shared.ts` and composes them into a
two-field `formSchema`. It does not add Password, Confirm Password, or a
password-confirmation refinement. `defaultValuesSchema` contains only empty
`name` and `email` strings.

This keeps validation parity with Signup by construction. Importing Signup's
entire form schema was rejected because it would bring in Password and Confirm
Password, while copying the rules into EditUser would allow the validation to
drift.

### Use a dedicated EditUser module with the established form pattern

Add `forms/EditUser/hooks/useForm.ts` using TanStack Form's `revalidateLogic`
with `mode: "submit"` and `modeAfterSubmission: "change"`. The hook passes the
EditUser schema to `onDynamic`, defines the generic `onError` callback for
`onSubmitInvalid`, and keeps a placeholder `onSubmit` because no EditUser
backend action exists in this change.

`forms/EditUser/index.tsx` exports `EditUserForm({ onCancel })`. The form has no
Card wrapper or heading because the Drawer supplies the title. It follows
NewUser's full-height layout: a `flex min-h-0 flex-1 flex-col` form root, a
scrollable `flex-1` fields region, and a `DrawerFooter` at the end. The footer
contains a horizontal `Field` with:

- Cancel: `type="button"`, `variant="ghost"`, `className="flex-1"`, calling
  `onCancel`.
- Update: `type="submit"`, no `variant`, `className="flex-1"`, letting the
  form's submit handler validate and run.

Both fields use `Field`, `FieldLabel`, `FieldError`, and `Input` with the same
invalid-state wiring as NewUser. Full Name uses the "Full Name" label and the
Signup name validation through the shared validator. Email uses the "Email"
label, `type="email"`, the `m@example.com` placeholder, and the Signup email
validation through the shared validator. The form uses `noValidate`, and both
field IDs match their `form.Field` names so labels and errors remain
associated.

### Keep one controlled edit Drawer in the Users page

The page owns the edit interaction so every row opens the same form instance.
It adds a controlled `editOpen` state, a `selectedUserName` state used only for
the title, and an `editFormSession` counter. A handler called by each edit
button sets the selected name, increments the session counter, and opens the
Drawer. Each edit button gains only that `onClick`; its icon, accessible name,
and placement stay unchanged.

The Drawer is a separate controlled shadcn Drawer rendered by the Users page
alongside the existing NewUser Drawer. It uses `swipeDirection="right"` for the
right-side, right-to-left behavior. Its `DrawerTitle` renders
`Edit User ${selectedUserName}`. The body renders
`<EditUserForm key={editFormSession} onCancel={() => setEditOpen(false)} />`.

The edit Drawer's `onOpenChange` follows the Drawer's open state, so Escape,
backdrop dismissal, and swipe all close it. Cancel only closes the Drawer and
does not submit. Keying the form by the session counter mounts a fresh
`useForm` each time the Drawer opens, clearing both field values and validation
state without exposing form internals to the page. The selected name is kept
while the Drawer closes so the title does not become empty during its exit
animation; it is replaced on the next edit-button click.

Per-row `DrawerTrigger` instances were rejected because the title and form
would need per-row state or a Drawer root wrapping the whole table. A single
controlled Drawer with a programmatic open handler keeps one form element and
one selection path.

### Keep fields empty and submission intentionally inert

The title requires selecting the clicked row's name, but no user object is
passed into the form and no defaults are populated. This deliberately defers
the data flow that will pass the rest of the selected user's information. A
valid Update runs the placeholder submit action; it neither changes the mocked
table nor closes the Drawer. This is recorded in the specs so the current
UI-only behavior is not mistaken for a completed update flow.

## Risks / Trade-offs

- **Fields are not prefilled for an edit flow.** A future integration will need
  to pass the selected user's values and wire submission. → Keep the current
  title-only data flow explicit in the specs and isolate it to the page's
  selection state, so the form module can later accept defaults without
  changing its validation contract.
- **Form state may survive Drawer close if the content stays mounted.** →
  Remount `EditUserForm` with a per-open session key, following the NewUser
  pattern, so fields and validation errors start fresh.
- **The validation rules are shared across forms.** A future change to
  `nameValidator` or `emailValidator` affects Signup, NewUser, and EditUser
  together. → This is intentional for parity; keep only the genuinely shared
  field rules in the shared module.
- **A UI-only Update gives no persistence feedback and leaves the Drawer open.**
  → This is an explicit non-goal of this change; the placeholder submit action
  is the integration point for the future EditUser flow.
- **Two independent Drawers live in the same page.** → Give the edit Drawer its
  own open/open-change state and keep the NewUser Drawer's state untouched.
  Each is modal and opened by a distinct trigger, so the shared form remains
  the only edit form.

## Migration Plan

This is an additive UI change with no data migration or feature flag. Add the
`forms/EditUser/` module, update the Users page to select an edit target and
render the controlled Drawer, and leave the existing NewUser Drawer and users
data untouched. Roll back by removing `forms/EditUser/` and reverting the Users
page edit-button handler and Drawer state; no validation or persistence state
needs to be reverted.

## Verification

The project has no test framework, so verification is through the project's
default checks: `pnpm typecheck`, `pnpm lint`, `pnpm format`, and starting
`pnpm dev` to confirm the Users page compiles without errors. Browser
verification and `pnpm build` remain outside the default loop unless requested.
