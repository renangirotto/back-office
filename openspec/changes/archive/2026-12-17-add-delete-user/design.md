# Design

## Context

See `proposal.md` for motivation and the three delta specs for behavior.

The relevant current implementation is:

- `app/dashboard/users/page.tsx` is a Client Component. It reads `page` from
  `useSearchParams()` and owns
  `useQuery({ queryKey: ["list-users", page], queryFn: () => GetListUsers({ page }) })`.
  Each fetched row has `id`, `name`, `email`, `avatar`, and `role`. The page
  already owns one controlled New User Drawer and one controlled Edit User
  Drawer. The trash-icon delete button at the end of each row has no `onClick`
  and therefore currently does nothing.
- `components/ui/` has no dialog component. `components.json` uses the `base`,
  `base-rhea`, and `rsc` setup, and the installed shadcn CLI reports that adding
  `dialog` creates only `components/ui/dialog.tsx` (the existing Button is
  unchanged). The generated dialog is Base UI-based, uses a portal/overlay/popup,
  and its default content is fixed at `top-1/2 left-1/2` with translate centering.
  Its root supports controlled `open` and `onOpenChange`.
- `services/edit-user/` is the closest service example. It declares a
  `ServiceError` with `code` and `message`, uses a parameter interface with a
  `number | string` id and a `void` response type, validates before requesting,
  calls `httpRequest` with `encodeURIComponent(id)`, and normalizes thrown
  request errors locally. `services/httpWrapper.ts` validates the access cookie
  by default, adds the configured headers from the public environment variables,
  omits a body when none is supplied, treats non-2xx responses as errors, and
  returns `undefined` for `204` responses.
- `components/ui/toast.tsx` exports the Base UI shadcn `toast` manager.
  `app/layout.tsx` already mounts `Toaster`, so toasts do not depend on a dialog
  remaining mounted. `forms/EditUser/hooks/useQuery.ts` and
  `forms/NewUser/hooks/useQuery.ts` show the established mutation pattern:
  `useMutation`, `toast.add` with a built-in `success`/`error` type, and
  invalidation of the `["list-users"]` prefix. `app/providers.tsx` already
  provides TanStack Query.
- The existing `users-list` spec explicitly says the delete button performs no
  action. That requirement must be removed when the new behavior is added. The
  project has no automated test framework; `AGENTS.md` defines typecheck, lint,
  format, and a dev-server boot/compile check as the default verification loop.

## Goals / Non-Goals

**Goals:**

- Add one typed, authenticated `DeleteUser` service for the dynamic DELETE
  endpoint, with required-identifier checks and a no-payload success contract.
- Add the missing shadcn Dialog primitive and one centered confirmation dialog
  shared by every row, driven by that row's `id` and `name`.
- Run the delete through TanStack Query, close and toast only on success, keep
  the dialog open on error, prevent duplicate in-flight deletes, and refresh the
  active list without changing the route or its `page` query parameter.

**Non-Goals:**

- No optimistic row removal, local fake persistence, per-row fetch for name or
  email, bulk delete, undo, or a new toast library.
- No change to the shared HTTP wrapper, auth provider, toast component, New
  User flow, Edit User flow, table columns, pagination links, or route helpers.
- No response schema, request/response formatter, or new state-management
  library. The DELETE success body is intentionally not consumed.
- No automatic navigation or page-number clamping when deleting the last row on
  a page; the route stays where it is, consistent with edit and create refresh.
- No test runner or new test dependency.

## Decisions

### 1. Mirror the edit-user service with a void response and a validated id

Create `services/delete-user/types.ts` and `services/delete-user/index.ts`.
There is no `formatters.ts`, because the delete request has no body and the
success result is not used.

```ts
export interface DeleteUserParams {
  id: number | string
}

export type DeleteUserResponse = void
```

Also declare the project's `ServiceError` class in `types.ts` so the module
matches the existing service contract and TanStack Query receives a typed error
with `code` and displayable `message`.

`DeleteUser(params: DeleteUserParams)` accepts a finite numeric id or a
non-blank string id. It trims a string id (and converts a finite numeric id to
text), then calls:

```ts
await httpRequest<unknown>(
  `/api/users/${encodeURIComponent(id)}`,
  { method: "DELETE" }
)
```

The explicit `unknown` response type is discarded, so callers get
`Promise<void>`. This accepts the existing wrapper's `204` result and any JSON
success body without inventing response fields. No `body` is passed and no
`id` is placed in a JSON payload. `requiresAccess` is omitted so the wrapper's
default authenticated behavior remains enabled; the service does not set
`x-api-key`, `user-token`, or other headers itself.

The id guard mirrors `PutEditUser`: a missing value, a non-finite number, or a
string that is empty after trimming throws
`new ServiceError("REQUIRED_ID", "User ID is required.")` before any wrapper
call. The URL uses the trimmed text and encodes the whole dynamic segment, so a
value such as `team/7` contributes one encoded segment.

Request errors use a local `toServiceError` copy of the edit-user pattern:
preserve an existing `ServiceError`; otherwise extract the status from the
wrapper error message (`Request failed with status N`) as the code; fall back to
`REQUEST_ERROR` and a displayable message. Keeping this small helper local
matches the other services and avoids changing shared code in this feature.

The expected success is ReqRes-style `204 No Content`. The wrapper currently
treats only `204` as a bodyless success and calls `response.json()` for other
success statuses. Changing that global parsing behavior is out of scope; a
future non-JSON success response would need a separate wrapper contract change.

### 2. Add the shadcn Dialog primitive through the project CLI

Run the project-local shadcn CLI to add `dialog` instead of writing a new
primitive by hand. This preserves the configured Base UI, `base-rhea`, RSC, and
component import conventions. The CLI dry run shows only the missing
`components/ui/dialog.tsx` is created and the existing `components/ui/button.tsx`
is skipped as identical; `cn` and `@base-ui/react` are already present, so no
new runtime dependency is expected.

Use the generated `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`,
`DialogDescription`, and `DialogFooter` exports. Keeping the generated
`DialogContent` positioning yields the requested centered popup above the modal
overlay. `DialogTitle` and `DialogDescription` also give the modal an accessible
name and description. The default close affordance, Escape, and backdrop are
kept; the dialog is still controlled by the page.

### 3. Use one controlled DeleteUserDialog driven by a selected-row snapshot

Add `app/dashboard/users/delete-user-dialog.tsx` and
`app/dashboard/users/hooks/useDeleteUserQuery.ts`. The dialog receives:

```ts
export type DeleteUserTarget = Pick<ListUsersUser, "id" | "name">

interface DeleteUserDialogProps {
  user: DeleteUserTarget | null
  open: boolean
  onOpenChange: (open: boolean) => void
}
```

In `page.tsx`, add `deleteOpen` and `deleteTarget` state and a
`handleDeleteOpen(user)` that stores `{ id: user.id, name: user.name }` and opens
the dialog. Attach it to the existing trash-icon button's `onClick`; leave its
icon, `aria-label="Delete user"`, ghost/icon sizing, and `text-rose-500` class
unchanged. Render one `DeleteUserDialog` alongside the existing drawers and pass
the target and the open-state setter. The page retains the last target while the
dialog closes, so the exit transition does not lose its copy; opening another
row replaces the snapshot. No per-row dialog and no per-row mutation are needed.

The dialog renders only its content when a target exists and uses `open` from
the page. It displays the title `Delete user` and a `DialogDescription` whose
text is `Are you sure you want to delete the user ${user.name}?`. The footer has
two `type="button"` Buttons in a single row with `flex-1` each: `Cancel` with
`variant="ghost"`, and `Yes, Delete` with the default variant plus
`bg-rose-500 text-white` (a rose hover state may be added while keeping the
requested resting background and text colors). The row fills the footer width
and the buttons share it equally; no icon is added to either footer button. The
labels follow the requested wording with normal title/button capitalization,
and the comma in `Yes, Delete` is literal.

### 4. Put the mutation, toast feedback, and cache refresh in a local hook

Add `useDeleteUserQuery()` beside the route, mirroring the existing feature
query hooks:

```ts
useMutation({
  mutationFn: DeleteUser,
  onSuccess: () => {
    toast.add({
      type: "success",
      title: "User deleted",
      description: "The user was deleted successfully.",
    })
    void queryClient.invalidateQueries({ queryKey: ["list-users"] })
  },
  onError: (error) => {
    toast.add({
      type: "error",
      title: "Delete failed",
      description: error.message,
    })
  },
})
```

The dialog owns the mutation and calls
`mutation.mutate({ id: user.id }, { onSuccess: () => onOpenChange(false) })` when
`Yes, Delete` is activated. Closing is deliberately a per-call success callback,
not an error callback or an unconditional close: a failed request leaves the
dialog and its target mounted so the message remains visible and the visitor can
retry. The hook-level success callback uses the already-mounted app-level toast
manager, so closing the dialog cannot suppress the success feedback.

The confirm action is guarded with `mutation.isPending` and the `Yes, Delete`
button is `disabled` and `aria-busy` while pending. `Cancel` is also disabled
while pending, and the controlled dialog's `onOpenChange` ignores close requests
while pending so Escape, the close control, and backdrop dismissal cannot close
the modal before the request settles. The success per-call callback calls the
parent's `onOpenChange(false)` directly rather than routing through that pending
guard, because it runs as the in-flight state is being settled. After either
settlement the action controls become available again; on failure another
confirm starts a fresh request for the same id.

The mutation is defined at hook level with `mutationFn: DeleteUser`; its
`ServiceError` reaches `onError` as a standard `Error`, so `error.message` is
the displayable message required by the error toast. No success toast or
invalidation is performed in `onError`, and no error toast is performed in
`onSuccess`.

### 5. Refresh by the list prefix so the active route page reloads in place

Use the same invalidation as edit and create:
`queryClient.invalidateQueries({ queryKey: ["list-users"] })`. TanStack Query
matches the active key `["list-users", page]` by prefix and refetches that active
page; inactive cached pages are only marked stale. The dialog and hook do not
receive or rewrite `page`, so `/dashboard/users?page=2` stays on page 2 and
`/dashboard/users` remains without a page parameter. The existing
`keepPreviousData` behavior on the list query is unchanged while the refetch is
in flight.

Prefix invalidation is preferred over removing the row from the cached array:
the server list is the source of truth for the refreshed page, and this matches
the existing update/create behavior. It is also preferred over passing an exact
page key into the dialog, which could become stale relative to the route.
Because no optimistic cache edit is made, the row remains visible during the
request and until the refreshed response replaces the list.

### 6. Reuse the existing Base UI toast manager and accessible primitives

Dispatch through `toast.add` from `@/components/ui/toast`; do not add Sonner or
another provider. The built-in `success` and `error` types drive the existing
icons and styling, and the root layout's `Toaster` is already mounted. Use the
existing Button component for both footer actions and the generated Dialog
subcomponents for title, description, overlay, and focus management. Do not add
custom `z-index` classes; the dialog primitive owns overlay stacking.

## Risks / Trade-offs

- **ReqRes-style test APIs may not persist deletions.** → Treat the DELETE
  response as the success signal, close, toast, and refetch as specified; do not
  fake persistence with an optimistic cache edit. If the refreshed server list
  still contains the user, the row reappears and the API is the source of truth.
- **The success body is unspecified.** → The service discards any response body
  and exposes `void`; no UI code depends on fields. The wrapper's existing
  `204` handling covers the expected bodyless success, while a non-JSON `200`
  body would require a separate wrapper change.
- **The dialog remains locked while a request is pending.** → Suspending cancel
  and dismissal prevents conflicting outcomes while the single DELETE is in
  flight. Mutation retries are not enabled by this change, so a network failure
  settles to the error toast and unlocks the dialog; this trade-off is chosen for
  predictable confirmation behavior.
- **Deleting the last row on a page can leave an empty current page.** → The
  route and `page` are preserved as required, and no automatic navigation or
  page clamping is added. A later UX change can address empty-page recovery if
  the API does not already return an adjusted page.
- **Prefix invalidation marks every cached users-list page stale.** → Only the
  active query refetches immediately; other cached pages refetch on their next
  use. This is the established behavior for edit and create and avoids coupling
  the dialog to the page parser.

## Migration Plan

This is an additive client integration with no schema or persisted-data
migration. Add the service and dialog primitive, then the local dialog/mutation
hook, and finally attach the row handler and shared dialog in the Users page.
No existing API or stored data is transformed.

Roll back by removing the handler and dialog wiring, restoring the delete
button to a no-op, and removing the new dialog/hook/service module and the
unused generated dialog primitive. Successful DELETE requests already accepted
by the API are external irreversible state and are not undone by a client
rollback.

## Verification

After implementation, run the project's default loop in order: `pnpm typecheck`,
`pnpm lint`, format the touched files with Prettier, and start `pnpm dev` only
long enough to confirm the app boots and compiles without errors, then stop it.
Inspect the final diff for the exact URL/method/no-body service call, required-id
early return, default access validation, error normalization, centered dialog
title/description and equal-width ghost/rose actions, row-supplied id/name,
success-only close/toast/invalidation, error toast with the service message,
pending guard, and unchanged page query. Browser verification and `pnpm build`
are optional under `AGENTS.md` unless the user asks for full verification; the
project has no test framework, so no automated tests are added by this plan.
