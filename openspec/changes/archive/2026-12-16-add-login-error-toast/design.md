# Design

## Context

`forms/Login/hooks/useForm.ts` submits through `useLoginQuery()` in
`forms/Login/hooks/useQuery.ts`, which wraps `PostLogin` in a TanStack Query
`useMutation`. Its `onSuccess` redirects admins to `/dashboard/users` and other
roles to `/home`. It has no `onError` handler, so a failed request clears the
pending state but gives the visitor no feedback.

`services/login/index.ts` catches request failures and throws a `ServiceError`
whose `message` is safe to render; unexpected failures are converted to a
generic message. The HTTP wrapper currently reports non-2xx responses as
`Request failed with status <status>`, and that message is what the login
service passes through.

`components/ui/toast.tsx` is already present in the working tree as part of the
in-progress `add-signup-registration` work. It is the shadcn Base UI toast built
on `@base-ui/react/toast`, exports a singleton toast manager as `toast` and a
client `Toaster`, and its `ToastIcon` already renders an error icon when
`type === "error"`. Nothing mounts `Toaster` yet. Base UI's
`ToastManagerAddOptions` accepts `type?: string`, and the shadcn example calls
`toast.add({ title, description })`; adding `type: "error"` selects the error
presentation.

## Goals / Non-Goals

**Goals:**

- Show every failed login request as a shadcn Base UI toast with
  `type: "error"` and the failed request's message.
- Keep the visitor on the login page and keep the current loading, validation,
  and redirect behavior.
- Reuse the existing toast component and keep one application-wide `Toaster`
  even though the in-progress signup change also needs toasts.

**Non-Goals:**

- Success toasts for login.
- Turning field-validation errors into toasts; those remain inline `FieldError`
  messages and the existing `onSubmitInvalid` callback is unchanged.
- Changing the login service, HTTP wrapper error parsing, toast styling, or
  adding new dependencies.
- Changing signup behavior or editing the in-progress
  `add-signup-registration` change.

## Decisions

### 1. Dispatch the toast from `useLoginQuery`'s `onError`

Add `onError` to the existing `useMutation` in
`forms/Login/hooks/useQuery.ts`:

```ts
import { toast } from "@/components/ui/toast"

onError: (error) => {
  toast.add({
    title: "Login failed",
    description: error.message,
    type: "error",
  })
},
```

The mutation callback owns all request outcomes (the success path already
lives there), runs exactly once per failed request, and keeps
`forms/Login/hooks/useForm.ts` and the form markup unchanged. The existing
`onSubmit` continues to call `mutate`, so `onError` also handles failures the
mutation function rejects with after the HTTP request. `PostLogin` always
rejects with an `Error` carrying a message, so `error.message` is available. A
successful submit never runs `onError` and the existing redirect remains the
only success outcome.

**Alternative considered:** return `mutateAsync` from the form hook and catch in
`onSubmit`. Rejected: it moves transport-failure presentation into the form
component and requires error handling around each call, whereas the mutation
callback already owns the request lifecycle and matches the planned signup
approach.

### 2. Use the exported singleton toast manager and its `type` field

Import `toast` from `@/components/ui/toast` and call `toast.add(...)` with the
literal `type: "error"`. This is the Base UI API generated for this project,
not the older Radix toast `variant` API. The default `Toaster` uses the same
`toast` manager, so no hook or provider ref is needed in the query hook. The
title gives context while `description` carries the service error message; the
generated `ToastIcon` renders the error icon for this type. Do not override
styling, icon, or timeout; the component defaults apply.

**Alternative considered:** call `useToastManager()` and use the returned
manager. Rejected: it couples the query hook to a provider-local manager even
though the generated module already exports the singleton the default
`Toaster` renders. Sharing that singleton also lets future mutation callbacks
dispatch toasts without component plumbing.

### 3. Ensure exactly one app-level `Toaster`

If no `Toaster` is mounted when this change is applied, import `Toaster` from
`@/components/ui/toast` in `app/layout.tsx` and render it once inside
`ThemeProvider`, alongside the existing `Providers` tree. This is the location
planned by `add-signup-registration`. Check the actual file before editing: if
that change has already added a `Toaster`, reuse it and do not mount a second
one. Do not regenerate or overwrite `components/ui/toast.tsx`; the existing
component already provides the error type.

**Alternative considered:** mount `Toaster` inside the login form. Rejected:
the login form may unmount during navigation and other forms need the same
provider; one root-level mount is the shadcn pattern and avoids duplicate
viewports.

## Risks / Trade-offs

- [Concurrent signup work adds the same Toaster mount] → Inspect
  `app/layout.tsx` at implementation time and only add the mount when absent;
  keep the toast component and manager import shared. Coordinate through the
  existing `add-signup-registration` change rather than editing it here.
- [The service error message can be technical, such as
  `Request failed with status 400`] → Show the message as the requirement asks;
  changing HTTP error parsing or wording is outside this change.
- [No toast renders if the `Toaster` is missing or uses a different manager] →
  Use the default `<Toaster />` from `@/components/ui/toast`, which binds the
  same exported `toast` manager, and verify a single mount with the default
  manager parameter intact.
- [A toast on a successful login would be misleading] → Dispatch only from the
  mutation's `onError`; success remains handled solely by `onSuccess`.

## Migration Plan

Code-only and additive. To roll back, remove the `onError` and `toast` import
from `forms/Login/hooks/useQuery.ts`; remove the `<Toaster />` mount only if
this change added it and no other toast consumer relies on it. No data,
API, or dependency migration is required.
