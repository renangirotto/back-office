# Tasks

## 1. Install the shadcn table and avatar

- [x] 1.1 Review the current shadcn `Table` and `Avatar` docs for the Base UI
  base (`npx shadcn@latest docs table avatar`) and confirm the composition and
  any `render`-prop needs before coding.
- [x] 1.2 Add the missing components with `npx shadcn@latest add table avatar`;
  verify `components/ui/table.tsx` and `components/ui/avatar.tsx` exist.
- [x] 1.3 Review the generated imports and dependency changes, confirm the
  existing components (including `button`) are unchanged, and run
  `pnpm typecheck`; verify it passes with no unintended package or lockfile
  updates.

## 2. Build the Users page

- [x] 2.1 In `app/dashboard/users/page.tsx`, define a static mock-user array
  with `name`, `email`, and `role` fields including at least one `admin`; verify
  `pnpm typecheck` passes.
- [x] 2.2 Replace the empty page body with a `<div className="p-4">` wrapper and
  render the `New user` button above the table in a right-aligned container
  (`flex justify-end`); verify `pnpm typecheck` passes and the padding is 16px.
- [x] 2.3 Render the shadcn `Table` with a header row of an empty avatar
  `TableHead`, `Name`, `Email`, `Role`, and an empty actions `TableHead`, plus
  one `TableRow` per mock user; verify `pnpm typecheck` passes.
- [x] 2.4 Render the avatar cell with shadcn `Avatar`/`AvatarImage`/
  `AvatarFallback` using the placeholder URL, `size-6` and `rounded-md` for a
  24×24 rounded square; verify `pnpm typecheck` passes.
- [x] 2.5 Render `name`, `email`, and `role` as text, applying
  `text-cyan-400` to the role only when it equals `admin`; verify `pnpm
  typecheck` passes.
- [x] 2.6 Add the two icon-only action buttons per row: an edit button
  (`Pencil`, `aria-label="Edit user"`) and a delete button (`Trash2`,
  `aria-label="Delete user"`), both `type="button"` `variant="ghost"`
  `size="icon"` with no click handler; verify `pnpm typecheck` passes and each
  button exposes its accessible name.
- [x] 2.7 Add the `New user` button (`Plus` icon with
  `data-icon="inline-start"`, text `New user`, `variant="ghost"`, `type="button"`,
  no click handler); verify `pnpm typecheck` passes.

## 3. Integration verification

- [x] 3.1 Run `pnpm typecheck` and `pnpm lint`; verify both pass.
- [x] 3.2 Run `pnpm format` on the changed files; verify formatting applies
  cleanly.
- [x] 3.3 Run `pnpm dev` and open `/dashboard/users`; verify the page renders
  inside the dashboard shell with 16px padding, the table shows the expected
  columns (empty avatar/actions headers), the avatar is a 24×24 rounded square,
  the `admin` role is cyan-400, each row ends with pencil and trash buttons, and
  the `New user` button with a plus icon sits above the table aligned to the
  container's end. Confirm activating any button changes nothing and no console
  or compile errors appear.
