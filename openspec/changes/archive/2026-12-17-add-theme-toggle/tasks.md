# Tasks

## 1. Add the shadcn dropdown-menu primitive

- [x] 1.1 From the repo root, run
  `pnpm dlx shadcn@latest add dropdown-menu --dry-run` and then
  `pnpm dlx shadcn@latest add dropdown-menu` to generate
  `components/ui/dropdown-menu.tsx` in the configured `base-rhea` / Base UI
  style. Verify the dry run lists only that new UI file and no new third-party
  package. Inspect the generated file: it is a `"use client"` module importing
  `Menu as MenuPrimitive` from `@base-ui/react/menu` and `cn` from `cn`,
  exports `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, and
  `DropdownMenuItem`, and uses lucide icon imports rather than any
  `IconPlaceholder` or `@/app/(create)/...` path. Run
  `pnpm eslint components/ui/dropdown-menu.tsx` and confirm it passes. If
  generation adds unrelated files or unresolved imports, do not proceed until
  the generated file is corrected and re-checked.

## 2. Build the shadcn `ModeToggle` for Base UI

- [x] 2.1 Create `components/mode-toggle.tsx` as a `"use client"` component
  exporting `ModeToggle`. Use `useTheme()` from `next-themes` for `setTheme`,
  `Moon` and `Sun` from `lucide-react`, `Button`, and the four dropdown exports
  `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, and
  `DropdownMenuItem`. Render a `DropdownMenu` whose trigger uses
  `render={<Button variant="outline" size="icon" className="relative" />}`
  (Base UI `render`, not Radix `asChild`), containing the Sun and Moon icons
  with the shadcn sizing/rotation/transition classes plus
  `aria-hidden="true"`, and a `<span className="sr-only">Toggle theme</span>`.
  Render `DropdownMenuContent align="end"` with items `Light`, `Dark`, `System`
  in that order, each calling
  `onClick={() => setTheme("light" | "dark" | "system")}` respectively. Do not
  import unused `React` or use `resolvedTheme`/`theme` in this component.
  Verify with `pnpm eslint components/mode-toggle.tsx` and `pnpm typecheck`,
  and inspect that the trigger compiles with the `render` prop and that the
  three labels and `setTheme` calls are present in order.

## 3. Mount the toggle in the right corner of every page

- [x] 3.1 Edit `app/layout.tsx` to import `ModeToggle` from
  `@/components/mode-toggle` and render it inside the existing `ThemeProvider`
  in a `<div className="fixed top-4 right-4 z-40"><ModeToggle /></div>` wrapper
  alongside `<Providers>{children}</Providers>`. Keep `ThemeProvider` props,
  its placement, the fonts, `<html suppressHydrationWarning>`, `Providers`,
  and `<Toaster />` unchanged, and do not add `"use client"` to the layout.
  Verify with `pnpm eslint app/layout.tsx` and a read of the file showing the
  wrapper inside `ThemeProvider`; confirm no page, `app/dashboard/layout.tsx`,
  `app/globals.css`, or `components/theme-provider.tsx` edit is needed because
  the root layout wraps `/`, `/home`, `/login`, `/signup`, `/dashboard/home`,
  and `/dashboard/users`.

## 4. Verify the integrated theme toggle

- [x] 4.1 Run `pnpm typecheck` and confirm it exits successfully with no
  TypeScript errors across the generated dropdown primitive, `ModeToggle`, and
  the root layout.
- [x] 4.2 Run `pnpm lint` and confirm the project passes without new lint errors
  or disables.
- [x] 4.3 Format only the changed source files with
  `pnpm prettier --write app/layout.tsx components/mode-toggle.tsx components/ui/dropdown-menu.tsx`
  and confirm the formatter succeeds without rewriting unrelated files; then
  review the diff.
- [x] 4.4 Start `pnpm dev`, confirm the Next.js 16 dev server boots and compiles
  without errors, then stop it. Browser interaction testing and a production
  build remain optional per `AGENTS.md` and are not required for this change.
- [x] 4.5 Review the final diff against the proposal and
  [the theme-toggle spec](./specs/theme-toggle/spec.md): confirm the toggle is
  mounted once inside `ThemeProvider` in the root layout with `fixed top-4
  right-4 z-40`, uses the Base UI `render` trigger with `aria-hidden` icons
  and `sr-only` `Toggle theme` text, lists `Light`, `Dark`, `System` in order
  with `align="end"`, and that `ThemeProvider`'s `attribute="class"`,
  `defaultTheme="system"`, `enableSystem`, and `disableTransitionOnChange`
  remain intact while the `d` hotkey is untouched. Confirm no new dependency
  was added and run `git diff --check` to verify there is no trailing
  whitespace or conflict damage.
