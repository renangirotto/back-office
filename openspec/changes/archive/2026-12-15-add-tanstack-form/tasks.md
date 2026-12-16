# Tasks

## 1. Login form module

- [x] 1.1 Create `forms/Login/form.config.ts` exporting `formSchema` (Zod object: `email` valid email + not empty, `password` not empty) and `defaultValuesSchema` (Zod object with empty-string defaults). Verify `pnpm typecheck` passes and both exports resolve.
- [x] 1.2 Create `forms/Login/hooks/useForm.ts` that imports `useForm as useTanstackForm` from `@tanstack/react-form` and exports a configured `useForm` wiring `defaultValues: defaultValuesSchema.parse({})`, `validationLogic: revalidateLogic({ mode: "submit", modeAfterSubmission: "change" })`, `validators: { onDynamic: formSchema }`, and a placeholder `onSubmit`. Verify `pnpm typecheck` passes.
- [x] 1.3 Create `forms/Login/index.tsx` (with `"use client"`) that renders the existing card shell and uses `form.Field` for email and password, applying `data-invalid` on `Field`, `aria-invalid` on `Input`, and `<FieldError errors={field.state.meta.errors} />`. Verify `pnpm typecheck` passes and the module exports the `LoginForm` component.

## 2. Repoint and remove the old form

- [x] 2.1 Update `app/login/page.tsx` to import `LoginForm` from `@/forms/Login` instead of `@/components/login-form`. Verify `pnpm typecheck` passes.
- [x] 2.2 Delete `components/login-form.tsx` and confirm no remaining references with a search for `login-form`. Verify `pnpm typecheck` passes.

## 3. Author the TanStack Form skill

- [x] 3.1 Create `.agents/skills/tanstack-form/SKILL.md` with frontmatter (`name: tanstack-form`, `description`, `user-invocable`) following the existing `.agents/skills/shadcn/SKILL.md` convention. The guide SHALL accept a form target (path or name), a per-field validation list with "not empty" as the default validation, and SHALL document the validation timing (validate on submit, re-validate on interaction) and how to generate the matching `form.config.ts` (validation schema + default-value schema). Verify the file exists and its frontmatter matches the project's skill format.

## 4. Verification

- [x] 4.1 Run `pnpm typecheck`, `pnpm lint`, and `pnpm format` and verify all pass cleanly.
- [x] 4.2 Run `pnpm dev`, confirm the dev server boots and compiles without errors, then stop it.

## 5. Submit error callback

- [x] 5.1 Add a generic `onError` callback to `forms/Login/hooks/useForm.ts`, with the placeholder comment, and wire it to TanStack Form's `onSubmitInvalid` so it runs when a submit attempt fails validation. Verify `pnpm typecheck` passes and the callback is invoked on an invalid submit and not on a valid submit.
- [x] 5.2 Update `.agents/skills/tanstack-form/SKILL.md` to document the submit-error callback (`onSubmitInvalid`) in the hook guide. Verify the guide's `useForm` example includes the callback.
- [x] 5.3 Run `pnpm typecheck`, `pnpm lint`, and `pnpm format` and verify all pass cleanly.

## Workflow follow-up

- After implementation and review, run the apply workflow and archive the change when the project's review requirements are satisfied.
