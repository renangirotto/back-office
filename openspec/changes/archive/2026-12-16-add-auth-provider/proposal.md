# Proposal

## Why

The application has no client-side authentication or authorization boundary. The
access cookie named by `NEXT_PUBLIC_ACCESS_COOKIE_NAME` (configured in `.env`)
already carries the session (token, name, role, `expiration_date`), and
`services/httpWrapper.ts` already validates it before each request, but the UI
itself never reacts to it: any visitor can reach `/dashboard/*`, and an expired
session stays on screen until a request fails. A single AuthProvider wrapping the
app closes that gap by holding the session in React state, re-reading the
configured cookie on every route change, and redirecting when access is invalid.

## What Changes

- Create a new root-level `providers/` folder, importable through the existing
  `@/*` alias as `@/providers/...`, as the home for provider modules.
- Add an `AuthProvider` client component in `providers/auth-provider.tsx` that
  wraps the application and holds the parsed session object from the cookie
  named by `NEXT_PUBLIC_ACCESS_COOKIE_NAME` in React state, exposed to every
  descendant through a React context and a `useAuth()` hook.
- On mount and on every route change (`usePathname`), re-read the
  configured cookie so state cleared by a full page refresh is repopulated.
- Validate the session on route change:
  - Expired `expiration_date` (or an unreadable cookie date) deletes the cookie
    and redirects to `/login`, on every route.
  - A missing cookie on any route other than `/login` or `/signup` redirects to
    `/login`.
  - A valid session on `/dashboard/*` whose `role` is not `"Admin"` redirects
    to `/home`.
- Add a `home` route (`/home`) to `constants/routes.ts` as the redirect
  destination for non-admin users.
- Import `AuthProvider` from `@/providers/auth-provider` and wire it around the
  existing providers in `app/providers.tsx` (which `app/layout.tsx` already
  renders around the whole app).

## Capabilities

### New Capabilities

- `auth-provider`: The client-side authentication provider. Owns the session
  state parsed from the cookie named by `NEXT_PUBLIC_ACCESS_COOKIE_NAME`,
  exposes it through context, and enforces route access (expired session ->
  `/login`, admin-only `/dashboard/*`).

### Modified Capabilities

None.

## Impact

- New root-level `providers/` folder with `providers/auth-provider.tsx`,
  exporting `AuthProvider` and the `useAuth()` hook; wired inside
  `app/providers.tsx`. Existing provider files (`components/theme-provider.tsx`,
  `app/providers.tsx`) are not relocated.
- `constants/routes.ts` gains a `home` entry, and the login, signup, and home
  destinations omit trailing slashes.
- No new dependencies: uses React context, `usePathname`/`useRouter` from
  `next/navigation`, and `document.cookie`.
- Uses the existing public `NEXT_PUBLIC_ACCESS_COOKIE_NAME` environment variable
  for every cookie read and expiry deletion; no cookie name is hard-coded and no
  new environment variable is introduced.
- `services/httpWrapper.ts` is unchanged; it already validates the same cookie
  per request, and this change adds the routing-level gate on top.
- A `/home` page is intentionally NOT created in this change (the user noted it
  does not exist yet); redirecting there will 404 until that page is added.
