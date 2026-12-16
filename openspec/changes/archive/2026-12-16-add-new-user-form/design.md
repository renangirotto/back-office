# Design

## Context

See [proposal.md](./proposal.md) for the motivation and
[specs/new-user-form/spec.md](./specs/new-user-form/spec.md) and
[specs/users-list/spec.md](./specs/users-list/spec.md) for required behavior,
plus [specs/tanstack-form/spec.md](./specs/tanstack-form/spec.md) for the
shared-validator contract.

The app is Next.js 16.4.6 (App Router, no `src` directory) using shadcn/ui with
the Base UI primitive library, the `base-rhea` style, and Lucide icons.
`app/dashboard/users/page.tsx` is currently a Server Component that renders
static mock users, a no-op `New user` button, and per-row edit/delete buttons.
`forms/Signup/` is the reference TanStack Form + Zod module (`form.config.ts`,
`hooks/useForm.ts`, `index.tsx`), and currently defines all four field
validations inline in `form.config.ts`. `forms/Login/` uses different password
validation and is not involved. Shadcn's `drawer` component is not installed;
the registry's `base-rhea` Drawer wraps `@base-ui/react/drawer` and provides
`Drawer`, `DrawerTrigger`, `DrawerContent`, `DrawerHeader`, `DrawerTitle`, and
related parts. No automated test framework is configured.

## Goals / Non-Goals

**Goals:**

- Create `forms/validators.shared.ts` as the single source for the field
  validators shared by Signup and NewUser, exporting validation by field.
- Add a `forms/NewUser/` module following the existing TanStack Form pattern,
  composing the shared field validators with Signup's validation timing.
- Open the NewUser form inside a shadcn Drawer titled `Add new user` from the
  existing `New user` button on `/dashboard/users`.
- Keep the form's Cancel/Add actions inside the form, clear the form on any
  Drawer close, and keep the mocked Users table unchanged.

**Non-Goals:**

- Persisting a new user, changing the mocked table, or wiring a backend/API.
- Adding a role field, changing Signup's rendered form or validation behavior,
  or changing the Login form's validators.
- Sharing default-value schemas; each form config keeps its own empty defaults.
- Row edit/delete behavior, authentication, routing, or notification/toast
  feedback.
- Adding a test framework or custom design tokens.

## Decisions

### Shared field validators

Create `forms/validators.shared.ts` (imported as
`@/forms/validators.shared`) as the single source for validation shared by
Signup and NewUser. Move Signup's inline field rules into separately exported
Zod validators:

- `nameValidator`: Full Name trim/required plus the at-least-two-parts-of-at-least-two-characters refinement, with the existing messages.
- `emailValidator`: required plus valid-email pipe, with the existing messages.
- `passwordValidator`: required plus minimum-eight-characters refinement, with the existing messages.
- `confirmPasswordValidator`: required non-empty value, with the existing message.
- `passwordsMatchRefinement`: the object-level `.superRefine` callback comparing the non-empty confirmation with the password, reporting on path `["confirmPassword"]` with `Passwords do not match.`; its context is typed from Zod's refinement callback.

Both `forms/Signup/form.config.ts` and `forms/NewUser/form.config.ts` import
these exports from `forms/validators.shared.ts` and compose their per-form schema:

```ts
export const formSchema = z
  .object({
    name: nameValidator,
    email: emailValidator,
    password: passwordValidator,
    confirmPassword: confirmPasswordValidator,
  })
  .superRefine(passwordsMatchRefinement)
```

Each config keeps its own `defaultValuesSchema` with empty string defaults, as
required by the per-form config contract. Zod validator schemas are immutable,
so composing the same field validator instances into both form schemas is safe.
The refactor does not touch `forms/Signup/index.tsx` or
`forms/Signup/hooks/useForm.ts`, and Signup's validation rules, messages, issue
paths, and timing remain identical. `forms/Login/` is left untouched because its
password validation differs. Exporting field validators separately, as
requested, avoids a monolithic shared form schema that would hide the field
contract.

**Alternatives considered:** importing Signup's config into NewUser makes
Signup the owner of NewUser validation and couples the modules; copying the
rules into both configs is what this change replaces because it drifts. The
shared field-validator module avoids both while leaving defaults and form
composition in each module.

### NewUser form module consumes the shared validators

Create `forms/NewUser/form.config.ts`, `forms/NewUser/hooks/useForm.ts`, and
`forms/NewUser/index.tsx`. The config composes the shared validators as shown
above and exports its own empty `defaultValuesSchema`. The hook reuses TanStack
Form's `revalidateLogic({ mode: "submit", modeAfterSubmission: "change" })`,
the generic `onError` callback passed to `onSubmitInvalid`, and a placeholder
`onSubmit` matching Signup. A valid Add therefore runs the submit action
without persisting data, changing the table, or closing the Drawer.

The component exports `NewUserForm({ onCancel }: { onCancel: () => void })`.
It calls `useForm()` internally and renders one `form.Field` per field using
`FieldGroup`/`Field`/`FieldLabel`/`FieldError` with the same labels, input
types, placeholders, and descriptions as Signup: Full Name, Email, Password
(8-character hint), and Confirm Password. It has no Signup `Card` wrapper,
header copy, or sign-in link; the Drawer supplies the heading. The `<form>`
uses `noValidate`, `onSubmit` prevents default and calls `form.handleSubmit()`,
and the action row contains:

- `Cancel`: `type="button"`, `variant="ghost"`, calling the `onCancel` prop
  without submitting the form, with `className="flex-1"`.
- `Add`: `type="submit"`, no `variant` prop, so the Button's default variant
  applies and the form's submit handler runs, with `className="flex-1"`.

The horizontal action `Field` sits inside a `DrawerFooter` at the bottom end of
the Drawer rather than directly after the fields. Both buttons receive
`flex-1`, so they stretch side by side to divide the available action-row width
equally and together fill the row; the previous `justify-end` alignment is
removed. The form root is a `flex min-h-0 flex-1 flex-col` column: a
`min-h-0 flex-1 overflow-y-auto p-4` region wraps the field `FieldGroup`, and
the `DrawerFooter` is the last child so it stays pinned at the bottom end of
the Drawer while the fields scroll above it.

### Controlled Drawer owned by the Users page

`app/dashboard/users/page.tsx` becomes a Client Component (`"use client"`)
because it holds the Drawer open state and a form-session counter. The mock
data, table markup, padding, and row action buttons stay unchanged. The existing
`New user` Button is rendered through Base UI's `render` composition:
`<DrawerTrigger render={<Button type="button" />}>` with the `Plus` icon and
`New user` text as trigger children, keeping the existing placement/alignment.
The Drawer uses `swipeDirection="right"`, which positions it on the right side
of the screen and makes it open from right to left into the screen (the
shadcn/Base UI right-side drawer direction).

The Drawer is controlled with `open` and `onOpenChange`. Inside
`DrawerContent`, a `DrawerHeader` contains `DrawerTitle` with the text
`Add new user`. The `NewUserForm` is rendered directly after the header and
fills the remaining height inside the Drawer's inner `overflow-hidden`
container; the fields scroll in their own region while the `DrawerFooter` stays
pinned at the end. Because DrawerContent is not guaranteed to stay mounted
forever across animations, the page increments a `formSession` counter whenever
the Drawer transitions to open and uses it as the form's `key`. Each open thus
mounts a fresh `useForm()` with `defaultValuesSchema.parse({})`, so all fields
and validation state are cleared. Cancel closes the Drawer through
`onCancel={() => setOpen(false)}`; Escape, backdrop dismissal, and swipe all
flow through the same controlled close and also leave a fresh form for the next
open. The alternative of lifting `useForm` to the page and calling `form.reset()`
was rejected because it breaks the form module's internal-hook pattern and
exposes form internals to the page.

Successful Add submission does not close the Drawer and does not update the
Users table; no persistence was requested. The Drawer has no extra close
button beyond the requested Cancel button and shadcn Drawer's built-in
dismissal mechanisms.

### Install the shadcn Drawer

Install the official shadcn registry item with the project's package runner:
`pnpm dlx shadcn@latest add drawer`. The registry source targets the configured
Base UI base and `base-rhea` style; its dependencies (`@base-ui/react`, `cn`)
are already in the project. Use the CLI output as-is, do not use
`--overwrite`, and review generated imports and the diff to ensure no existing
component (especially `button`) is modified. Sheet is not used; the request
specifies the Drawer component.

### Verification

Run `pnpm typecheck`, `pnpm lint`, and `pnpm format`, then start `pnpm dev` and
confirm `/dashboard/users` boots and compiles without errors before stopping it.
There is no test framework; browser verification and `pnpm build` are skipped
unless requested. No new dependency other than the generated shadcn drawer
component is expected.

## Risks / Trade-offs

- **Shared validator changes affect both forms:** editing
  `forms/validators.shared.ts` changes Signup and NewUser at once. → Keep only
  genuinely identical per-field rules in the shared module; both capabilities'
  specs document the behavior, and form composition/defaults stay per form.
- **Signup config refactor regression:** moving inline rules could change an
  error message, path, or refinement order. → Move each rule verbatim, keep
  `forms/Signup/index.tsx` and `useForm.ts` untouched, and verify against the
  existing `signup` spec with typecheck/source diff.
- **Form state surviving close:** clearing depends on the form being freshly
  mounted. → The page keys the form by an open-session counter in addition to
  the Drawer unmounting on close.
- **Tall form inside the right-side Drawer:** the Drawer's content container
  hides overflow. → Make the form a full-height flex column with the fields in
  a `flex-1` scroll container and the actions in a `DrawerFooter` pinned at the
  end, so fields scroll while actions remain reachable.
- **shadcn CLI updating existing components:** adding a component can rewrite
  shared imports. → Review the generated diff, never overwrite existing
  components, and confirm existing button/card/field behavior is unchanged.
- **Add button submits unintentionally on Enter/type mismatch:** a missing
  explicit `type` would submit the form. → Cancel is explicitly `type="button"`
  and Add is `type="submit"` inside the form.
- **No persistence:** the feature is a UI-only form until a later change wires a
  backend. → This is recorded as an explicit requirement/non-goal so the
  placeholder behavior is not mistaken for a completed create-user flow.

## Migration Plan

This is an additive UI change with no data migration or feature flag. Deploying
it replaces the no-op New user button with the Drawer trigger, adds the NewUser
form module, and moves Signup's inline field validators into
`forms/validators.shared.ts`. Roll back by reverting the Users page change,
removing `forms/NewUser/`, removing `forms/validators.shared.ts`, and restoring
the inline validators in `forms/Signup/form.config.ts`; the installed
`components/ui/drawer.tsx` can be removed if nothing else uses it.
