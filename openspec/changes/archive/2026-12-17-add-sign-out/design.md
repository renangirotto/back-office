# Design

## Context

See [proposal.md](./proposal.md) for the motivation and
[the auth-provider delta](./specs/auth-provider/spec.md),
[the dashboard-shell delta](./specs/dashboard-shell/spec.md), and
[the account-summary delta](./specs/account-summary/spec.md) for the required
behavior.

`providers/auth-provider.tsx` is already a Client Component mounted above every
route by `app/providers.tsx`. It owns the parsed `session`, has `useRouter()` and
the existing `ROUTES.login.href` (`/login`) available, and already contains
`clearAccessCookie()`. That helper uses the configured cookie name
(`NEXT_PUBLIC_ACCESS_COOKIE_NAME`, set to `_back-office-access`) and deletes it
with `Max-Age=0; path=/`, matching the path used by login and signup when they
write the cookie. `useAuth()` throws outside the provider and returns the
context value inside it.

The controls named in the request are rendered by child components:

- `components/dashboard-sidebar.tsx` contains the footer button, while
  `components/ui/sidebar.tsx` is the generic sidebar primitive library and has
  no sign-out control.
- `components/account-summary.tsx` contains the `/home` button. `app/home/page.tsx`
  is a Server Component that renders `<AccountSummary showSignOut ... />` and
  does not own the button.

Both button owners are Client Components beneath `AuthProvider`, so both can
consume the same action from `useAuth()`.

The only persisted authentication data is the access cookie. The only
in-memory authentication data is the provider's `session` state; the project
does not store auth data in local or session storage. TanStack Query currently
holds only login/signup mutation state, not a cache of session or protected
data.

## Goals / Non-Goals

**Goals:**

- One provider-owned, reusable sign-out action with no prop drilling or
  filesystem navigation.
- Clear the cookie, state, and route in an order that works with the existing
  route-guard effect and cannot bounce the visitor back from `/login`.
- Preserve existing button labels, styling, layout, and unrelated cookies.

**Non-Goals:**

- A logout API, server-side token revocation, or token refresh.
- Clearing unrelated cookies, theme state, or the TanStack Query cache.
- A confirmation dialog, loading state, error state, or new UI.
- Changing the route guard, cookie format, cookie lifetime, or login/signup
  behavior.
- Adding a dependency or automated test framework.

## Decisions

### 1. Add `signOut` to the existing auth context

Extend `AuthContextValue` with `signOut: () => void` and include the function in
the value returned by `AuthProvider`. Consumers call
`const { signOut } = useAuth()` and invoke it from the button's `onClick`.
The action is synchronous because every step is local browser work.

Keep the existing `useAuth()` access path rather than export a second hook or a
module-level navigation function. The action needs the provider's `setSession`
and `router`, so defining it inside `AuthProvider` is the direct way to share
that closure. Using `useCallback` with `router` as its dependency keeps the
function stable across provider renders. A context value memoized from
`session` and `signOut` also prevents unrelated provider renders from
re-notifying consumers.

The name `signOut` follows the project's camelCase function convention; the
feature requested as "SignOut" is the action, not a new component or service.

**Alternative considered:** Have each button clear `document.cookie` and call
`router.replace` itself. Rejected because cookie rules and navigation would be
duplicated and could drift between the two controls.

**Alternative considered:** Export a standalone `useSignOut()` hook. Rejected
because it would add a second public API for the same provider value without
providing reuse outside components already using `useAuth()`.

### 2. Implement the action with the existing cleanup and navigation primitives

Inside `AuthProvider`, the action has three synchronous effects:

```ts
const signOut = useCallback(() => {
  clearAccessCookie()
  setSession(null)
  router.replace(ROUTES.login.href)
}, [router])
```

- Reuse `clearAccessCookie()` rather than duplicate cookie strings. It already
  resolves the cookie name from `NEXT_PUBLIC_ACCESS_COOKIE_NAME`, targets root
  path `/`, and does nothing when the variable is empty. No cookie library is
  installed and none is needed.
- Set the same `session` state that `useAuth()` exposes to `null`; do not write a
  sentinel or leave the previous user's values readable through context.
- Use `router.replace()` from `next/navigation`, already used by the provider,
  to move to `ROUTES.login.href`. The installed Next.js 16 documentation
  defines `replace` as a client-side navigation that does not add a browser
  history entry. This mirrors the existing auth redirects and avoids leaving
  the signed-out route as a new back-button destination. It does not call
  `router.refresh()` or make a network request.

The cookie is deleted before navigation. The existing effect runs when the
pathname changes to `/login`, reads no access cookie, sees an auth route, and
allows the visitor to stay there. If the cookie name is unset or the cookie is
already absent, the cleanup helper is a no-op and the action still clears state
and navigates. Repeated invocations are safe for the same reason.

No `useEffect` is added for sign-out. The action is an explicit user event, so
there is no reason to observe state and perform a delayed redirect that could
also fire during normal session population.

**Alternative considered:** `window.location.replace("/login")`. It would force
a full document reload and discard more in-memory state, but it is heavier and
inconsistent with the provider's existing client-side redirects. The only auth
state to discard is `session`, which is cleared explicitly, and the cookie is
already gone before navigation.

### 3. Wire the owners of the two existing buttons

- In `components/dashboard-sidebar.tsx`, read `signOut` from `useAuth()` and pass
  it to the existing footer button as `onClick={signOut}`. Keep its label,
  `type="button"`, `variant="outline"`, and full-width classes.
- In `components/account-summary.tsx`, read `signOut` from the existing
  `useAuth()` call and attach it to the existing button. Keep the button's
  location, label, and default styling, and keep it conditional on
  `showSignOut` and an existing session.

The buttons themselves provide the click semantics; the provider exposes no
global event listener. The `/home` button disappears once `session` becomes
`null`, while the sidebar may remain visible briefly until the route changes.
Neither behavior requires an additional loading flag because the action is
synchronous and idempotent.

`app/home/page.tsx` and `components/ui/sidebar.tsx` need no edits. The former
continues to choose whether the shared summary includes the button; the latter
continues to provide generic sidebar primitives.

### 4. Leave other browser data alone

Reusing `clearAccessCookie()` deletes only the configured access cookie. The
sidebar's `sidebar_state` preference and other cookies are unrelated and remain
untouched. Theme state is also unrelated.

TanStack Query is not asked to clear its cache. There are currently no protected
query results stored there; clearing the app-wide cache would be a broader
behavior change with no auth data to remove today. If protected query data is
added later, a dedicated query-cache cleanup should be evaluated as part of
that work. The provider's session state is the "related data" removed now.

### 5. Keep the existing route guard as the backstop

The provider's existing effect still re-reads the cookie on every pathname
change and redirects a missing session away from protected routes. Sign-out
does not duplicate that rule or introduce a second redirect mechanism. After
the cookie is deleted, navigating back to a protected history entry is caught
by the missing-session branch and returns the visitor to `/login`.

## Risks / Trade-offs

- **Client-side sign-out does not revoke the token on the server.** A copied
  token could remain usable until its existing expiry. → Accepted and documented
  scope; calling a backend logout/revocation endpoint would be a separate
  capability. This change removes the browser's stored session and stops the
  UI from using it.
- **Successful deletion depends on the cookie's identity attributes.** The
  helper matches the cookie's name and root path, which are the same ones login
  and signup write. If the cookie scope changes later, the shared helper must
  change with it. → Reusing the helper keeps write and delete details in the
  same codebase and avoids a second hard-coded cookie name.
- **A full reload is not performed.** Unrelated in-memory application state and
  cached non-auth data are not discarded. → The auth session itself is cleared
  before navigation, and no protected query data exists today. A future cache
  containing protected data must be cleared explicitly.
- **The sidebar remains visible briefly after its button is clicked.** →
  Navigation is synchronous client work and unmounts the dashboard promptly;
  clearing the cookie before navigation prevents the landing guard from
  rejecting `/login`.
- **There is no automated test framework.** → Implementation verification uses
  the project's typecheck, lint, format, and dev-boot checks plus static review
  of both button bindings; browser verification is optional per project
  guidance.

## Migration Plan

This is a code-only, backward-compatible addition to the context value. Deploy
the provider action and both button bindings together. No data, API, dependency,
or route migration is required. To roll back, remove the `signOut` binding from
both buttons and then remove the action from the auth context; restore the
placeholder behavior in the dashboard-shell and account-summary specs. No
existing cookie or stored user data needs cleanup as part of rollback.
