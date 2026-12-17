# Tasks

## 1. Shared account summary

- [x] 1.1 Create `components/account-summary.tsx` as a Client Component with
  `showSignOut` and optional `className` props. Call the existing `useAuth()`
  hook, render an empty full-width flex container until `session` exists, and
  apply the shared centered layout classes with `text-center`; verify
  `pnpm typecheck` passes and confirm by reading the file that it does not read
  `document.cookie`, hardcode `_back-office-access`, or change the auth
  provider.
- [x] 1.2 In the populated-session branch, derive the first name by trimming
  `session.name` and taking the first token from a whitespace split, treat only
  `session.role === "admin"` as admin, and render the literal `<h1>` greeting
  and role `<p>` with the exact sentences and only the role word in `<strong>`;
  verify `pnpm typecheck` passes and inspect the rendered markup in code for a
  multi-word name, an admin role, and a non-admin role.
- [x] 1.3 Render the optional button only when `showSignOut` is true, with the
  exact label `Sign out`, `type="button"`, the default component styling, and no
  `variant` or click handler; verify `pnpm typecheck` passes and confirm the
  button has no behavior or visual override.

## 2. Page integration

- [x] 2.1 Replace the placeholder in `app/home/page.tsx` with the shared client
  component, enable its sign-out button, and give the container `min-h-svh` so
  it fills and centers within the standalone viewport; verify `pnpm typecheck`
  passes and the page renders only the account summary.
- [x] 2.2 Replace the placeholder in `app/dashboard/home/page.tsx` with the
  shared client component, leave its sign-out button disabled, and give the
  container `min-h-[calc(100svh-4rem)] flex-1` so the 4rem header plus content
  fills the viewport without adding a second scroll area; verify
  `pnpm typecheck` passes and the shared dashboard layout and sidebar are
  unchanged.

## 3. Verification

- [x] 3.1 Run `pnpm typecheck`, `pnpm lint`, and `pnpm prettier --write
  app/home/page.tsx app/dashboard/home/page.tsx components/account-summary.tsx`;
  rerun the first two if formatting changed files, and confirm only those three
  source files were changed by this implementation.
- [x] 3.2 Run `openspec validate "add-home-account-summary" --strict` and confirm
  both capability deltas and the complete change pass validation.
- [x] 3.3 Start `pnpm dev`, request `/home` and `/dashboard/home` so both routes
  compile, confirm the terminal reports no compile or runtime errors, and stop
  the server.
- [x] 3.4 Inspect the visual behavior in a browser, since centering, viewport
  filling, button styling, and scroll behavior have no automated coverage: with
  a valid session verify the greeting uses only the first name, the role copy
  and `<strong>` word for admin and non-admin sessions, centered text, the
  full-area container, the default-styled `Sign out` button only in the `/home`
  summary, and no extra page scroll or changed sidebar behavior at desktop and
  narrow viewports.
- [x] 3.5 Run `git diff --check` and review the final diff for the component and
  the two pages; confirm the auth provider, dashboard layout, sidebar, button
  component, package manifests, and unrelated in-progress changes were not
  modified by this work.

## Workflow follow-up

- Archive the change after the implementation and review requirements are
  satisfied.
- Verify the archived specs and resulting design.
