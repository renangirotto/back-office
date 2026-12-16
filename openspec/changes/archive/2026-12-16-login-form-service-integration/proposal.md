# Proposal

## Why

The login form validates its fields but does nothing on submit: its `onSubmit`
is a placeholder, so a valid email and password never reach the login service
and a signed-in user is never sent anywhere. The app needs the login form to
actually authenticate and route the visitor to the right destination by role.

## What Changes

- Add a TanStack Query hook at `forms/Login/hooks/useQuery.ts` that consumes
  `PostLogin` from `@/services/login`, passing the form's `{ email, password }`
  as its argument.
- Wire the login form submit to that hook: a valid submit calls the login
  request, and the submit button shows a loading state and is disabled while the
  request is in flight to prevent a double submission.
- On success, redirect by the returned role: `"admin"` → `/dashboard/users`, any
  other role → `/home`. On failure, stay on the login page.
- Add `dashboard.home` (`/dashboard/home`) and `dashboard.users`
  (`/dashboard/users`) destinations to `constants/routes.ts`.
- Guard `/login` and `/signup` against authenticated visitors: when a valid
  access cookie is present, navigating to either route redirects to the
  session's landing route — `/dashboard/users` for `"admin"`, otherwise
  `/home` — without clearing the session (logout is not implemented yet).

## Capabilities

### New Capabilities

- `login-submission`: the login form's client-side submit flow — sending the
  email and password to the login service through a TanStack Query hook, showing
  a loading and disabled submit button while the request runs, and redirecting
  by the returned role — plus the dashboard route constants that flow depends
  on.

### Modified Capabilities

- `auth-provider`: a visitor with a valid session is redirected away from
  `/login` and `/signup` to the role's landing route, and the "no role
  restriction outside the dashboard" rule is narrowed so it does not contradict
  that redirect. `/dashboard/*` itself remains admin-only.

## Impact

- `forms/Login/hooks/useQuery.ts`: new TanStack Query hook.
- `forms/Login/hooks/useForm.ts`: wire submit to the hook and expose pending state.
- `forms/Login/index.tsx`: loading/disabled submit button.
- `constants/routes.ts`: add `dashboard` destinations.
- `providers/auth-provider.tsx`: authenticated guard on `/login` and `/signup`.
- No new dependencies: `@tanstack/react-query` is already installed and the
  `QueryClientProvider` already wraps the app in `app/providers.tsx`.
