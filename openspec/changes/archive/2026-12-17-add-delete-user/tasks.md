# Tasks

## 1. Add the delete-user service

- [x] 1.1 Create `services/delete-user/types.ts` exporting `DeleteUserParams`
  with `id: number | string`, `DeleteUserResponse = void`, and the project's
  `ServiceError` class. Verify by reading the file that it declares those
  exports and no request-body or response-field types.
- [x] 1.2 Add `services/delete-user/index.ts` exporting async `DeleteUser`.
  Validate a missing, non-finite, empty, or whitespace-only id before
  requesting, throwing `ServiceError("REQUIRED_ID", "User ID is required.")`.
  Trim and convert a valid id, then call `httpRequest<unknown>` with
  `/api/users/${encodeURIComponent(id)}` and `{ method: "DELETE" }`, passing no
  body and no `requiresAccess` override. Verify by inspection that every invalid
  branch returns before the wrapper and that no direct `fetch` or
  `formatters.ts` is used.
- [x] 1.3 Discard the wrapper's success result so the service resolves as
  `void`, and normalize thrown errors locally: preserve an existing
  `ServiceError`, extract a status from a wrapper error as its code, and fall
  back to `REQUEST_ERROR` with a displayable message. Verify all three error
  branches by reading them, then run `pnpm eslint services/delete-user` and
  `pnpm typecheck`; both pass.

## 2. Add the delete mutation hook

- [x] 2.1 Create `app/dashboard/users/hooks/useDeleteUserQuery.ts` returning a
  TanStack Query `useMutation` with `mutationFn: DeleteUser`. On success, call
  `toast.add` with type `success`, title `User deleted`, and description
  `The user was deleted successfully.`, then invalidate the `["list-users"]`
  prefix. On error, call `toast.add` with type `error`, title `Delete failed`,
  and description `error.message`; do not invalidate there. Verify those exact
  branches by inspection, then run `pnpm eslint app/dashboard/users/hooks` and
  `pnpm typecheck`; both pass.

## 3. Add the Dialog primitive and DeleteUserDialog UI

- [x] 3.1 Run the project-local `pnpm exec shadcn add dialog` command. Verify
  from the command result and `git status` that the missing
  `components/ui/dialog.tsx` is created, `components/ui/button.tsx` is not
  modified, and no new runtime dependency is added (the existing `cn` and
  `@base-ui/react` packages already cover it). Read the generated dialog and
  confirm its Base UI imports, exported subcomponents, and centered popup
  positioning are intact.
- [x] 3.2 Create `app/dashboard/users/delete-user-dialog.tsx` exporting
  `DeleteUserTarget = Pick<ListUsersUser, "id" | "name">` and a controlled
  `DeleteUserDialog` accepting `user`, `open`, and `onOpenChange`. Render content
  only when a target exists, using the generated `Dialog`, `DialogContent`,
  `DialogHeader`, `DialogTitle`, and `DialogDescription`; use the title
  `Delete user` and the description
  `Are you sure you want to delete the user ${user.name}?`. Verify by reading
  the JSX that the exact sentence and punctuation are used and that opening the
  dialog starts no request.
- [x] 3.3 Add the dialog footer with two `type="button"` Buttons in one row,
  each `flex-1`: `Cancel` with `variant="ghost"`, and `Yes, Delete` with the
  default variant plus `bg-rose-500 text-white`. Verify the generated centered
  placement is not overridden, both buttons share the footer width equally, and
  neither button adds an icon; then run
  `pnpm eslint app/dashboard/users/delete-user-dialog.tsx` and
  `pnpm typecheck`; both pass.
- [x] 3.4 Wire the mutation into the dialog with
  `const mutation = useDeleteUserQuery()`. Call
  `mutation.mutate({ id: user.id }, { onSuccess: () => onOpenChange(false) })`
  only from `Yes, Delete`, using the selected id rather than the name. Mark
  `Yes, Delete` `disabled` and `aria-busy` while pending, disable `Cancel` while
  pending, and ignore dialog close requests in that state; keep the success
  per-call callback outside the pending close guard. Verify by inspection that
  opening, cancelling, or dismissing starts no request, failure has no close
  callback and therefore stays open for retry, success closes once, and a
  pending confirmation cannot send a second request; rerun `pnpm typecheck`.

## 4. Wire row actions and refresh the active list

- [x] 4.1 In `app/dashboard/users/page.tsx`, add `deleteOpen` and
  `deleteTarget` state plus `handleDeleteOpen(user)` that snapshots only the
  clicked row's `id` and `name`. Attach it to the existing delete button's
  `onClick`, leaving its icon, `aria-label="Delete user"`, ghost/icon sizing,
  and `text-rose-500` class unchanged. Render one shared `DeleteUserDialog`
  beside the existing drawers and pass the target plus the open-state setter.
  Verify by reading the wiring that each row passes its own id and name and
  that there is only one delete dialog, then run `pnpm typecheck`.
- [x] 4.2 Trace the integrated flow against the delta scenarios: the page
  retains the last target during the close transition; success closes through
  the per-call callback and the hook invalidates only `["list-users"]`; failure
  leaves the dialog and target intact; the active `["list-users", page]` query
  refetches while `/dashboard/users?page=2` stays on page 2 and the unparameterized
  route stays on page 1. Confirm no router navigation, page rewrite, optimistic
  row removal, or extra per-row request was added; run `pnpm typecheck`.

## 5. Verify the integrated change

- [x] 5.1 Format the touched files with
  `pnpm prettier --write "services/delete-user/*.ts" "app/dashboard/users/**/*.{ts,tsx}" "components/ui/dialog.tsx"`,
  then run `pnpm typecheck` and `pnpm lint`; both pass with no new errors or
  warnings and the formatting diff contains only the intended files.
- [x] 5.2 Start `pnpm dev`, confirm the app boots and compiles with no runtime
  or compile errors in the terminal, then stop it. Do not run `pnpm build` or
  browser verification unless the user later asks for full verification.
- [x] 5.3 Review the final diff against the three delta specs and `design.md`
  for the exact DELETE URL/method/no-body service call, required-id early
  return, default access validation, error normalization, centered dialog copy
  and equal-width ghost/rose actions, row-supplied id/name, success-only
  close/toast/invalidation, error toast message, pending guard, and unchanged
  page query. Record the verification commands and the skipped browser/build
  checks in the implementation summary.
