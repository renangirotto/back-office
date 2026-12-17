# Tasks

## 1. Add the shared sign-out action to AuthProvider

- [x] 1.1 Extend `AuthContextValue` with `signOut: () => void`. In
  `AuthProvider`, create a `useCallback`-stabilized action that calls the
  existing `clearAccessCookie()`, sets the exposed `session` state to `null`,
  and calls `router.replace(ROUTES.login.href)` in that order. Include the
  action in the context value exposed by `useAuth()` and keep the memoized
  value stable for unchanged `session` and action. Verify with
  `pnpm typecheck` and `pnpm eslint providers/auth-provider.tsx`; inspect that
  the action reuses the configured-name cookie helper and route constant with
  no hard-coded cookie name or destination.

## 2. Bind both existing Sign out buttons to the shared action

- [x] 2.1 In `components/dashboard-sidebar.tsx`, consume `signOut` from
  `useAuth()` and attach it to the existing footer button as
  `onClick={signOut}`. Keep the button's label, `type="button"`,
  `variant="outline"`, and full-width classes unchanged. Verify with
  `pnpm eslint components/dashboard-sidebar.tsx` and inspect the binding.
- [x] 2.2 In `components/account-summary.tsx`, reuse its existing `useAuth()`
  call to read `signOut` and attach it to the existing content-level button.
  Keep the button conditional on `showSignOut` and an existing session, and
  keep its location, label, and default styling unchanged. Verify with
  `pnpm eslint components/account-summary.tsx` and inspect the binding.

## 3. Verify the integrated sign-out flow

- [x] 3.1 Run `pnpm typecheck` and confirm it exits successfully with no
  TypeScript errors across the provider and both button owners.
- [x] 3.2 Run `pnpm lint` and confirm the project passes without introducing
  lint errors or disables.
- [x] 3.3 Format the three modified source files with
  `pnpm prettier --write providers/auth-provider.tsx components/dashboard-sidebar.tsx components/account-summary.tsx`
  and confirm the formatter completes successfully without unrelated files
  being rewritten.
- [x] 3.4 Start `pnpm dev`, confirm the Next.js 16 dev server boots and
  compiles without terminal errors, then stop it. Browser verification and a
  production build are optional and are not required for this change.
- [x] 3.5 Review the final diff and confirm both buttons call the single
  provider action, neither button duplicates cookie deletion or navigation,
  and only the intended provider and button-owner files changed. Verify with
  `git diff --check` and `git diff -- providers/auth-provider.tsx components/dashboard-sidebar.tsx components/account-summary.tsx`.
