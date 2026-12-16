---
name: tanstack-form
description: Generic guide for implementing any form in this project with TanStack Form and Zod using the forms/<FormName>/ pattern (form.config.ts, hooks/useForm.ts, index.tsx). Use when adding a new form, migrating an existing form, defining per-field or cross-field validations, or changing form validation behavior.
user-invocable: true
---

# TanStack Form

Build forms in this project with TanStack Form and Zod, following the
`forms/<FormName>/` module pattern established by `forms/Login/`.

## Scope

This is the generic, form-agnostic guide for every form in this project. Use
it for new forms, migrations, and changes to any existing form;
`forms/Login/` is one reference implementation, not the only target. Fields,
validation rules, submit actions, and copy are specific to each form and come
from that form's request or specification.

## Inputs expected

Ask for, or infer from the request, the following before writing code:

1. **Form target** — a path or name that identifies the form in the project
   (for example "the login form", `components/users-form.tsx`). Derive the
   PascalCase `FormName` directory name from it (`forms/<FormName>/`).
2. **Fields and validations** — a list of the form's fields and the validation
   to apply to each. If a field has no validation stated, apply **not empty**
   as the default validation. Do not invent validations the user did not ask
   for beyond the not-empty default.
3. **Validation timing** — always implement the project default: validate all
   fields on form submit, then re-validate whenever a field's value changes
   after the first submission attempt. Do not validate before the first submit.
4. **Config source** — generate `form.config.ts` from the validations the user
   provided (see below).

## Project facts

- Forms live at the project root: `forms/<FormName>/`, not `src/forms/`.
  The `@/*` alias maps to the project root (`@/forms/Login`).
- Files per form:
  - `forms/<FormName>/index.tsx` — the form component.
  - `forms/<FormName>/form.config.ts` — Zod schemas.
  - `forms/<FormName>/hooks/useForm.ts` — the TanStack Form hook.
- `@tanstack/react-form` and `zod` (v4) are installed. Do **not** add
  `@tanstack/zod-form-adapter`; pass the Zod schema directly as a
  Standard Schema validator.
- Components use shadcn's Base UI style. Reuse `Field`, `FieldGroup`,
  `FieldLabel`, `FieldDescription`, and `FieldError` from
  `@/components/ui/field`, and the matching control (`Input`, `Select`,
  `Checkbox`, `Textarea`, ...) from `@/components/ui/`.
- Any component using hooks/state needs `"use client"` at the top.
- Follow `.agents/skills/shadcn/rules/forms.md` for form markup and invalid
  styling: `FieldGroup` + `Field`, `data-invalid` on `Field`, `aria-invalid`
  on the control.

## Validation timing (required)

Use TanStack Form's `revalidateLogic` with `onDynamic`:

```ts
import {
  revalidateLogic,
  useForm as useTanstackForm,
} from "@tanstack/react-form"

const form = useTanstackForm({
  defaultValues: defaultValuesSchema.parse({}),
  validationLogic: revalidateLogic({
    mode: "submit",
    modeAfterSubmission: "change",
  }),
  validators: {
    onDynamic: formSchema,
  },
})
```

`mode: "submit"` means nothing validates before the first submit;
`modeAfterSubmission: "change"` re-validates on every change after that. Do
not wire `validators.onChange` / `validators.onSubmit` as substitutes — that
validates before the first submit and breaks this behavior.

When a form keeps native input types that carry browser constraints (for
example `type="email"`), add `noValidate` to the `<form>`. This prevents the
browser from blocking the submit event before `formSchema` errors render.

Displaying errors: compute
`const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid`
and pass `data-invalid={isInvalid}` to `Field`, `aria-invalid={isInvalid}` to
the control, and render `<FieldError errors={field.state.meta.errors} />` when
invalid. TanStack Form marks all fields touched on submit, so errors appear on
an empty submit even though the user never blurred the fields.

## Steps

### 1. Read the target form

Read the existing form (if migrating) and every page/layout that imports it.
Copy the visual structure (Card shell, labels, descriptions, links, button)
into the new module and keep the existing public component name so callers
only change the import path.

### 2. Create `form.config.ts`

This file owns the validation schema and the default-value schema, both Zod
objects:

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

Rules:

- `formSchema` holds the per-field validation from the user's list, plus the
  not-empty default for fields with no stated validation.
- `defaultValuesSchema` has the same keys, each with a default appropriate to
  its type (`z.string().default("")`, `z.number().default(0)`,
  `z.boolean().default(false)`, ...). Defaults are derived with
  `defaultValuesSchema.parse({})`.
- Import Zod as `import * as z from "zod"`. Prefer the Zod v4 top-level
  validators (`z.email(...)`); avoid deprecated `z.string().email()`.

Validation building blocks:

| Requirement         | Zod                                                                      |
| ------------------- | ------------------------------------------------------------------------ |
| Not empty (default) | `z.string().min(1, "<Label> is required.")`                              |
| Valid email         | `z.string().min(1, "...").pipe(z.email("Enter a valid email address."))` |
| Min/max length      | `z.string().min(n, "...")` / `.max(n, "...")`                            |

Rules that compare multiple fields (for example, confirmation must match the
original value) belong on the object schema, not on a single field. Use
`superRefine` and point the issue `path` at the field that should display the
error:

```ts
export const formSchema = z
  .object({
    password: z.string().min(1, "Password is required."),
    confirmPassword: z.string().min(1, "Confirm password is required."),
  })
  .superRefine((value, ctx) => {
    if (value.confirmPassword && value.confirmPassword !== value.password) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords do not match.",
      })
    }
  })
```

An empty dependent field should show its required message rather than a
mismatch. Because validation is registered on the form through `onDynamic`,
changing either field re-runs the schema after the first submit and keeps the
dependent error current.

### 3. Create `hooks/useForm.ts`

```ts
import {
  revalidateLogic,
  useForm as useTanstackForm,
} from "@tanstack/react-form"

import { defaultValuesSchema, formSchema } from "@/forms/<FormName>/form.config"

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
      // Wire the submit action here.
    },
  })
}
```

The import **must** alias TanStack Form's `useForm` as `useTanstackForm`. Pass
the actual submit action through `onSubmit` when the form has one; otherwise
leave a clear placeholder.

Always define a generic `onError` callback in the hook and pass it to TanStack
Form's `onSubmitInvalid` option. TanStack Form invokes it whenever a submit
attempt fails validation (and does not run for a valid submit), giving the form
one place to react to invalid submissions. Keep the placeholder comment
`// Callback function to be called on error` inside it until the form has its
own error handling.

### 4. Create `index.tsx`

```tsx
"use client"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useForm } from "@/forms/<FormName>/hooks/useForm"

export function <Name>Form() {
  const form = useForm()

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
    >
      <FieldGroup>
        <form.Field name="email">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        </form.Field>
        {/* one form.Field per field */}
      </FieldGroup>
      <Button type="submit">Submit</Button>
    </form>
  )
}
```

Use the **nested children render function** syntax for `form.Field` (as shown
above). Do not pass the render function as a `children` prop — the project's
ESLint config (`react/no-children-prop`) rejects that.

Remove HTML `required` attributes — validation is handled by `formSchema`.
Every `<form.Field name="...">` must match a key in both schemas.

### 5. Re-point callers and remove the old form

Update every page/layout that imported the old component to import from
`@/forms/<FormName>`, then delete the old file. Search for the old path to
confirm no code references remain.

### 6. Verify

Run the project default checks and fix anything they report:

```bash
pnpm typecheck
pnpm lint
pnpm format
pnpm dev   # confirm it boots/compiles, then stop it
```

`pnpm format` rewrites files; review the diff afterwards.
