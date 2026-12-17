# Design

## Context

See [proposal.md](./proposal.md) for the motivation and
[the theme-toggle delta](./specs/theme-toggle/spec.md) for required behavior.

The theme infrastructure already exists and matches the shadcn Next.js guide:

- `components/theme-provider.tsx` is a `"use client"` wrapper around
  `next-themes` (`^0.4.6`) configured with `attribute="class"`,
  `defaultTheme="system"`, `enableSystem`, and `disableTransitionOnChange`. It
  also owns an existing `d` hotkey (`ThemeHotkey`) that flips between the
  resolved light and dark themes.
- `app/layout.tsx` is a Server Component that renders `<html lang="en"
  suppressHydrationWarning>`, imports the fonts and global CSS, and wraps every
  route in `<ThemeProvider><Providers>{children}</Providers></ThemeProvider>`
  followed by `<Toaster />`.
- `app/globals.css` declares `@custom-variant dark (&:is(.dark *))`, light
  tokens on `:root`, dark tokens on `.dark`, and applies
  `bg-background text-foreground` to `body`. `next-themes` therefore only needs
  to put `dark` on `<html>` for the existing semantic-token classes to switch
  palettes.
- `next-themes`, `lucide-react` (`^1.92.0`), and `@base-ui/react` (`^1.9.0`)
  are already dependencies. No package install is required.

Routing and layouts:

- There is one root layout plus a nested `app/dashboard/layout.tsx`. A single
  toggle rendered in the root layout reaches every page: `/`, `/home`, `/login`,
  `/signup`, `/dashboard/home`, and `/dashboard/users`. `/dashboard` redirects
  to `/dashboard/home`.
- The dashboard layout renders `<SidebarProvider>`, `DashboardSidebar`, and
  `SidebarInset` with a `<header className="flex h-16 shrink-0 items-center gap-2 px-4">`
  that currently contains only a `SidebarTrigger` on the left. Its right side
  is empty.
- Public pages center a `max-w-sm` form inside a viewport-height container with
  generous padding, so the top-right corner is empty there as well.

UI kit constraints:

- `components.json` selects the `base-rhea` style on the **Base UI** base
  (`@base-ui/react`). `components/ui/button.tsx` wraps the Base UI button with
  cva variants; `size="icon"` is `size-8` (32 px).
- The installed UI kit has no dropdown-menu component, so the shadcn
  `ModeToggle` cannot be copied verbatim yet.
- Base UI triggers compose with the `render` prop rather than Radix's
  `asChild`. Existing examples in this repo include
  `DrawerTrigger render={<Button type="button" />}` in
  `app/dashboard/users/page.tsx` and `SidebarMenuButton render={<Link … />}` in
  `components/dashboard-sidebar.tsx`.
- The shadcn guide's `ModeToggle` (fetched from
  `https://ui.shadcn.com/docs/dark-mode/next#add-a-mode-toggle`) uses a
  `Button variant="outline" size="icon"` with Sun and Moon icons, an
  `sr-only` `Toggle theme` label, and a `DropdownMenu` with `Light`, `Dark`, and
  `System` items calling `setTheme()`.

## Goals / Non-Goals

**Goals:**

- Reproduce the shadcn `ModeToggle` behavior and markup using the repo's Base
  UI primitives and existing `next-themes` provider.
- Render the toggle once from shared layout code, in the top-right corner of
  every route, without touching individual pages.
- Use the shadcn CLI to add the missing dropdown-menu primitive in the
  project's configured style.
- Preserve existing theming, the `d` hotkey, tokens, and layout behavior.

**Non-Goals:**

- New palettes, tokens, fonts, animations, or a redesign of any page.
- A second theme provider, new React context, or custom localStorage code.
- Changing the dashboard layout, page components, routes, or auth flow.
- Adding a selected-state checkmark or icons to the menu (the referenced
  example has none), or a "reload" helper for system-theme edge cases.
- Adding dependencies, tests, or automated browser checks.

## Decisions

### 1. Generate the shadcn dropdown-menu primitive in the project's Base UI style

The current UI kit lacks `components/ui/dropdown-menu.tsx`, which the shadcn
`ModeToggle` imports. Add it with the project's package runner and shadcn CLI:

```bash
pnpm dlx shadcn@latest add dropdown-menu
```

A dry run in this repo reports one new file (`components/ui/dropdown-menu.tsx`)
and no new third-party packages. The CLI resolves the configured `base-rhea`
style; `--view` shows it generates the Base UI `Menu` wrapper with
`DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`
(and supporting submenus), using `cn` from `cn` and real lucide icon imports
(`ChevronRightIcon`, `CheckIcon`) rather than placeholder paths. The generated
file is client code (`"use client"`) and becomes the single owner of menu
styling and accessibility behavior.

**Alternative considered:** hand-write only the four menu exports. Rejected:
the CLI generation keeps the `base-rhea` styles, Base UI wiring, and portal
layers consistent with the rest of `components/ui`, and avoids inventing
custom menu markup (against the shadcn skill rules). Hand-written registry
files would also drift from future CLI updates.

### 2. Create `components/mode-toggle.tsx` following the shadcn example, adapted to Base UI

The component is a `"use client"` module exporting `ModeToggle`. It imports
`useTheme` from `next-themes`, `Moon` and `Sun` from `lucide-react`, `Button`
from `@/components/ui/button`, and the dropdown parts from
`@/components/ui/dropdown-menu`. It destructures only `setTheme` from
`useTheme()`.

Structure to implement:

```tsx
<DropdownMenu>
  <DropdownMenuTrigger render={<Button variant="outline" size="icon" className="relative" />}>
    <Sun
      aria-hidden="true"
      className="size-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90"
    />
    <Moon
      aria-hidden="true"
      className="absolute size-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0"
    />
    <span className="sr-only">Toggle theme</span>
  </DropdownMenuTrigger>
  <DropdownMenuContent align="end">
    <DropdownMenuItem onClick={() => setTheme("light")}>Light</DropdownMenuItem>
    <DropdownMenuItem onClick={() => setTheme("dark")}>Dark</DropdownMenuItem>
    <DropdownMenuItem onClick={() => setTheme("system")}>System</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

Key points:

- **Base UI trigger API.** Replace the guide's `<DropdownMenuTrigger asChild>`
  with `render={<Button ... />}`. Base UI does not support Radix `asChild`;
  copying that prop would fail typechecking or drop the trigger semantics.
  Children stay inside `DropdownMenuTrigger` exactly as in the example.
- **Icons and accessible name.** Keep the Sun/Moon icon pair, sizing/rotation
  transition classes, and `sr-only` text from the guide. Add
  `aria-hidden="true"` to the decorative icons, matching existing icon usage in
  this codebase; the `sr-only` text remains the trigger's accessible name
  (`Toggle theme`). The `relative` class on the button anchors the absolutely
  positioned Moon icon without changing its flex-centered placement.
- **Theme selection only.** Each `DropdownMenuItem`'s `onClick` calls
  `setTheme("light" | "dark" | "system")`; no local state or navigation. Base UI
  Menu handles keyboard navigation, focus, dismissal, and closing after a
  choice. `align="end"` opens the menu against the trigger's right edge, which
  is appropriate for a right-corner control.
- **No hydration-sensitive theme read.** `ModeToggle` does not read `theme` or
  `resolvedTheme`, so its first client render matches the server markup. The
  icon swap is purely CSS: `next-themes` toggles `dark` on `<html>`, which
  activates the `dark:` utilities on the icons (the
  `@custom-variant dark (&:is(.dark *))` rule matches descendants of the
  `html.dark` element). This also makes System resolve correctly because
  `next-themes` sets the class to the resolved theme.
- Do not copy the guide's unused `import * as React from "react"`; this project's
  JSX transform does not need it and lint would flag the unused import.

**Alternative considered:** a simple two-state button toggling light/dark only.
Rejected because the referenced shadcn implementation exposes Light, Dark, and
System through a dropdown; following it also supports the existing
`defaultTheme="system"`/`enableSystem` configuration.

### 3. Mount the toggle once in the root layout as a fixed top-right control

In `app/layout.tsx`, import `ModeToggle` and render it in a fixed wrapper inside
`ThemeProvider` and alongside the existing providers:

```tsx
<ThemeProvider>
  <Providers>{children}</Providers>
  <div className="fixed top-4 right-4 z-40">
    <ModeToggle />
  </div>
</ThemeProvider>
<Toaster />
```

- **Single mount covers every route.** Every page is wrapped by the root
  layout; no per-page or per-route detection is needed, and future pages
  automatically get the toggle. The root layout stays a Server Component — it
  only imports a client component, as it already does for `ThemeProvider`.
- **Top-right placement.** `fixed top-4 right-4` pins the control to the
  viewport's top-right corner with a 1rem inset, even while content scrolls.
  `z-40` keeps it above ordinary content and the sidebar (`z-10`) but below the
  existing floating primitives, which all use `z-50` (dialog, sheet, drawer,
  tooltip, toast, and the generated dropdown menu portal). The dropdown itself
  is portaled at `z-50`, so its menu opens above the wrapper.
- **Fits the dashboard header.** The dashboard header is 64 px tall with `px-4`
  (16 px) horizontal padding; its right side is currently empty. A 32 px
  `size="icon"` button at `top-4 right-4` sits exactly centered in that header
  and aligns with its right padding. Dashboard page content begins below the
  header, so the toggle does not overlap the header controls or the Users page
  action at rest. Public pages have no top bar and their centered `max-w-sm`
  content leaves the corner clear.
- **No dashboard layout edit.** Mounting in the dashboard header would require
  a second mount plus a way to hide the root-level one on dashboard routes
  (a pathname-aware client wrapper or a route-group restructure moving four
  pages). Since the root-level control already lands visually inside the
  dashboard header area, those alternatives add complexity without a
  behavioral benefit.
- **Keep existing arrangement.** Do not move `Toaster`, alter `ThemeProvider`
  props, or change `app/globals.css`. `Toaster` stays outside the provider as
  today.

**Alternative considered:** adding `ModeToggle` to each page or to a new route
group layout. Rejected: per-page additions are easy to miss and duplicate
markup; moving public routes into a new route group changes file structure for
no URL or UX gain.

### 4. Reuse `next-themes` for state, persistence, and system tracking

No new provider or state layer is added. The existing `ThemeProvider` is
mounted above the new toggle and already:

- sets `attribute="class"` so `setTheme("dark")` adds `dark` to `<html>` and
  `setTheme("light")` removes it (falling back to light tokens);
- persists the chosen value (`light`, `dark`, or `system`) in the
  `next-themes` storage key in `localStorage`, which survives navigation and
  reloads;
- resolves `system` through the `prefers-color-scheme` media query and listens
  for changes, so the interface updates when the OS scheme changes;
- defaults to `system` when nothing is stored.

The existing `ThemeHotkey` (`d`) keeps working: it also calls `setTheme()` and
uses `resolvedTheme` to pick the opposite of the current appearance. When
`System` is active, pressing `d` pins an explicit light or dark value; this is
the pre-existing behavior and is not changed by this feature. No custom
`localStorage` code, storage event listener, or `mounted` guard is needed.

## Risks / Trade-offs

- **Base UI differs from the guide's Radix API.** Copying `asChild` verbatim
  would be a type/behavior error. → Use the `render` prop pattern already
  present in this repo and run `pnpm typecheck`; confirm the trigger renders a
  real `<button>` with the `Toggle theme` accessible name.
- **The CLI-generated menu is new code.** Generation can change formatting or
  bring icon imports; in this repo the dry run/view confirm it rewrites the
  placeholder to lucide icons and adds only the one UI file. → Inspect the
  generated `components/ui/dropdown-menu.tsx` for stray imports (for example an
  `IconPlaceholder` path), run lint/format/typecheck, and do not modify its
  other exports.
- **The toggle is always on top of page content while scrolling.** It can
  visually cover content that scrolls into the top-right corner, especially on
  narrow viewports. → It sits in the empty header corner at rest and uses the
  opaque `outline` button background; `z-40` keeps it below modal/overlay
  layers. If a future dashboard header adds right-side controls, reserve space
  for the fixed control.
- **Browser interactions are not automated.** There is no test framework and
  project guidance makes browser verification optional. → Verify compilation,
  types, lint, and static wiring; a manual browser check remains optional.
- **A stored preference persists after this feature is removed.** If rolled
  back, the `theme` key in `localStorage` is harmless and `ThemeProvider`'s
  existing hotkey continues to work. → No data migration or cleanup is
  required.

## Migration Plan

Pure additive UI change. Apply in order: (1) add `components/ui/dropdown-menu.tsx`
with the shadcn CLI, (2) add `components/mode-toggle.tsx`, (3) mount the wrapper
in `app/layout.tsx`. Deploy all three together. No API, route, dependency, or
storage-format migration is required; existing users' absent theme preference
falls back to the provider's current `system` default. To roll back, remove the
import and fixed wrapper from `app/layout.tsx` and delete the two new component
files; leave `ThemeProvider` untouched so the existing hotkey remains.
