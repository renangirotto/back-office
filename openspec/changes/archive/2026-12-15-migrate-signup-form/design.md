# Design

## Context

`SignupForm` currently lives in `components/signup-form.tsx` and renders a static `Card` form with HTML `required` attributes and no validation or state. Its only caller is `app/signup/page.tsx`.

`forms/Login/` already establishes the project pattern for TanStack Form and Zod: `form.config.ts` owns `formSchema` and `defaultValuesSchema`, `hooks/useForm.ts` owns the form instance, and `index.tsx` owns the rendered form. `@tanstack/react-form` and Zod are already installed. The project has no test runner configured; its default verification loop is typecheck, lint, format, and a dev-server boot check.

The behavior contract is in `specs/signup/spec.md`; motivation is in `proposal.md`. The reusable pattern remains governed by the existing `tanstack-form` capability, which does not change.

## Goals / Non-Goals

**Goals:**

- Move the signup form into the `forms/Signup/` module without changing its public component name or the signup route.
- Validate the name, email, password, and confirm-password fields with one schema that drives both field and cross-field errors.
- Match the project's validation timing: nothing validates before the first submit, then changes revalidate.
- Ensure browser validation does not preempt the form's own validation messages.

**Non-Goals:**

- Creating an account, calling an API, persisting data, or adding a post-submit success state.
- Changing the login form or the shared tanstack-form pattern.
- Restricting names to alphabetic characters or normalizing name values.
- Adding a test framework or new dependencies.

## Decisions

### Use `forms/Signup/` and preserve the public component

Create `forms/Signup/index.tsx`, `forms/Signup/form.config.ts`, and `forms/Signup/hooks/useForm.ts`. Keep the exported component name `SignupForm` and the existing `React.ComponentProps<typeof Card>` props signature so `app/signup/page.tsx` only changes its import path. The Card shell, title, description, labels, field descriptions, Create Account button, and Sign in link move with the component.

The PascalCase directory matches `forms/Login/` and the existing component name. Placing the form under `app/signup/` or keeping it in `components/` was rejected because forms have an established shared location.

### Put all validation in a Zod form schema

Use these fields and defaults:

| Field | Default | Validation |
| --- | --- | --- |
| `name` | `""` | Trim, then require at least two whitespace-separated parts, each at least 2 characters |
| `email` | `""` | Required and a valid email address |
| `password` | `""` | Required and at least 8 characters |
| `confirmPassword` | `""` | Required and exactly equal to `password` |

`defaultValuesSchema` has the same keys with empty string defaults, parsed with `defaultValuesSchema.parse({})`.

Name validation trims leading/trailing whitespace and splits on runs of whitespace, so `John Smith`, `John van der Berg`, and padded `  John   Smith  ` are accepted. Each part must contain at least two characters, but characters are not otherwise restricted because the request does not require alphabetic-only names. The raw value is preserved; this change only validates, it does not transform what the form holds.

Name and password use field-level custom checks so an empty value produces only the required message and a non-empty invalid value produces only the format or length message. Email uses a required check followed by Zod v4's `z.email`. The confirmation comparison is an object-level refinement that adds its issue to the `confirmPassword` path, because a single-field schema cannot compare two fields. Zod still runs that object-level refinement when other fields are invalid, so a mismatch can be reported alongside other errors; an empty confirmation produces only the required message.

Use these user-facing messages:

- Name empty: `Full name is required.`
- Name format: `Enter a first name and at least one surname, each at least 2 characters.`
- Email empty: `Email is required.`
- Email invalid: `Enter a valid email address.`
- Password empty: `Password is required.`
- Password short: `Password must be at least 8 characters.`
- Confirmation empty: `Confirm password is required.`
- Mismatch: `Passwords do not match.`

Passwords are compared exactly as entered; they are not trimmed or lowercased.

### Validate on submit, then on change

`hooks/useForm.ts` follows the Login hook: import TanStack Form's `useForm` as `useTanstackForm`, set `validationLogic` to `revalidateLogic({ mode: "submit", modeAfterSubmission: "change" })`, and register the full `formSchema` as `validators.onDynamic`. It also keeps the generic `onError` callback wired to `onSubmitInvalid` and a placeholder async `onSubmit`, since no account-creation action exists in this change.

No field-level `onChange` or `onBlur` validators are added: they would validate before the first submission. Because validation is registered at the form level, the post-submission change validation re-runs the whole schema. Changing the password therefore also refreshes the confirm-password error, keeping the cross-field state current.

### Disable native form validation for the controlled form

Add `noValidate` to the `<form>` and remove the HTML `required` attributes, while keeping `type="email"` for input semantics. Without `noValidate`, an invalid email can cause the browser to block the submit event and prevent the project's own error message from rendering. Changing the email input to `type="text"` was rejected because it would lose email input semantics.

### Render errors through the existing Field components

Keep the existing `Card`, `FieldGroup`, `Field`, `FieldLabel`, `FieldDescription`, and `Input` structure. For each field, use the field name as the control `id` and `name`, bind `value`, `onChange`, and `onBlur` to the TanStack field API, and derive `isInvalid` from `field.state.meta.isTouched && !field.state.meta.isValid`. Pass `data-invalid` to `Field`, `aria-invalid` to the control, and render `FieldError` when invalid, matching the Login form.

## Risks / Trade-offs

- **A valid submission has no visible outcome.** → This is intentional while account creation is out of scope; the hook carries a clearly marked `onSubmit` placeholder for a later change.
- **Validation behavior is not covered by an automated test suite.** → The project has no test runner; the spec scenarios remain the acceptance criteria, and implementation will run the project's default checks. Adding test infrastructure is a separate concern.
- **Login and Signup differ on native validation.** → Signup adds `noValidate` to guarantee its schema errors render. Login is left unchanged to keep this migration scoped; aligning it can be a follow-up.
- **Name values can contain leading or repeated whitespace.** → Validation accepts them but does not rewrite the value; any future account-creation handler should normalize the name if storage requires it.

## Migration Plan

1. Add the new `forms/Signup/` module while leaving the old component in place.
2. Point `app/signup/page.tsx` at `@/forms/Signup` and confirm no other callers exist.
3. Delete `components/signup-form.tsx` and run the project checks.

Rollback is restoring the old file and its import; no data or API migration is involved.
