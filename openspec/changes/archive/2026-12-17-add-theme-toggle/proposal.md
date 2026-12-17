# Proposal

## Why

The app already has dark-mode design tokens in `app/globals.css` and a
`next-themes` provider at the root, but visitors have no visible way to choose
a theme. The only current control is an undocumented `d` hotkey, so the
existing light/dark support is effectively undiscoverable. A consistent
theme toggle in the corner of every page makes that capability usable and
matches the shadcn/ui dark-mode example.

## What Changes

- Add a shadcn-style `ModeToggle` client component: an icon-only `Button`
  showing a Sun in light mode and a Moon in dark mode, opening a `DropdownMenu`
  with `Light`, `Dark`, and `System` items that call `setTheme()` from
  `next-themes` (the implementation from the shadcn Next.js dark-mode guide,
  adapted to the project's Base UI primitives).
- Add the shadcn `dropdown-menu` UI primitive in the project's `base-rhea`
  (Base UI) style, since the current UI kit does not include it, and use its
  `render` prop for the trigger instead of the guide's Radix-only `asChild`.
- Render the toggle in the shared root layout, inside the existing
  `ThemeProvider`, positioned in the top-right corner of the viewport so every
  route — public pages and dashboard pages alike — shows it without per-page
  changes.
- Reuse the existing `next-themes` dependency, `ThemeProvider` configuration
  (`attribute="class"`, `defaultTheme="system"`, `enableSystem`,
  `disableTransitionOnChange`), and dark tokens. No provider or palette
  changes are needed.

## Capabilities

### New Capabilities

- `theme-toggle`: A shared theme control shown at the top-right corner of every
  page, offering Light, Dark, and System themes through the existing
  `next-themes` provider.

### Modified Capabilities

- None.

## Impact

- New `components/mode-toggle.tsx` (shadcn `ModeToggle`, client component).
- New `components/ui/dropdown-menu.tsx`, generated with the shadcn CLI in the
  project's Base UI style; it is the only new UI primitive.
- `app/layout.tsx`: mount `ModeToggle` in a fixed top-right wrapper inside
  `ThemeProvider`; the root layout remains a Server Component.
- No new dependencies (`next-themes`, `@base-ui/react`, and `lucide-react` are
  already installed), no API/route/data changes, and no edits to
  `app/globals.css`, `app/dashboard/layout.tsx`, or existing pages.
- The existing `ThemeProvider` hotkey and placeholder page copy are left
  untouched.
