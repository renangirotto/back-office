# Tasks

## 1. Routes constant

- [x] 1.1 Add `home: { href: "/home" }` to the `ROUTES` object in
  `constants/routes.ts`, keeping the existing `login` and `signup` entries;
  verify the file still exports `ROUTES` and `ROUTES.home.href` is `/home`.

## 2. Providers folder and AuthProvider scaffold

- [x] 2.1 Create the root-level `providers/` folder and confirm the `@/*` alias
  in `tsconfig.json` maps to the repo root, so `@/providers/auth-provider`
  resolves to that folder.
- [x] 2.2 Create `providers/auth-provider.tsx` with `"use client"`, import the
  `BackOfficeAccessCookie` type from `@/services/httpWrapper`, and define the
  `AuthContext`, `AuthProvider`, and `useAuth` exports; verify
  `@/providers/auth-provider` resolves and `pnpm typecheck` passes.
- [x] 2.3 Define `ADMIN_ROLE = "Admin"`, `DASHBOARD_PREFIX = "/dashboard"`, and an
  `isDashboardRoute(pathname)` helper that returns true for `/dashboard` and
  `/dashboard/*`; verify `pnpm typecheck` passes.

## 3. Cookie read and delete helpers

- [x] 3.1 Resolve the cookie name from
  `process.env.NEXT_PUBLIC_ACCESS_COOKIE_NAME` with no hard-coded fallback, and
  implement `readAccessCookie()` to find the `${cookieName}=` entry in
  `document.cookie`, `decodeURIComponent`-decode and `JSON.parse` it, and return
  the parsed object or `null` when the configured name is unset or empty, or the
  cookie is missing or unparseable; verify no fixed cookie name is used and
  `pnpm typecheck` passes.
- [x] 3.2 Implement `clearAccessCookie()` to delete the configured cookie by
  assigning `${cookieName}=; Max-Age=0; path=/` to `document.cookie`, using the
  same environment-derived name as `readAccessCookie()`; verify `pnpm typecheck`
  passes.

## 4. Session state and context

- [x] 4.1 Hold `{ session }` in React state
  (`useState<BackOfficeAccessCookie | null>(null)`) and provide it through
  `AuthContext.Provider`; have `useAuth()` read the context and throw when used
  outside `AuthProvider`; verify `pnpm typecheck` passes.

## 5. Route-change validation

- [x] 5.1 In a `useEffect` keyed on `pathname`, read the cookie and set the
  session state on mount and every route change so a state cleared by a full
  refresh is repopulated; verify `pnpm typecheck` passes.
- [x] 5.2 Expired branch: when the cookie is present and `expiration_date` is not
  in the future (or unparseable), call `clearAccessCookie()`, clear session
  state, and `router.replace(ROUTES.login.href)` on any route; verify
  `pnpm typecheck` passes.
- [x] 5.3 Missing-cookie branch: ignore a missing cookie only on `/login` and
  `/signup` (normalizing trailing slashes); on every other route,
  `router.replace(ROUTES.login.href)`; verify `pnpm typecheck` passes.
- [x] 5.4 Role branch: when a valid session exists, the pathname is a dashboard
  route, and `role !== ADMIN_ROLE`, `router.replace(ROUTES.home.href)`; verify
  `pnpm typecheck` passes.
- [x] 5.5 Skip a redirect when its destination equals the current `pathname`;
  verify `pnpm typecheck` passes.

## 6. Wiring

- [x] 6.1 Import `AuthProvider` from `@/providers/auth-provider` in
  `app/providers.tsx` and wrap it around `{children}` inside
  `QueryClientProvider`; verify the app renders through the provider and
  `pnpm typecheck` passes.

## 7. Integration verification

- [x] 7.1 Run `pnpm typecheck` and verify it passes with no new errors.
- [x] 7.2 Run `pnpm lint` on `providers/auth-provider.tsx` and
  `app/providers.tsx` and verify it passes.
- [x] 7.3 Run `pnpm format` on the changed files and verify formatting applies
  cleanly.
- [x] 7.4 Run `pnpm dev` and confirm the app boots and compiles without errors,
  then stop it.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
