# Tasks

## 1. Install the shadcn sidebar

- [x] 1.1 Review the current shadcn Sidebar docs before coding and confirm the
  Base UI composition uses the `render` prop for Next.js links; verify the
  implementation follows the documented API and uses only installed components.
- [x] 1.2 Add the sidebar and its missing dependencies with
  `npx shadcn@latest add sidebar`; verify `components/ui/sidebar.tsx`,
  `components/ui/sheet.tsx`, `components/ui/skeleton.tsx`,
  `components/ui/tooltip.tsx`, and `hooks/use-mobile.ts` exist.
- [x] 1.3 Review the generated imports and dependency changes, confirm the
  existing `button`, `input`, and `separator` files are unchanged, and run
  `npm run typecheck`; verify it passes with no unintended package or lockfile
  updates.

## 2. Build the dashboard shell

- [x] 2.1 Create `components/dashboard-sidebar.tsx` as a Client Component with
  Home then Users items, Lucide `House` and `Users` icons, Next.js links, and
  `usePathname` active matching; verify `npm run typecheck` passes and the
  component uses the documented icon and component APIs.
- [x] 2.2 Create `app/dashboard/layout.tsx` with `SidebarProvider`,
  `DashboardSidebar`, `SidebarInset`, and a minimal `SidebarTrigger` header;
  verify `npm run typecheck` passes and the layout adds no page-specific
  content.
- [x] 2.3 Add a full-width `Sign out` button in the sidebar footer in
  `components/dashboard-sidebar.tsx` with no click handler; verify
  `npm run typecheck` passes and the button uses `type="button"`.

## 3. Add dashboard routes

- [x] 3.1 Add `app/dashboard/page.tsx` redirecting to `/dashboard/home`, plus
  empty `app/dashboard/home/page.tsx` and `app/dashboard/users/page.tsx` pages;
  verify `npm run typecheck` passes and both child page components render no
  page-specific content.

## 4. Integration verification

- [x] 4.1 Run `npm run typecheck` and `npm run lint`; verify both scripts pass.
- [x] 4.2 Run `npm run dev` and open `/dashboard`; verify the browser lands on
  `/dashboard/home` and displays the shared sidebar.
- [x] 4.3 Verify the sidebar lists Home then Users with house and people icons,
  each item navigates to its route, and the active item follows the current
  route.
- [x] 4.4 Verify the sidebar trigger opens the sidebar at a mobile viewport and
  that both child pages show no page-specific content.
- [x] 4.5 Verify the existing `/` page still renders unchanged and that the
  implementation diff contains only the intended dashboard, sidebar, and shadcn
  files.
- [x] 4.6 Verify the sidebar footer displays a full-width `Sign out` button and
  activating it leaves the current route unchanged.
