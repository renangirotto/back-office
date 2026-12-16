# Design

## Context

The login form (`forms/Login/`) already has a TanStack Form module: `index.tsx`
renders the email/password fields and a submit `Button`, `form.config.ts` holds
the Zod schemas, and `hooks/useForm.ts` builds the form with a placeholder
`onSubmit`. The login service (`services/login/`) exports `PostLogin(data)`,
which takes `{ email, password }`, writes the access cookie, and returns
`{ name, role }` with `role: "admin" | "member"`. It throws a `ServiceError`
with `{ code, message }` on validation or request failure.

TanStack Query v5 is already installed and `QueryClientProvider` already wraps
the app in `app/providers.tsx`, so no provider work is needed. The shared routes
constant (`constants/routes.ts`) already exposes `home` (`/home`) — a real page
at `app/home/page.tsx` — but has no dashboard destinations yet.

The auth-provider already enforces the desired dashboard access rule: all of
`/dashboard/*` is admin-only (comparing the cookie role to lowercase `"admin"`),
and a non-admin on a dashboard route is redirected to `ROUTES.home.href`
(`/home`). That rule stays as-is. What it does not yet do is keep an
authenticated visitor (one with a valid access cookie) off `/login` and
`/signup`; this change adds that guard. Logout is not implemented, so the guard
redirects and leaves the session untouched.

## Goals / Non-Goals

**Goals:**

- A TanStack Query hook that submits credentials and redirects by role.
- A loading, disabled submit button during the request to prevent double submit.
- Dashboard route constants for the admin redirect target.
- An auth-route guard that redirects a visitor with a valid session away from
  `/login` and `/signup` to their role's landing route.

**Non-Goals:**

- Changing dashboard access rules: `/dashboard/*` stays admin-only and members
  land on the existing top-level `/home` page.
- Implementing logout or clearing the access cookie; the auth-route guard only
  redirects.
- Displaying a request-failure message on the form (only the existing field
  validation errors are shown; a failed request leaves the page unchanged).
- Signup, logout, token refresh, or server-side authentication.

## Decisions

### 1. Use `useMutation` inside the `useQuery.ts` hook file

Login is a POST side effect, so the idiomatic TanStack Query primitive is
`useMutation`, which provides `isPending` and fires one request per `mutate`
call. The hook lives at `forms/Login/hooks/useQuery.ts` (the file name the
request asked for) and exports `useLoginQuery`. The hook calls `PostLogin`
directly as the `mutationFn` with the `{ email, password }` object.

**Alternative considered:** TanStack Query's `useQuery` with `enabled: false`
plus a manual `refetch()` on submit. Rejected: `useQuery` is for reads, requires
enable/disable gymnastics for a user-triggered POST, and its in-flight signal
(`isFetching`) is a weaker fit than `useMutation`'s `isPending` for a one-shot
submit.

### 2. The hook owns the redirect

`useLoginQuery` configures `useMutation`'s `onSuccess` to read the returned
`role` and call `router.replace(ROUTES.dashboard.users.href)` for `"admin"`,
otherwise `router.replace(ROUTES.home.href)`. Keeping the role check and
redirect in the hook matches "useQuery.ts will check `data.role` and redirect",
and it means the form's `onSubmit` only has to call `mutate`.

**Alternative considered:** returning `mutateAsync` and doing the redirect in
the form's `onSubmit`. Rejected: splits the success logic between two files and
makes the form responsible for service-result details.

### 3. `useForm` wires the mutation and exposes pending state

`forms/Login/hooks/useForm.ts` calls `useLoginQuery()` and changes TanStack
Form's `onSubmit` to
`async ({ value }) => login.mutate({ email: value.email, password: value.password })`.
It returns `{ form, isPending: login.isPending }` so `index.tsx` can disable the
button. `index.tsx` updates `const form = useForm()` to
`const { form, isPending } = useForm()`.

**Alternative considered:** keep `useForm` returning the bare form and have
`index.tsx` call `useLoginQuery()` itself for `isPending`. Rejected: the
mutation must still reach `useForm`'s `onSubmit`, so co-locating the hook call
inside `useForm` avoids threading callbacks through props.

### 4. Submit button loading state via `disabled` and a spinner

The `Button` component is a Base UI button that forwards native `disabled` and
its variants already style `disabled:` with reduced opacity and
`pointer-events-none`. `index.tsx` sets `disabled={isPending}` on the submit
button and shows a loading indicator (a spinner icon or "Loading…" label) while
`isPending` is true, so a second click is impossible during the request.

### 5. Dashboard route constants shape

`constants/routes.ts` gains a nested `dashboard` group:

```ts
dashboard: {
  home: { href: "/dashboard/home" },
  users: { href: "/dashboard/users" },
},
```

`ROUTES.home` (`/home`) already exists and remains the member destination. The
new `dashboard.users` constant feeds the admin redirect; `dashboard.home` is
added for completeness as the other dashboard path (the sidebar still hardcodes
it today, so it is not strictly required by this change).

### 6. Authenticated auth-route guard

The auth-provider's route effect gains a check after the expired and
missing-session branches: when a valid `currentSession` exists and
`isAuthRoute(pathname)` is true, it redirects via `redirectIfNeeded` to
`ROUTES.dashboard.users.href` for `"admin"` and `ROUTES.home.href` otherwise,
then returns. It does not clear the cookie or change the session; logout remains
unimplemented (the dashboard `Sign out` button is still inert). Once logout
exists, clearing the cookie will let the existing missing-session branch keep
login and signup open.

**Alternative considered:** clearing the access cookie automatically when the
visitor opens login or signup. Rejected: that silently implements logout, which
is out of scope, and removes the user's explicit control over signing out.
**Alternative considered:** showing a "you are already logged in" message.
Rejected: no UI requirement, and redirecting matches the provider's existing
access-control behavior.

The existing "No role restriction outside the dashboard" requirement is
narrowed to exempt `/login` and `/signup` so it stays consistent with this
guard.

## Risks / Trade-offs

- [Role comparison is a single hard-coded `"admin"` string] → Consistent with
  the login service's `"admin" | "member"` and the auth-provider's existing
  `ADMIN_ROLE = "admin"`.
- [A failed login shows no message] → Out of scope; the mutation error is
  available on the hook's returned `error` for a future UI message, and the
  visitor simply stays on the form.
- [Next 16 is not the classic Next.js] → The redirect uses `useRouter().replace`
  from `next/navigation`, the same API the auth-provider already uses; the
  implementer should confirm the API against `node_modules/next/dist/docs/` if
  any surprise arises.
- [Members land on `/home`, which must stay open to non-admins] → The
  auth-provider only role-gates `/dashboard/*` and only session-gates
  `/login` and `/signup`, so `/home` remains reachable by any valid session
  once the new auth-route guard is in place.
- [The auth-route redirect runs in an effect after a route renders] → Same
  pattern as the provider's existing guards; the redirect fires promptly and
  the session is left untouched.

## Migration Plan

No data migration. The change is code-only. Rollback is per file: remove the
hook wiring and the routes-constant addition independently; each is additive and
harmless on its own.
