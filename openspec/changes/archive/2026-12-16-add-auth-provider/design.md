# Design

## Context

See [proposal.md](./proposal.md) for the motivation and
[specs/auth-provider/spec.md](./specs/auth-provider/spec.md) for the required
behavior.

The project is Next.js 16.4.6 with the App Router, no `src` directory, and a
`@/*` path alias mapping to the repository root. That alias resolves root-level
folders (`components/`, `services/`), so a new root-level `providers/` folder is
importable as `@/providers/...` without a `tsconfig.json` change.
`app/providers.tsx` is the existing client boundary (`"use client"`), rendered
by `app/layout.tsx` around the whole app inside `ThemeProvider`; it currently
wraps children in `QueryClientProvider` only. `components/theme-provider.tsx` is
the project's existing provider-component pattern. No cookie library is
installed, so cookie access uses `document.cookie`.

`services/httpWrapper.ts` already parses the access cookie named by
`NEXT_PUBLIC_ACCESS_COOKIE_NAME` and exports the `BackOfficeAccessCookie` type
(`{ expiration_date; token; name; role }`), plus an `AccessError` used by
per-request validation. It resolves that name from
`process.env.NEXT_PUBLIC_ACCESS_COOKIE_NAME`, so the provider uses the same
configuration source instead of duplicating the name. The App Router provides
`usePathname()` and `useRouter()` from `next/navigation` for route observation
and programmatic navigation; `useRouter` exposes `router.replace()` for
client-side redirects without a history entry.

## Goals / Non-Goals

**Goals:**

- A single `AuthProvider` client component that wraps the app, holds the parsed
  session in React state, and exposes it through context to every descendant.
- A new root-level `providers/` folder as the home for provider modules, with
  `AuthProvider` as its first module.
- A route-change-driven validation pass (mount + every `pathname` change) that
  enforces the expired-session and dashboard role rules from the spec.
- A `useAuth()` hook so any component inside the provider can read the session.
- A cookie name read from the existing `NEXT_PUBLIC_ACCESS_COOKIE_NAME` public
  environment variable for both reads and deletion, shared with
  `httpWrapper.ts`.
- A `home` route constant added to `constants/routes.ts`.

**Non-Goals:**

- No relocation of existing provider files: `app/providers.tsx` remains the
  app-level composition boundary and `components/theme-provider.tsx` stays where
  it is.
- No `/home` page is created in this change (the user noted it does not exist
  yet); the redirect only targets the route constant.
- No change to `services/httpWrapper.ts`; its per-request validation stays as is.
- No hard-coded cookie name and no new environment variable; the provider uses
  the existing `NEXT_PUBLIC_ACCESS_COOKIE_NAME` configuration.
- No login/sign-out behavior, token refresh, or cookie writing (only deletion on
  expiry).
- No loading gate or suspense boundary around children; redirects happen after
  the first client read, so protected content may briefly flash.
- No server-side middleware or `cookies()` from `next/headers`; the check is
  browser-only.
- No automated tests (the project has no test framework).

## Decisions

### New root-level `providers/` folder with `providers/auth-provider.tsx`

Create a root-level `providers/` folder, alongside `components/`, `forms/`,
`hooks/`, `lib/`, and `services/`. Because `tsconfig.json` maps `@/*` to the
repository root, modules in it are imported as `@/providers/<file>` without an
alias change. The folder is the home for provider modules, and `AuthProvider`
is its first resident.

Add one `"use client"` module, `providers/auth-provider.tsx`, exporting
`AuthProvider` (the provider component) and `useAuth` (the hook). The
`AuthContext` is created inside the module and not exported. Existing provider
files are not relocated: `app/providers.tsx` stays the app-level composition
boundary and imports `AuthProvider` from `@/providers/auth-provider`, then wraps
it around `children` inside `QueryClientProvider`:

```tsx
<QueryClientProvider client={getQueryClient()}>
  <AuthProvider>{children}</AuthProvider>
</QueryClientProvider>
```

**Alternative considered:** define the provider inline in `app/providers.tsx`, or
keep it under `components/`. Rejected: a separate root-level `providers/` folder
keeps the auth state, context, and hook in one reusable place, groups provider
modules together, and is importable by any component.

### Context value `{ session }` reusing the cookie type

The context value is a small object `{ session: BackOfficeAccessCookie | null }`,
where `null` means "no session" (missing cookie) and the object carries
`expiration_date`, `token`, `name`, and `role`. `useAuth()` returns that value and
throws if used outside `AuthProvider`. Using an object (rather than the session
directly) disambiguates "no provider" from "no session" and leaves room for future
fields such as `logout`.

The session type is imported type-only from `@/services/httpWrapper`:

```ts
import type { BackOfficeAccessCookie } from "@/services/httpWrapper"
```

Type-only imports are erased at compile time, so the provider does not pull the
`document`-touching wrapper into the bundle. This reuses the single source of
truth for the cookie shape instead of declaring a duplicate type.

### Configured cookie name shared with `httpWrapper.ts`

The provider takes the cookie name from the existing
`NEXT_PUBLIC_ACCESS_COOKIE_NAME` public environment variable, resolved once as
`const ACCESS_COOKIE_NAME = process.env.NEXT_PUBLIC_ACCESS_COOKIE_NAME ?? ""`.
Both local cookie helpers use that value; the name is never hard-coded and there
is no fallback name. This mirrors `validateAccess()` in
`services/httpWrapper.ts`, so route-level checks and per-request checks target
the same cookie, including when the value in `.env` changes.

When the variable is unset or empty, the provider treats the session as missing
rather than looking for a hard-coded cookie name. `httpWrapper.ts` is not
changed.

Next.js exposes `NEXT_PUBLIC_*` variables to client components by inlining the
value into the browser bundle at build time. The variable must therefore be set
when the app is built (or when `next dev` starts), and changing its value
requires rebuilding or restarting the app.

### Read and redirect in an effect keyed on `pathname`

`document.cookie` is browser-only and reading it during render would cause a
hydration mismatch, so the provider keeps `useState` initialized to `null` and
does all cookie work in a `useEffect`:

- Dependencies: `[pathname]` (plus `router`, which `useRouter()` returns stably).
- On mount and every pathname change, read and parse the configured cookie, then
  set state. Because a full refresh resets React state to `null`, the mount run
  is exactly the "state cleared by refresh -> check again" behavior.
- The effect then applies validation in this order and returns early on the first
  redirect:

  1. **Expired** (cookie present and `expiration_date` not in the future, or an
     unparseable date): delete the configured cookie, clear state,
     `router.replace` to `ROUTES.login.href` (applies on every route).
  2. **Missing on a protected route** (no configured cookie and pathname is not
     `/login` or `/signup`): `router.replace` to `ROUTES.login.href`.
  3. **Non-admin on dashboard** (valid session from the configured cookie,
     pathname under `/dashboard/`, `role !== ADMIN_ROLE`): `router.replace` to
     `ROUTES.home.href`.

This ordering is from the spec: expiry is checked globally, a missing cookie is
allowed only on `/login` and `/signup`, and the role rule applies only to
dashboard routes. `isAuthRoute()` uses the same trailing-slash-normalized
comparison as redirect suppression, so `/login`, `/login/`, `/signup`, and
`/signup/` are all treated as auth routes and a redirect to `/login` cannot
trigger another missing-cookie redirect.

### Use `router.replace` and skip same-path redirects

Redirects use `router.replace` rather than `push` so an access-control redirect
does not add a history entry the user can "back" into. Before redirecting, compare
the destination to the current `pathname` and skip when equal; this avoids a
no-op `replace` and keeps the effect idempotent. Combined with the fact that the
expired branch deletes the cookie before redirecting, this prevents redirect
loops (after landing on `/login`, the cookie is gone and `/login` is not a
dashboard route, so no rule fires again).

### Inline cookie helpers, no wrapper refactor

The provider needs read and delete semantics that differ from
`validateAccess()` (which throws on missing/expired). It implements two small
local helpers:

- `readAccessCookie(): BackOfficeAccessCookie | null` — finds the entry prefixed
  with `${ACCESS_COOKIE_NAME}=` in `document.cookie`, `decodeURIComponent`-decodes
  and `JSON.parse`s it, returning `null` when the configured name is unset or
  empty, or the cookie is missing or unparseable.
- `clearAccessCookie(): void` — assigns
  `${ACCESS_COOKIE_NAME}=; Max-Age=0; path=/` to `document.cookie`, deleting
  that same configured cookie.

These duplicate ~15 lines already present in `httpWrapper.ts`, which resolves the
same configured cookie name. Keeping them local avoids touching the
just-completed wrapper change. Extracting a shared
`readBackOfficeAccessCookie`/`clearBackOfficeAccessCookie` helper that both
modules use is a follow-up, not part of this change.

**Alternative considered:** refactor `httpWrapper.ts` to expose a shared helper
now. Rejected to keep the change scoped to the provider and avoid modifying a
separate, completed change.

### Constants: role, dashboard prefix, and routes

- `const ADMIN_ROLE = "Admin"` — the exact, case-sensitive value from the
  request; only this string grants dashboard access.
- `const DASHBOARD_PREFIX = "/dashboard"` with a helper
  `isDashboardRoute(pathname)` that returns true for `"/dashboard"` or any path
  starting with `"/dashboard/"`. This matches the dashboard shell routes
  (`/dashboard/home`, `/dashboard/users`) and future children.
- Add `home: { href: "/home" }` to the existing `ROUTES` object in
  `constants/routes.ts`, alongside the `login`/`signup` entries. The
  provider redirects to `ROUTES.login.href` and `ROUTES.home.href` rather than
  hard-coded strings.

## Risks / Trade-offs

- **Redirecting to `/home` 404s until the page exists.** → Accepted: the request
  explicitly scopes this change to adding the constant, not the page.
- **Cookie may not be deletable if it is `HttpOnly`.** → The wrapper already reads
  it via `document.cookie`, so it is assumed not `HttpOnly`; if that changes,
  client-side deletion would silently fail and the redirect would still occur.
- **`path=/` deletion may not match a cookie set with another path.** → Assumed
  the cookie is set at the default root path; note the cookie's actual path if
  deletion ever does not take effect.
- **Duplicate cookie parsing with `httpWrapper.ts` could drift.** → Both parse
  the same shape from the cookie named by the same environment variable; a
  follow-up extraction of a shared helper removes the parsing drift.
- **The public cookie name is fixed at build time.** → Next.js inlines
  `NEXT_PUBLIC_ACCESS_COOKIE_NAME` into client bundles. The app must be started
  or built with the desired value in `.env`; changing the value requires a
  restart (dev) or rebuild. If it is unset or empty, the provider treats the
  session as missing.
- **Protected content can flash before the effect redirects.** → Acceptable for
  now; a `loading` gate or `Suspense` boundary can be added later without changing
  the spec.
- **Exact `"Admin"` match is case-sensitive.** → Documented; the cookie must carry
  exactly `"Admin"` for dashboard access.

## Migration Plan

This is an additive change: a new root-level `providers/` folder containing
`providers/auth-provider.tsx`, a small edit to `app/providers.tsx` to wrap
children with the imported `AuthProvider`, and a `home` entry in
`constants/routes.ts`. No existing provider file is moved and no existing
behavior is removed. Rollback is deleting the new folder, unwrapping
`app/providers.tsx`, and removing the `home` entry. No data migration or
dependency changes are required. The existing `NEXT_PUBLIC_ACCESS_COOKIE_NAME`
value from `.env` must be available when the app starts or is built; changing
the cookie name is an environment change that requires restarting or rebuilding
the app.
