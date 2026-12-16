# Tasks

## 1. Add the signup form configuration

- [x] 1.1 Create `forms/Signup/form.config.ts` exporting `formSchema` and `defaultValuesSchema` for `name`, `email`, `password`, and `confirmPassword`. Implement the required checks, name format, email validation, password length, and exact confirmation match with the messages in `design.md`. Verify `pnpm typecheck` passes, then run a one-off Node import of `formSchema` to confirm the name, email, password, and confirmation validation cases from the signup spec are accepted or rejected as specified; leave no temporary test files behind.

## 2. Add the form hook

- [x] 2.1 Create `forms/Signup/hooks/useForm.ts` following the Login hook: alias TanStack Form's `useForm` as `useTanstackForm`, parse defaults with `defaultValuesSchema`, use `revalidateLogic` with submit-then-change timing, register `formSchema` as `onDynamic`, wire the generic `onError` callback to `onSubmitInvalid`, and include a clearly marked async `onSubmit` placeholder for future account creation. Verify `pnpm typecheck` passes, no field-level validation is configured, and `revalidateLogic` uses `mode: "submit"` with `modeAfterSubmission: "change"`.

## 3. Build the signup form component

- [x] 3.1 Create `forms/Signup/index.tsx` as a client component exporting `SignupForm` with the existing Card props, Card structure, labels, descriptions, Create Account button, and Sign in link. Use nested `form.Field` render functions for the four fields, bind each control's value, change, and blur handlers, display errors through `Field` state and `FieldError`, add `noValidate` to the form, remove HTML `required` attributes, and keep the email input's `type="email"`. Verify `pnpm typecheck` and `pnpm lint` pass and confirm no `required` attributes remain.

## 4. Switch the signup page and remove the old component

- [x] 4.1 Update `app/signup/page.tsx` to import `SignupForm` from `@/forms/Signup`, delete `components/signup-form.tsx`, and search the repository to confirm no references to `components/signup-form` remain. Verify `pnpm typecheck` passes and the page still renders the same wrapper around the form.

## 5. Run the project checks

- [x] 5.1 Run `pnpm typecheck` and `pnpm lint`; both pass.
- [x] 5.2 Run `pnpm format` and review the diff to ensure the formatter only changed formatting.
- [x] 5.3 Start `pnpm dev`, request `/signup` so the route compiles, confirm the terminal reports no compile or runtime errors, then stop the dev server.

## Workflow follow-up

- Archive this change after the implementation and its verification are complete.
