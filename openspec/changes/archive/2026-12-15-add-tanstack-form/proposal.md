# Proposal

## Why

The login form is a plain HTML form using `required` attributes with no programmatic validation or error messaging. The project already depends on TanStack Form and Zod but does not use them anywhere. Adopting TanStack Form now — starting with the login form — gives the app consistent, testable validation and establishes a repeatable pattern (form config + hook + skill) that every future form will follow.

## What Changes

- Move the login form from `components/login-form.tsx` to `forms/Login/index.tsx` and re-import it from `app/login/page.tsx`.
- Rebuild the login form on TanStack Form with a Zod schema, driven by a `forms/Login/form.config.ts` that exports the validation schema and the default-value schema.
- Add a `forms/Login/hooks/useForm.ts` hook that imports TanStack Form's `useForm` as `useTanstackForm`.
- Validate the email field (valid email, not empty) and the password field (not empty).
- Apply validation on form submit, then re-validate whenever a field's value changes.
- Add a generic submit-error callback in the form hook that runs when a submit attempt fails validation.
- Add a reusable skill at `.agents/skills/tanstack-form/` documenting how to implement this pattern for future forms.

## Capabilities

### New Capabilities

- `tanstack-form`: The reusable TanStack Form pattern used across the app — form directory layout, the `form.config.ts` contract (Zod validation + default-value schemas), the `useForm` hook contract, and the submit-then-revalidate validation behavior — with the login form as its first concrete instance.

### Modified Capabilities

<!-- None. No existing capability's requirements change. -->

## Impact

- **Code**: `components/login-form.tsx` is removed; `app/login/page.tsx` changes its import to `@/forms/Login`. New files under `forms/Login/` and a new `forms/` top-level directory (consistent with the existing root-level `app/`, `components/`, `hooks/`, `lib/` layout).
- **Skills**: New `.agents/skills/tanstack-form/` skill directory alongside the existing `.agents/skills/shadcn/`.
- **Dependencies**: No new runtime dependencies. `@tanstack/react-form` (`^1.33.6`) and `zod` (`^4.6.7`) are already installed; the Zod v4 schema is passed directly to TanStack Form's standard-schema validators, so `@tanstack/zod-form-adapter` is not required. Compatibility of the Zod v4 schema with TanStack Form's standard-schema support is verified during implementation.
