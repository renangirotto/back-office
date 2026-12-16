# Design

## Context

- The login form currently lives at `components/login-form.tsx` and is imported only by `app/login/page.tsx`.
- The project uses a root-level layout (`app/`, `components/`, `hooks/`, `lib/`) with `@/*` mapped to the project root (`./*`). There is no `src/` directory; the user chose to add a root-level `forms/` directory rather than introduce `src/`.
- UI components come from shadcn's `base-rhea` style (Base UI primitives). The relevant pieces are `Field`, `FieldGroup`, `FieldLabel`, `FieldDescription`, and `FieldError` (accepts `errors: Array<{ message?: string }>`) from `@/components/ui/field`, plus `Input` from `@/components/ui/input`.
- `@tanstack/react-form@^1.33.6` and `zod@^4.6.7` are already dependencies. `@tanstack/zod-form-adapter` is **not** installed.
- `components.json` sets `rsc: true`, so any component using hooks/state must carry `"use client"`.

## Goals / Non-Goals

**Goals:**

- Establish the `forms/<FormName>/` module pattern (entry point, `form.config.ts`, `hooks/useForm.ts`).
- Drive the login form with TanStack Form and Zod, validating on submit and re-validating on change.
- Provide a generic submit-error callback in the form hook for invalid submissions.
- Ship a reusable skill under `.agents/skills/tanstack-form/` so future forms follow the same pattern.

**Non-Goals:**

- Wiring submit to an authentication backend (the submit handler is a placeholder).
- Migrating any other existing form (there are none).
- Restructuring the app into a `src/` layout.
- Adding `@tanstack/zod-form-adapter` (not needed for the chosen approach).

## Decisions

### 1. Form module layout: `forms/<FormName>/`

Each form is a self-contained module:

- `forms/<FormName>/index.tsx` — the form component.
- `forms/<FormName>/form.config.ts` — Zod schemas.
- `forms/<FormName>/hooks/useForm.ts` — the configured TanStack Form hook.

The login form becomes `forms/Login/`, imported from `app/login/page.tsx` as `@/forms/Login`.

- **Alternative considered:** `src/forms/...` (literally per the original request). Rejected by the user in favor of root-level `forms/`, which matches the existing `components/`, `hooks/`, `lib/` layout and avoids a tsconfig alias change.

### 2. Validation: submit-first with `revalidateLogic`, no adapter

Use TanStack Form's `revalidateLogic` to implement the requested timing: validate on submit first, then re-validate on change after the form has been submitted. With `validators: { onSubmit, onChange }`, validation would also run on interaction before the first submit, which does not match "all validations should happen on the form submit".

```ts
import { revalidateLogic } from "@tanstack/react-form"

const form = useForm({
  validationLogic: revalidateLogic({
    mode: "submit",
    modeAfterSubmission: "change",
  }),
  validators: {
    onDynamic: formSchema,
  },
})
```

`revalidateLogic` gates the `onDynamic` validator: it runs on submit, and after the first submission attempt it also runs on every change. Because Zod v4 implements the Standard Schema interface, TanStack Form (v1.33) accepts the schema directly and maps issues to fields by path.

- **Alternative considered:** `validators: { onSubmit, onChange }` (the simpler shadcn docs example). Rejected: `onChange` validates before the first submit, so errors can appear before the user submits; `revalidateLogic` implements the required submit-then-revalidate behavior exactly.
- **Alternative considered:** per-field `@tanstack/zod-form-adapter` + `zodValidator`. Rejected: it adds a dependency that is not installed, and the form-level pattern is sufficient.

### 3. `form.config.ts` exports two Zod objects

```ts
import * as z from "zod"

export const formSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required.")
    .pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Password is required."),
})

export const defaultValuesSchema = z.object({
  email: z.string().default(""),
  password: z.string().default(""),
})
```

`defaultValuesSchema` is the "default value schema"; the concrete default values are derived with `defaultValuesSchema.parse({})`. The validation rules live in `formSchema`.

### 4. `useForm` hook aliases TanStack's `useForm`

`hooks/useForm.ts` imports `useForm as useTanstackForm` from `@tanstack/react-form` and exports a local `useForm` that wires the config:

```ts
import { revalidateLogic, useForm as useTanstackForm } from "@tanstack/react-form"

import { defaultValuesSchema, formSchema } from "@/forms/Login/form.config"

function onError() {
  // Callback function to be called on error
}

export function useForm() {
  return useTanstackForm({
    defaultValues: defaultValuesSchema.parse({}),
    validationLogic: revalidateLogic({
      mode: "submit",
      modeAfterSubmission: "change",
    }),
    validators: {
      onDynamic: formSchema,
    },
    onSubmitInvalid: onError,
    onSubmit: async () => {
      // Placeholder: no auth backend in this change.
    },
  })
}
```

### 5. Field rendering follows the project's shadcn form rules

Each field uses `form.Field` with a render prop, wrapping the project's `Field`/`FieldLabel`/`FieldError` components. Invalid state is computed as `field.state.meta.isTouched && !field.state.meta.isValid`, then applied as `data-invalid` on `Field` and `aria-invalid` on `Input` — matching `.agents/skills/shadcn/rules/forms.md`. Errors render via `<FieldError errors={field.state.meta.errors} />`.

The existing card shell, "Login to your account" title, submit button, and "Sign up" link are preserved; `required` attributes are removed in favor of Zod validation, and the component gains `"use client"`.

### 6. Skill: `.agents/skills/tanstack-form/SKILL.md`

Follow the existing `.agents/skills/shadcn/` convention: a directory with a `SKILL.md` carrying frontmatter (`name`, `description`, `user-invocable`) and a self-contained guide. The skill accepts:

- a form target (path or name),
- a per-field validation list, with "not empty" as the default validation,
- the validation timing contract (validate on submit, re-validate on interaction), and
- instructions for generating the matching `form.config.ts`.

### 7. Generic submit-error callback via `onSubmitInvalid`

Each form hook defines a module-level generic error callback, starting as a comment-only placeholder, and passes it to TanStack Form's `onSubmitInvalid` option:

```ts
function onError() {
  // Callback function to be called on error
}

// inside useTanstackForm options
onSubmitInvalid: onError,
```

TanStack Form calls `onSubmitInvalid` when `form.handleSubmit()` fails validation (field or form level), before `onSubmit` runs. A valid submit skips the callback. The skill documents this contract for future forms.

- **Alternative considered:** call an error handler from `onSubmit` after checking the form state. Rejected: TanStack Form does not call `onSubmit` when validation fails, so the handler would never run; `onSubmitInvalid` is the framework's hook for invalid submissions.

## Risks / Trade-offs

- **Zod v4 vs shadcn's "zod v3" note** → Verify the Zod v4 schema is accepted by TanStack Form's standard-schema validators during implementation (typecheck/runtime). Fallback: add `@tanstack/zod-form-adapter`, or downgrade Zod to v3.
- **Base UI `Input` change-event signature** → The shadcn anatomy uses `onChange={(e) => field.handleChange(e.target.value)}`, but Base UI's `Input` may prefer `onValueChange`. Verify against the installed `@base-ui/react/input` types and wire accordingly; the component already spreads native input props, so `value`/`onBlur`/`onChange` are expected to work.
- **`revalidateLogic` re-validates on every keystroke after submission** → Acceptable for a two-field form; this is the intended "re-validate on interaction" behavior. If needed later, `modeAfterSubmission` can be set to `blur`.
- **`FieldError` error shape** → TanStack Form exposes schema issues with a `message` property, matching `FieldError`'s `{ message?: string }` expectation. Confirm no extra mapping is required.
- **Stale imports after the move** → `grep` shows `components/login-form.tsx` has exactly one importer (`app/login/page.tsx`); that import is updated in the same change.

## Migration Plan

1. Add `forms/Login/index.tsx`, `forms/Login/form.config.ts`, and `forms/Login/hooks/useForm.ts`.
2. Update `app/login/page.tsx` to import `@/forms/Login`.
3. Delete `components/login-form.tsx`.
4. Add `.agents/skills/tanstack-form/SKILL.md` documenting the pattern, including the generic submit-error callback.
5. Verify with the project's default loop: `pnpm typecheck`, `pnpm lint`, `pnpm format`, then a `pnpm dev` boot check.

Rollback is a straightforward revert of the moved file and the one import change; the skill is additive and independent.
