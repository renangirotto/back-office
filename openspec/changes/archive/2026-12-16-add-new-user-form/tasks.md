# Tasks

No automated test framework is configured; each task is verified with
typecheck/source review, and the integration group runs the project checks.

## 1. Install shadcn Drawer

- [x] 1.1 Review the current shadcn Drawer docs and Base UI source with
  `pnpm dlx shadcn@latest docs drawer` and
  `pnpm dlx shadcn@latest view @shadcn/drawer`; confirm the `base-rhea` Drawer
  composition, the `render`-prop trigger pattern, and that `@base-ui/react` and
  `cn` are already installed.
- [x] 1.2 Install the official shadcn Drawer with
  `pnpm dlx shadcn@latest add drawer` (no `--overwrite`); verify
  `components/ui/drawer.tsx` exists and exports `Drawer`, `DrawerTrigger`,
  `DrawerContent`, `DrawerHeader`, `DrawerTitle`, and `DrawerClose`.
- [x] 1.3 Review the generated drawer and the diff; verify no existing UI
  component, dependency, or lockfile entry was modified unexpectedly, and run
  `pnpm typecheck`.

## 2. Share field validators

- [x] 2.1 Create `forms/validators.shared.ts` exporting the shared field
  validators: `nameValidator` (required trimmed name with at least two
  whitespace-separated parts of at least two characters, using the existing
  Signup messages), `emailValidator` (required plus valid-email pipe, existing
  messages), `passwordValidator` (required plus at least eight characters,
  existing messages), `confirmPasswordValidator` (required, existing message),
  and `passwordsMatchRefinement` (object-level check that a non-empty
  confirmation equals the password, reporting on `["confirmPassword"]` with
  `Passwords do not match.`). Verify with `pnpm typecheck` and compare every
  rule, message, and issue path against the pre-change
  `forms/Signup/form.config.ts`.
- [x] 2.2 Refactor `forms/Signup/form.config.ts` to compose `formSchema` from
  the five exports in `@/forms/validators.shared` and remove its inline field
  validation; keep `defaultValuesSchema` unchanged and leave
  `forms/Signup/index.tsx` and `forms/Signup/hooks/useForm.ts` untouched. Verify
  with `pnpm typecheck` and a source diff confirming the same field keys,
  validation messages, issue paths, and validation behavior as before.
- [x] 2.3 Verify the shared module and Signup refactor against the `signup`
  validation requirements by comparing the composed schema's rules and messages
  with `openspec/specs/signup/spec.md`; confirm no inline field rules remain in
  `forms/Signup/form.config.ts` and record that no test framework exists.

## 3. Create the NewUser form module

- [x] 3.1 Create `forms/NewUser/form.config.ts` importing
  `nameValidator`, `emailValidator`, `passwordValidator`,
  `confirmPasswordValidator`, and `passwordsMatchRefinement` from
  `@/forms/validators.shared`; compose `formSchema` identically to Signup and
  export its own `defaultValuesSchema` with empty defaults for `name`, `email`,
  `password`, and `confirmPassword`. Verify with `pnpm typecheck` and confirm
  both form configs use the shared exports with no duplicated validation rules.
- [x] 3.2 Create `forms/NewUser/hooks/useForm.ts` importing the NewUser config,
  aliasing TanStack Form's `useForm` as `useTanstackForm`, using
  `revalidateLogic({ mode: "submit", modeAfterSubmission: "change" })`,
  `validators.onDynamic = formSchema`, a generic `onError` passed to
  `onSubmitInvalid`, and the same placeholder `onSubmit` as Signup; verify with
  `pnpm typecheck`.
- [x] 3.3 Create `forms/NewUser/index.tsx` with `"use client"` and an exported
  `NewUserForm({ onCancel }: { onCancel: () => void })` that calls `useForm()`;
  render the Full Name, Email, Password, and Confirm Password `form.Field`
  blocks with the same labels, input types, placeholders, descriptions, and
  `Field`/`FieldError` invalid handling as Signup, inside a `noValidate` form
  whose submit handler prevents default and calls `form.handleSubmit()`. Omit
  Signup's `Card` wrapper, header copy, and sign-in link. Verify with
  `pnpm typecheck` and by comparing the field markup with Signup.
- [x] 3.4 Add the form action row inside the `<form>`: a `Cancel` button with
  `type="button"` and `variant="ghost"` that calls `onCancel`, and an `Add`
  button with `type="submit"` and no `variant` prop; verify with
  `pnpm typecheck` and source review that Cancel cannot submit and Add does
  submit the form.
- [x] 3.5 Verify the module against the NewUser scenarios in
  `specs/new-user-form/spec.md` and the shared-validator scenarios in
  `specs/tanstack-form/spec.md` by source review: validation timing has no
  pre-submit errors, revalidates on change after submit, invalid submits invoke
  `onError`, and both form configs compose the shared validators; record that no
  test framework exists in this project.

## 4. Wire the Drawer into the Users page

- [x] 4.1 In `app/dashboard/users/page.tsx`, add `"use client"`, import the
  shadcn Drawer parts and `NewUserForm`, and add controlled Drawer state:
  `open` plus a `formSession` counter that increments whenever the Drawer opens
  in `onOpenChange`. Verify with `pnpm typecheck` and confirm the mock users,
  table markup, padding, and row action buttons are unchanged.
- [x] 4.2 Convert the existing `New user` button into the Drawer trigger using
  Base UI composition (`<DrawerTrigger render={<Button type="button" />}>` with
  the `Plus` icon and `New user` text as trigger children), preserving its
  placement in the flex container above the table and its no-variant styling;
  verify with `pnpm typecheck`.
- [x] 4.3 Render the controlled `DrawerContent` with a `DrawerHeader` containing
  `DrawerTitle` `Add new user`, and render
  `<NewUserForm key={formSession} onCancel={() => setOpen(false)} />` within a
  scrollable padded region after the header; verify with `pnpm typecheck` and
  source review that the title, form, and scroll container are present.
- [x] 4.4 Verify all close paths clear the form on the next open: Cancel calls
  `setOpen(false)`, Escape/backdrop/swipe flow through `onOpenChange`, and each
  open remounts the form with the incremented `formSession` so the next render
  starts from empty defaults with no validation errors; verify by source review
  and confirm the Add path only calls `handleSubmit()` and never closes the
  Drawer or changes the table.

## 5. Integration verification

- [x] 5.1 Run `pnpm typecheck` and `pnpm lint`; verify both pass.
- [x] 5.2 Run `pnpm format` on the changed TypeScript/TSX files; review the diff
  and verify only intended files changed.
- [x] 5.3 Run `pnpm dev`, confirm the app boots and `/dashboard/users` compiles
  without terminal errors, then stop the dev server; browser click-through and
  `pnpm build` are skipped unless explicitly requested.
- [x] 5.4 Re-read `proposal.md`, the `new-user-form`, `tanstack-form`, and
  `users-list` spec deltas, and `design.md` against the implemented files and
  verify every requirement/scenario has matching code behavior.

## 6. Right-side Drawer and equal-width action buttons

- [x] 6.1 In `app/dashboard/users/page.tsx`, set `swipeDirection="right"` on
  the `Drawer` so it is positioned on the right side of the screen and opens
  from right to left into the screen; verify with `pnpm typecheck` and source
  review.
- [x] 6.2 In `forms/NewUser/index.tsx`, make the Cancel and Add buttons share
  the action row width equally: remove `justify-end` from the horizontal
  `Field` and add `className="flex-1"` to both buttons; verify with
  `pnpm typecheck` and inspect both buttons' classes.
- [x] 6.3 Run `pnpm typecheck`, `pnpm lint`, and format the changed TS/TSX
  files; confirm `/dashboard/users` compiles via the dev server check and run
  `openspec validate add-new-user-form --strict`.

## 7. Buttons at the end of the Drawer

- [x] 7.1 In `forms/NewUser/index.tsx`, make the form fill the Drawer height
  (`flex min-h-0 flex-1 flex-col`), wrap the fields in a
  `min-h-0 flex-1 overflow-y-auto p-4` region, and move the Cancel/Add action
  row into a `DrawerFooter` as the last child; verify with `pnpm typecheck` and
  source review.
- [x] 7.2 In `app/dashboard/users/page.tsx`, remove the outer scroll wrapper
  around `NewUserForm` so the form fills the remaining Drawer content and its
  footer sits at the end; verify with `pnpm typecheck` and source review.
- [x] 7.3 Run `pnpm typecheck`, `pnpm lint`, and format the changed TS/TSX
  files; confirm `/dashboard/users` compiles via the dev server check and run
  `openspec validate add-new-user-form --strict`.

## Workflow follow-up

- Archive the change after the implementation and project review are complete.
