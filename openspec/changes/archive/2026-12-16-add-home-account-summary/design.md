# Design

## Context

See [proposal.md](./proposal.md) for the motivation and the two capability
deltas under `specs/` for required behavior.

Both target page files are currently Server Components returning a placeholder
word. The root layout wraps every route in `Providers`, which includes the
client-side `AuthProvider`, so `useAuth()` is available beneath it. The provider
exposes a `session` with type `BackOfficeAccessCookie`, including `name` and
`role`. It initializes that session to `null` and populates it from the
configured access cookie after mounting; it also handles missing and expired
session redirects. The cookie is currently named `_back-office-access`, but its
name is environment-configured and must not be hardcoded in the pages.

The dashboard layout renders `SidebarProvider`, the sidebar, and a
`SidebarInset` containing a 4rem-high header (`h-16`) followed by the route
children. `SidebarInset` is already a full-width flex column. The existing
shadcn `Button` applies the `default` variant when `variant` is omitted. The
project has no automated test framework.

## Goals / Non-Goals

**Goals:**

- Share one session-driven summary implementation between both pages while
  keeping each page's button choice explicit.
- Fill the content region of each route without changing the sidebar, header,
  or their scrolling behavior.
- Reuse the existing auth provider, session type, and button component.

**Non-Goals:**

- Changing the auth provider, cookie name/reading, session shape, redirects, or
  authorization rules.
- Implementing sign-out, adding an auth action, or wiring the existing sidebar
  footer button.
- Changing the dashboard layout, sidebar, routes, APIs, or dependencies.
- Introducing a test framework or a new data request.

## Decisions

### 1. Put the hook-driven UI in one shared Client Component

Create `components/account-summary.tsx` as a Client Component. It calls
`useAuth()` to read `session`, derives the displayed first name and role, and
renders the summary. Each target page remains a Server Component that renders
this shared component: `app/home/page.tsx` enables the content-level button,
and `app/dashboard/home/page.tsx` does not.

This keeps the duplicated markup and derivation in one place while still
letting each page state whether it includes the button. The summary consumes
the session already exposed by the auth provider instead of reading
`document.cookie`, duplicating the configured cookie lookup, or requesting the
data again. The auth provider and session type remain unchanged.

**Alternative considered:** Make both page files Client Components and repeat
the hook and markup. Rejected because the pages would duplicate behavior and
the two versions could drift.

### 2. Show summary content only when the provider has a session

The auth provider's session is empty during server rendering and the first
client render, then populated after mount. The shared component always renders
its layout container, but renders the heading, role sentence, and optional
button only when `session` exists. It does not substitute a blank name or treat
a missing role as member access. The existing provider continues to redirect
when the session is missing or expired.

This preserves hydration consistency and prevents a flash of a placeholder or
incorrect member message before the real session is known.

### 3. Derive the exact copy without HTML-string injection

Build `first_name` by trimming `session.name` and taking the first token from
splitting on `/\s+/`. Render the greeting as normal JSX inside a literal `<h1>`
so the result is `Hello, <first_name>.` with only the first token.

Treat `session.role` as admin only when it strictly equals `"admin"`, matching
the auth provider's existing check. Every other value selects member. Render the
sentences as JSX text around a real `<strong>` element:

```tsx
<h1>Hello, {firstName}.</h1>
<p>
  This is a <strong>{isAdmin ? "admin" : "member"}</strong> access role.
</p>
```

This keeps the requested punctuation and the existing "a admin" / "a member"
wording exact, makes only the role word bold and semantic, and avoids
`dangerouslySetInnerHTML`.

### 4. Fill each route's available area with `min-height`, not fixed height

The shared component owns a full-width flex column with centered items,
centered text, and padding. Each page supplies only the sizing class needed by
its shell:

- `/home` uses `min-h-svh` on the summary container. There is no dashboard
  header on this route, so the container fills the standalone viewport width
  and height and centers the content within it.
- `/dashboard/home` uses
  `min-h-[calc(100svh-4rem)] flex-1` on the summary container. The `4rem`
  matches the existing `h-16` header, so the header plus this minimum equals the
  viewport instead of exceeding it by a header height. `flex-1` also fills any
  remaining space if the inset grows, and `p-6` keeps content off the edges.

Use `min-height` rather than a fixed height: on a very short viewport or with
larger text, the container can grow and the existing page scroll remains
available instead of clipping the summary. Do not add `overflow-hidden` or a
new scroll container. The sidebar keeps its current `h-svh` behavior, and the
dashboard shell is not restructured to create a second scroll area.

**Alternative considered:** Put `h-screen` or `min-h-screen` on the dashboard
page. Rejected because adding the header's height on top produces an extra
screenful of overflow and a scrollbar. **Alternative considered:** Modify the
shared dashboard layout to own a scrollable content pane. Rejected because it
changes sidebar behavior beyond this UI change.

### 5. Render a default-variant placeholder button only on `/home`

When enabled for `/home`, render an existing shadcn `Button` below the role
sentence with the exact label `Sign out`, `type="button"`, and no `variant`
prop. Omitting `variant` is intentional: the component then applies its existing
`default` variant. Do not pass another variant or restyle the default button.

The button has no click handler, and the auth provider does not expose a
sign-out action in this change. Activating it therefore leaves the route and
session unchanged, consistent with the existing dashboard sidebar placeholder.
The sidebar's own footer button stays untouched.

**Alternative considered:** Clear the access cookie and redirect from the new
button. Rejected because the request specifies the button's presentation, not
sign-out behavior, and doing so would expand the auth contract and acceptance
scope. A separate sign-out change can add real behavior to both buttons and
update these expectations together.

## Risks / Trade-offs

- The dashboard height calculation is coupled to the header's `h-16` (4rem)
  class. → Keep the calculation beside the page that uses it, note the
  relationship in a code comment, and recheck the page if the header height
  changes.
- The auth provider initially has no session even for a valid visitor. → Render
  only the empty centered container until `session` exists; do not show role
  fallback copy or the button early.
- A no-op `Sign out` button can look actionable but produce no result. →
  Document it as a placeholder in this change, leave it enabled to match the
  existing sidebar control, and keep real sign-out behavior out of scope.
- The layout requirements are visual and there is no test harness for computed
  size, centering, or scroll. → Run the project's typecheck, lint, format, and
  dev-boot checks during implementation; also inspect both routes at desktop
  and narrow viewports when browser verification is available, including the
  sidebar-open state.
- `svh` units target modern browsers. → The project already uses `min-h-svh` in
  its root page and sidebar provider, so this uses the established viewport
  strategy.

## Migration Plan

This is a code-only UI change with no data, API, or dependency migration.
Deploying it replaces the two placeholder pages and adds one shared component.
To roll back, delete the shared component and restore the two placeholder page
bodies; the auth provider, dashboard layout, and sidebar need no rollback
steps.
