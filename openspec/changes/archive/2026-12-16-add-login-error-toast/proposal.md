# Proposal

## Why

When the login service rejects a valid submit, the Login form stops its loading
state but tells the visitor nothing about why sign-in failed. The project uses
shadcn's Base UI toast component, which already supports an error type, so login
failures should surface the service error message in an error toast while
keeping the visitor on the login page.

## What Changes

- Extend the `login-submission` capability with a requirement that a failed
  login request displays a shadcn Base UI toast with type `error` carrying the
  service error message, without redirecting.
- Dispatch that toast from the login mutation's `onError` handler in
  `forms/Login/hooks/useQuery.ts`, using the installed toast manager's
  `toast.add(...)` API with `type: "error"`.
- Reuse the existing `components/ui/toast.tsx` and ensure a single
  app-level `<Toaster />` is mounted so the error toast is rendered. If the
  in-progress `add-signup-registration` change has already mounted it, reuse
  that mount instead of adding another.
- Leave validation, the login service, the HTTP wrapper, success redirects, and
  the loading/disabled submit behavior unchanged.

### Coordination with `add-signup-registration`

The in-progress `add-signup-registration` change also plans signup error toasts
and an app-level `<Toaster />` mount. Both changes share the same shadcn Base UI
toast component and the single mounted provider, so neither should introduce a
second component copy or a second Toaster. This change only owns the login
error path and does not change signup behavior.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `login-submission`: add the requirement that a failed login request shows an
  error toast, while keeping the existing submit, loading, redirect, and
  stay-on-login requirements intact.

## Impact

- `forms/Login/hooks/useQuery.ts`: add an `onError` handler that dispatches the
  error toast with the failed request's error message.
- `components/ui/toast.tsx`: reuse the existing generated component; do not
  regenerate or overwrite it.
- App-level provider/layout boundary: mount `<Toaster />` once if it is not
  already mounted by concurrent work.
- No new runtime packages, API changes, or service behavior changes.
