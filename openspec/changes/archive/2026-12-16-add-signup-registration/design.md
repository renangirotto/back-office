# Design

## Context

The login flow is the established reference: `services/login/` exposes
`PostLogin(data)`, which validates its inputs, calls `httpRequest("/api/login",
{ method: "POST", requiresAccess: false })`, builds the access cookie via
`formatters.ts` (`buildAccessCookie`, `formatRole`), writes it to
`document.cookie`, and returns `{ name, role }`. `forms/Login/hooks/useQuery.ts`
wraps that in a `useMutation` whose `onSuccess` redirects by role, and
`forms/Login/hooks/useForm.ts` calls `mutate` from the form submit and exposes
`isPending`.

The signup form (`forms/Signup/`) is already a TanStack Form module
(`index.tsx`, `form.config.ts`, `hooks/useForm.ts`) with a placeholder
`onSubmit`. Its `name` field is a single string validated by
`forms/validators.shared.ts`'s `nameValidator`, which requires at least two
whitespace-separated parts of at least two characters each. The form also has
`email`, `password`, and `confirmPassword` fields; `confirmPassword` is
validation-only and is not sent to the service.

`services/httpWrapper.ts` already supports `requiresAccess: false` for
pre-session requests, and the wrapper attaches `x-api-key` and `user-token`
headers plus `validateAccess()` for access-required requests. The access cookie
shape is `BackOfficeAccessCookie { expiration_date, token, name, role }` and its
name is `NEXT_PUBLIC_ACCESS_COOKIE_NAME` (`_back-office-access`). TanStack Query
is installed and `QueryClientProvider` wraps the app in `app/providers.tsx`.

The project is a shadcn Base UI project (style `base-rhea`, `@base-ui/react`
installed). No `toast` component is installed yet.

## Goals / Non-Goals

**Goals:**

- A `NewUser` service mirroring the login service's structure and cookie-writing
  behavior, but for `POST /api/register` with a fixed `"member"` role.
- A `splitFullName` formatter that maps the form's single name to the request's
  `first_name`/`last_name`.
- A `useSignupQuery` mutation hook that sends the registration, redirects to
  `/home` on success, and shows an error toast on failure.
- A loading, disabled submit button during the request.

**Non-Goals:**

- Changing the signup form's validation rules or its `signup` spec.
- Changing the auth-provider (a valid member session already reaches `/home`;
  the provider also already redirects an authenticated visitor away from
  `/signup`).
- Role derivation beyond `"member"` — registration never yields `"admin"`.
- Success toasts; only the error toast is in scope.

## Decisions

### 1. New service mirrors the login service layout

Create `services/new-user/` with `types.ts`, `formatters.ts`, and `index.ts`,
exporting `PostNewUser(body)` named `Post` + PascalCase service name. The request
type is `PostNewUserRequest { first_name, last_name, email, password }` and the
response type includes `id: number`, `token`, `support`, and `_meta` (the login
response type has no `id`, but the register example does). The service validates
all four fields, calls `httpRequest("/api/register", { method: "POST",
requiresAccess: false })`, builds and writes the cookie, and returns
`{ name, role }`.

**Alternative considered:** a shared "auth service" reused for login and
register. Rejected: login and register differ in path, body, role derivation, and
cookie `name`, so a single service would need branching; separate modules keep
each service simple and mirror the existing `services/login/` precedent.

### 2. `splitFullName` lives in the service's `formatters.ts`

The form's `name` is one string, but the service body wants `first_name` and
`last_name`. `splitFullName(name)` returns `{ first_name, last_name }` where
`first_name` is the first whitespace-separated token and `last_name` is the
remaining tokens joined by a single space (lossless for `John Smith` and correct
for compound surnames like `John van der Berg`). It lives in
`services/new-user/formatters.ts` next to `buildAccessCookie` because it encodes
the mapping onto the service's request shape, and `forms/Signup/hooks/useQuery.ts`
imports it to build the service argument.

**Alternative considered:** inlining the split in the form's `onSubmit`.
Rejected: the split has edge cases (trimming, repeated whitespace, multi-word
surnames) worth a single named, testable function rather than an inline regex in
the form.

**Alternative considered:** the service accepts the raw `name` and splits
internally. Rejected: the user defined the service body as
`{ first_name, last_name, ... }`, so the request type should match it and the
mapping belongs at the boundary where the form's `name` is turned into that body.

### 3. `useSignupQuery` owns the redirect and the error toast

`forms/Signup/hooks/useQuery.ts` exports `useSignupQuery()` built on
`useMutation`. Its `mutationFn` maps `{ name, email, password }` to
`PostNewUser({ first_name, last_name, email, password })` via `splitFullName`.
`onSuccess` calls `router.replace(ROUTES.home.href)` (registration is always
`"member"`, so the destination is unconditional). `onError` reads
`error.message` and dispatches `toast.add({ ... })` with the error variant. The
form's `onSubmit` only has to call `mutate`, mirroring login.

**Alternative considered:** returning `mutateAsync` and handling redirect/toast
in the form. Rejected: splits the flow between two files and makes the form
responsible for service-error details.

### 4. Loading/disabled submit button

`forms/Signup/hooks/useForm.ts` calls `useSignupQuery()`, maps the submit value to
`signup.mutate({ name: value.name, email: value.email, password: value.password })`,
and returns `{ form, isPending: signup.isPending }`. `index.tsx` sets
`disabled={isPending}` and renders a spinner/`Loading…` while pending, matching
the login form.

### 5. shadcn Base UI toast

Add the toast via `pnpm dlx shadcn@latest add toast`, which writes
`components/ui/toast.tsx` (Base UI). The skill guidance for Base UI projects is
`import { toast } from "@/components/ui/toast"; toast.add({ ... })`. Mount
`<Toaster />` once in `app/layout.tsx` so the toast viewport exists regardless of
page, and dispatch the error from `useSignupQuery`'s `onError` with the service
error message. The exact error/destructive prop is confirmed against the
installed `components/ui/toast.tsx` (expected form: `variant: "destructive"` or a
`type`/`title` field the component defines).

**Alternative considered:** Sonner. Rejected: the project is a Base UI project,
and its shadcn rule is to use the `toast` component (not `sonner`) for Base UI.

**Alternative considered:** mounting `<Toaster />` inside the signup page only.
Rejected: a single app-level mount is the standard pattern and keeps the toast
usable elsewhere without further setup.

## Risks / Trade-offs

- [The register endpoint may not be reachable with the extra `first_name`/
  `last_name` fields] → The target is `https://reqres.in/api/register`; extra
  body fields are ignored by that demo endpoint and the response is the standard
  success shape, matching the login service's existing assumption.
- [Name mapping is lossless but joins the surname with a single space] → Matches
  the validator's accepted inputs and keeps `first_name + " " + last_name` equal
  to a normalized form of the input.
- [The cookie `name` uses a single space between first and last names] → Assumed
  human-readable; the field is not currently rendered anywhere, so the exact
  separator is low-risk and easy to adjust if the review prefers concatenation.
- [Toast renders only if `<Toaster />` is mounted] → Mounting it in the root
  layout (a client component inside a server component) is the documented shadcn
  pattern; the implementer verifies the toast appears on the signup page.
- [Next 16 is not the classic Next.js] → The redirect uses `useRouter().replace`
  from `next/navigation`, already used by the login hook and auth-provider; the
  implementer confirms the API against `node_modules/next/dist/docs/` if needed.

## Migration Plan

No data migration; the change is code-only. Rollback is per file: remove the
service module, the hook wiring, the button state, and the `<Toaster />` mount
independently — each is additive and harmless on its own.
