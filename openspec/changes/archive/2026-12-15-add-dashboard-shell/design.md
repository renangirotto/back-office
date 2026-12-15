# Design

## Context

See [proposal.md](./proposal.md) for the motivation and
[specs/dashboard-shell/spec.md](./specs/dashboard-shell/spec.md) for the required
behavior.

The application uses Next.js 16.4.6 with the App Router, no `src` directory, and
a root layout that provides the theme and fonts. The shadcn/ui project is
configured for the Base UI primitive library with the `base-rhea` style and
Lucide icons. `button`, `card`, `field`, `input`, `label`, and `separator` are
already installed; the shadcn sidebar and several of its dependencies are not.
There is no automated test setup in the project.

## Goals / Non-Goals

**Goals:**

- Add the dashboard section through nested App Router segments, with one shared
  layout and explicit `/dashboard/home` and `/dashboard/users` pages.
- Build the navigation from shadcn/ui Sidebar primitives and Lucide icons
  without introducing custom navigation components.
- Include a placeholder `Sign out` button in the sidebar footer without
  implementing sign-out behavior.
- Keep the change additive: the existing root page, theme, and installed
  components remain intact.

**Non-Goals:**

- Home or Users feature content, data fetching, forms, or API work.
- Sign-out behavior, authentication, authorization, or role-based access control.
- Custom sidebar behavior, new design tokens, or changes to the theme.
- Automated tests, since the project has no test framework yet.

## Decisions

### Nested dashboard segment with a canonical Home URL

Use this route structure:

```text
app/dashboard/
  layout.tsx       shared dashboard shell
  page.tsx         redirect to /dashboard/home
  home/page.tsx    empty Home page
  users/page.tsx   empty Users page
```

The layout wraps both child pages so navigating between Home and Users preserves
the shell. The `/dashboard` page exists only to redirect to `/dashboard/home`
with Next.js's `redirect` helper, giving the section a single canonical entry
point. Rendering Home content directly at `/dashboard` was rejected because the
requested child routes make `/dashboard/home` the explicit Home destination.

The child page components return no page content. They remain separate files so
future feature work can be added under each route without changing the shell.
No empty-state illustration, heading, card, or loading placeholder is added,
since those would make the pages non-empty.

### Shell composition and responsive navigation

`app/dashboard/layout.tsx` stays a Server Component and composes the sidebar
provider around the route children. The identifying navigation lives in a
dedicated Client Component, `components/dashboard-sidebar.tsx`, because active
route detection uses `usePathname` and the shadcn sidebar primitives are Client
Components.

The shell uses `SidebarProvider` with shadcn's `Sidebar` and `SidebarInset`. A
minimal header containing `SidebarTrigger` sits in the inset area. The trigger
is part of the shared shell, not page content, and ensures the sidebar can be
opened on mobile viewports where shadcn presents it as a closed sheet. No other
header content is added.

Use shadcn's default sidebar behavior instead of custom open/closed state or
collapse logic. Its existing provider handles desktop toggling, mobile behavior,
and persisted sidebar state.

### Sidebar items and links

Define the two items in one ordered collection: Home first, with Lucide's
`House` icon and `/dashboard/home`; Users second, with Lucide's `Users` icon and
`/dashboard/users`. Render them through `SidebarMenu`, `SidebarMenuItem`, and
`SidebarMenuButton` so the shell uses the component library's styling and active
states. Icons are passed as component values and receive their sizing from the
sidebar styles rather than manual size classes.

Each menu button renders a Next.js `Link` so navigation uses client-side
routing and prefetching. Because this project uses the Base UI base, pass the
Link through the `render` prop rather than the Radix-specific `asChild` prop.
The current route is determined with `usePathname`, matching the item's path
exactly or as a parent segment. The matching button receives shadcn's active
state and `aria-current="page"`; the other item remains inactive.

### Sidebar footer sign-out placeholder

Add a `Sign out` button inside shadcn's `SidebarFooter`, below `SidebarContent`.
Use the existing `Button` component with the `outline` variant and `w-full` so
it spans the footer's available width. Set `type="button"` and leave it without
a click handler; sign-out behavior belongs to a later change. Keeping the button
outside `SidebarMenu` preserves the exactly-two-navigation-items requirement.

### Install shadcn components through the CLI

Add the sidebar with `npx shadcn@latest add sidebar`, matching the npm-based
project and its README. Let the CLI add the missing supporting components and
imports instead of copying registry source by hand. Do not use `--overwrite`;
review generated files and preserve the existing `button`, `input`, and
`separator` components if the CLI resolves them as dependencies.

A dry run currently reports five new files (`sidebar`, `sheet`, `skeleton`,
`tooltip`, and the mobile hook) while skipping `button`, `input`, and `separator`
as identical. It also lists `cn`, which is already a project dependency.
Recheck the dry run during implementation and review any package or lockfile
changes before accepting them.

### Verification

Use the project's `typecheck` and `lint` scripts, then manually verify the
redirect, both child routes, sidebar navigation, active states, icons, mobile
trigger, the footer Sign out button, and the absence of page-specific content in
a browser. No test framework is introduced for this shell.

## Risks / Trade-offs

- Adding the sidebar may propose changes to already-installed shadcn components.
  → Do not overwrite them; accept only new dependency files and review the
  resulting diff.
- Base UI components do not support Radix's `asChild` pattern.
  → Use the `render` prop for the Next.js link and verify the rendered anchors.
- Prefix-only active matching could highlight an item for an unrelated route.
  → Match exact paths or child segments bounded by a slash.
- The sidebar is presented as a closed sheet on mobile.
  → Keep the `SidebarTrigger` in the shell header.
- The dashboard has no access control in this change.
  → Keep the pages empty and add authentication and authorization in a separate
  change before exposing any data or actions.
- The Sign out button has no behavior in this change.
  → It is intentionally a placeholder; wire it to sign-out behavior in a separate
  authentication change.

## Migration Plan

This is an additive route and UI change with no data migration or feature flag.
Deploying it exposes only the empty dashboard pages. To roll back, remove the new
dashboard route files and sidebar component, and remove any shadcn components
that are no longer used.
