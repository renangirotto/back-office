# Proposal

## Why

The dashboard sidebar and the `/home` account summary both display a `Sign out`
button, but neither button has behavior. Visitors therefore cannot end their
browser session or return to the login screen from those controls. The auth
provider already owns access-cookie cleanup for expired sessions, so it is the
right place for one shared sign-out action used by both buttons.

## What Changes

- Add a sign-out action to the auth provider's context, exposed alongside the
  current session through `useAuth()`.
- When invoked, the action deletes the access cookie named by
  `NEXT_PUBLIC_ACCESS_COOKIE_NAME` (configured as `_back-office-access`), clears
  the provider's exposed session state, and redirects to `/login` using
  client-side replacement navigation.
- Wire the dashboard sidebar footer `Sign out` button and the `/home` account
  summary `Sign out` button to that same action.
- Update the auth-provider, dashboard-shell, and account-summary specifications
  so their current "no action yet" expectations become real sign-out behavior.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `auth-provider`: adds the shared, callable sign-out action and extends cookie
  handling requirements to cover deletion on sign-out.
- `dashboard-shell`: the sidebar footer `Sign out` button now performs sign-out
  instead of being inert.
- `account-summary`: the `/home` `Sign out` button now performs sign-out instead
  of being inert.

## Impact

- `providers/auth-provider.tsx`: extends the auth context value with the
  sign-out action, reuses the existing configured-cookie deletion helper, clears
  the in-memory session, and navigates to the shared login route.
- `components/dashboard-sidebar.tsx`: the sidebar footer button invokes the
  auth-provider action. This is the component that renders the button; the
  generic `components/ui/sidebar.tsx` primitives do not contain a sign-out
  control.
- `components/account-summary.tsx`: the `/home` content button invokes the same
  auth-provider action. `app/home/page.tsx` renders this component and remains a
  Server Component.
- No new dependencies, API calls, routes, or server-side token revocation. This
  is a client-side sign-out: the cookie and exposed session are cleared, while
  the previously issued token is not invalidated on the backend.
