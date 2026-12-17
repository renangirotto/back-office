# Design

## Context

See `proposal.md` for motivation and the three delta specs for behavior.

The relevant current implementation is:

- `app/dashboard/users/page.tsx` is a Client Component inside `Suspense`. It
  reads `page` from `useSearchParams()` and owns the active
  `useQuery({ queryKey: ["list-users", page], queryFn: ... })`. Each fetched row
  already has `id`, `name`, `email`, `avatar`, and `role`. One controlled
  right-side Drawer is shared by all edit buttons; a per-open session key
  remounts `EditUserForm`.
- `forms/EditUser/` already has the two-field form, shared Zod validators, and
  submit-then-change validation. Its submit action is a placeholder and its
  defaults are always empty.
- `forms/validators.shared.ts` is the validation source used by NewUser,
  Signup, and EditUser. `services/new-user` is the reference for service
  structure, required-field validation, `ServiceError`, and error normalization.
- `services/httpWrapper.ts` supplies the configured base URL, access checking,
  headers, JSON serialization, and non-2xx errors. TanStack Query is already
  installed and its client is created in `app/providers.tsx`.
- `components/ui/toast.tsx` exports the Base UI shadcn `toast` manager and
  `Toaster`; the root layout already mounts `Toaster`. Login and Signup use
  `useMutation` and `toast.add(...)` in their query hooks.

## Goals / Non-Goals

**Goals:**

- Add one focused, typed service for the required PUT operation.
- Reuse the selected row and the existing form validation without introducing
  a per-row fetch or extending the list response.
- Make mutation outcomes observable through Drawer state, shadcn toasts, and a
  refresh of the already-active page query.

**Non-Goals:**

- No GET-by-id service, response normalization, request formatter, optimistic
  cache edit, or local fake persistence.
- No change to the NewUser flow, Delete action, table presentation, pagination
  links, route helpers, shared HTTP wrapper, auth provider, or shared form
  validators.
- No new dependency or toast provider.

## Decisions

### 1. Add a standalone `edit-user` service that returns no payload

Create `services/edit-user/types.ts` and `services/edit-user/index.ts`, with no
`formatters.ts` because the request needs no formatting.

```ts
export interface PutEditUserParams {
  id: number | string
  name: string
  email: string
}

export interface PutEditUserRequest {
  name: string
  email: string
}

export type PutEditUserResponse = void
```

`PutEditUser(params: PutEditUserParams)` validates first, then calls the shared
wrapper and discards the result:

```ts
await httpRequest<unknown>(`/api/users/${encodeURIComponent(idText)}`, {
  method: "PUT",
  body: { name, email },
})
```

The `id` is not part of the JSON body. Omitting `requiresAccess` preserves the
wrapper's default access-cookie validation and header behavior.

Identifier validation rejects a missing id, a non-finite number, or an empty or
whitespace-only string. A valid numeric or string id is converted to trimmed
text before URI encoding. Missing name and email checks mirror `PostNewUser`:
each must be a string whose trimmed value is non-empty. Failures before the
request use `ServiceError` codes such as `REQUIRED_ID`, `REQUIRED_NAME`, and
`REQUIRED_EMAIL` with displayable messages. Request failures are normalized
with the same local `toServiceError` pattern as the New User and List Users
services, extracting a request status from the wrapper error when available
and otherwise using `REQUEST_ERROR`.

The service's name/email rule intentionally matches the New User **service's**
required-value checks. The stricter full-name structure and email syntax stay
in the existing shared form validators, just as they do for New User. Moving or
duplicating those Zod rules into this service would create a second validation
authority and would not match the existing service-layer behavior.

The success response is not used: the UI needs only resolution versus failure,
and it reloads displayed values from the list endpoint. Typing the result as
`void` avoids inventing response fields or coupling the client to an unspecified
PUT payload. This still supports either a JSON success response or `204`; the
shared wrapper enforces `response.ok` before the service resolves.

### 2. Prefill the existing form from the clicked row and remount it per open

Keep the existing controlled Drawer and session counter. Narrow the selected
state to the data the form owns:
`Pick<ListUsersUser, "id" | "name" | "email">`. The edit handler stores that
selected target, increments the session counter, and opens the Drawer. Render
`EditUserForm` only when a target exists, passing the target plus
`onCancel={() => setEditOpen(false)}` and
`onUpdated={() => setEditOpen(false)}`. Retain the last target during the close
animation, as today.

`EditUserForm` and `useForm` receive the same target. The form hook builds its
initial values from `user.name` and `user.email`; the id stays unchanged in the
hook/component input and is not a form field. The existing `key` on the form is
still incremented for every open, so TanStack Form initializes fresh defaults
and empty validation metadata without an effect-based reset. This also makes
Cancel, dismissal, and invalid-submit cleanup restore the selected row rather
than empty strings. A later open reads the row currently held by the Users
query, including refreshed values after a successful update.

`formSchema`, `defaultValuesSchema`'s empty-string fallback, the Field markup,
button variants, footer layout, title, and validation timing remain intact.
`formSchema` still rejects invalid edits before submission. Entered values are
sent as typed after validation; this change does not add trimming or name
normalization to the payload.

No GET-by-id call is added. The selected row is the source of initial values by
explicit requirement, so an external change made while the Drawer is open is
not observed until a later list refresh and open.

### 3. Put the mutation, toasts, and cache invalidation in an EditUser query hook

Add `forms/EditUser/hooks/useQuery.ts`, following the existing Login and Signup
file pattern. `useEditUserQuery()` returns a `useMutation` whose `mutationFn`
calls `PutEditUser`.

The mutation-level callbacks own shared feedback:

- `onSuccess`: dispatch
  `toast.add({ type: "success", title: "User updated", description: "The user was updated successfully." })`
  and invalidate the users list cache.
- `onError`: dispatch
  `toast.add({ type: "error", title: "Update failed", description: error.message })`.
  It does not invalidate or close.

Drawer closure is a component concern, so the form hook calls
`mutation.mutate({ id: user.id, name: value.name, email: value.email }, { onSuccess: onUpdated })`.
The per-call success callback closes this Drawer only after the request
resolves successfully. A failure leaves the mounted form, its current values,
and any existing validation state untouched. A guard on `mutation.isPending`
and disabling Update while pending prevent duplicate submissions; this does not
change the button's variant, width, or label.

### 4. Invalidate the list query by its prefix so the active route page refetches

The Users page query key remains `["list-users", page]`, where `page` is parsed
from the route exactly as it is today. On mutation success, call

```ts
queryClient.invalidateQueries({ queryKey: ["list-users"] })
```

TanStack Query matches that prefix against the active `["list-users", page]`
entry and, with its default active-query refetch behavior, immediately fetches
that page again. Inactive page entries are only marked stale; they are not
fetched during this update. The form does not need to read or receive `page`,
and no router navigation or refresh occurs, so `/dashboard/users?page=2` stays
exactly as it was. With no `page` parameter, the active key is
`["list-users", 1]` and the URL also stays unchanged.

Using the key prefix was chosen over passing an exact `page` key into the form:
the cache's active query already represents the route's current page, and
prefix invalidation cannot become inconsistent with `useSearchParams()`. It was
also chosen over mutating cached row data because the server remains the source
of truth for refreshed values and derived fields such as role. Existing
`placeholderData: keepPreviousData` behavior is unchanged while a refetch is in
flight.

### 5. Use the existing Base UI shadcn toast manager

Import `toast` from `@/components/ui/toast` and call `toast.add`; do not add
Sonner or a second provider. The root `Toaster` is already present. Toast type
is the component's built-in `success` or `error` type so its icon and styling
follow the existing component. Success wording is fixed for consistent
feedback; error wording uses the normalized `ServiceError.message` that the
mutation receives.

## Risks / Trade-offs

- **The configured public ReqRes API may not persist a PUT, even though it
  returns success.** → The client will close, toast, and refetch as specified,
  but the table can still show unchanged server data. Do not fake persistence
  with an optimistic cache edit; the real API must persist for the refreshed
  row to change.
- **No response shape is specified.** → Treat the successful payload as
  unknown/void. If a later feature needs returned fields, define and normalize
  them in a separate contract change rather than relying on an implicit cast.
- **Prefix invalidation affects every cached users-list page.** → Only active
  entries refetch now; other pages become stale and refresh on their next use.
  This is the intended correctness trade-off and avoids coupling the form to
  the page query.
- **The service enforces required values, not email syntax or full-name
  structure.** → The UI's shared form schema gates every normal submission with
  the same rules as NewUser. Direct service callers are responsible for those
  format rules, consistent with the existing New User service.
- **The form starts from a snapshot of the row.** → This avoids a second
  request on open as requested. A successful update closes and refreshes the
  list; a later open picks up the then-current row from the query.

## Migration Plan

This is an additive client integration with no schema or persisted-data
migration. Add the service and mutation hook, pass the selected target into the
existing form, replace its placeholder submit, and attach the existing close
callback. Roll back by removing the service and query hook and restoring the
placeholder submit and previous form prop shape; edits already accepted by the
API are external state and are not undone by a client rollback.

## Verification

The implementation should pass `pnpm typecheck`, `pnpm lint`, `pnpm format`,
and a short `pnpm dev` boot/compile check as the project's default loop. Inspect
the affected diffs for required-field early returns, URL encoding, exact body
keys, success-only close/invalidation, toast types, and the preserved page
query. Browser verification and `pnpm build` remain optional unless requested;
the existing project has no test framework, so the spec scenarios should guide
focused code-level or manual checks without adding test tooling.
