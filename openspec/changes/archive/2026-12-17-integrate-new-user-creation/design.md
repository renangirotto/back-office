# Design

## Context

See `proposal.md` for the motivation and the four capability deltas for required
behavior. The current seams are:

- `services/new-user/index.ts` validates the four request fields, sends
  `POST /api/register` with `requiresAccess: false`, requires a token, and
  unconditionally builds and writes the access cookie. Its return value is
  derived from the submitted names and the fixed `"member"` role.
- `forms/Signup/hooks/useQuery.ts` calls `PostNewUser` and redirects to the home
  page on success. `forms/NewUser/` has the same validated fields as Signup but
  its submit action is still empty.
- `app/dashboard/users/page.tsx` owns the controlled Add new user Drawer, keys
  the form for a fresh mount on every open, and reads `page` from
  `useSearchParams()` for the `["list-users", page]` query.
- `forms/EditUser/hooks/useQuery.ts` establishes the local pattern for a
  mutation hook: TanStack Query owns the request, toast feedback, and
  invalidation, while the form supplies a callback that closes the Drawer only
  after success. TanStack Query's provider and the root toast viewport already
  exist.

## Goals / Non-Goals

**Goals:**

- Make the browser-session side effect an explicit decision at every
  registration call site without changing the registration endpoint contract.
- Reuse the existing form validation, name formatter, Drawer lifecycle, toast
  manager, and Users list query instead of adding parallel infrastructure.
- Keep the admin's session and the current paginated route untouched while
  still reporting both request outcomes and reloading server truth after
  creation.

**Non-Goals:**

- Do not infer the caller from `usePathname`, a referrer, cookies, or auth
  state. The service accepts an intent, not a page identity.
- Do not add a default cookie policy, a new endpoint, request authentication
  mode, role field, response formatter, optimistic row insertion, or shared
  query-key abstraction.
- Do not change NewUser validation or reset timing, the Add/Cancel layout, other
  Edit/Delete behavior, or Signup's successful redirect and error feedback.
- Do not build an offline or exactly-once creation protocol. The change guards
  duplicate submits of the open form; it does not cancel a request when the
  Drawer is dismissed.

## Decisions

### 1. Require an explicit `writeAccessCookie` option on `PostNewUser`

Add to `services/new-user/types.ts`:

```ts
export interface PostNewUserOptions {
  writeAccessCookie: boolean
}
```

Change the service entry point to
`PostNewUser(body: PostNewUserRequest, options: PostNewUserOptions)`.
The option is required rather than defaulted. Both current callers must state
their intent: Signup passes `{ writeAccessCookie: true }`; the dashboard
mutation passes `{ writeAccessCookie: false }`.

This is a deliberate internal **BREAKING** signature change. A default of
`true` would leave the dangerous behavior one forgotten argument away; a
default of `false` would silently break public signup. A required boolean lets
TypeScript find callers, and a runtime check that the value is actually a
boolean prevents a missing option from being mistaken for an opt-out. Detecting
the "login page" from the route was rejected because forms can be reused and
the desired effect is session policy, not navigation.

### 2. Keep registration validation/request shared and gate only cookie work

Body validation, request serialization, error normalization, and
`POST /api/register` with `requiresAccess: false` remain shared for both modes.
Neither mode reads or validates the current access cookie. The service reads
the option before sending and rejects an absent/non-boolean value with a
`ServiceError`.

After the request resolves:

- **Cookie writing enabled:** retain the existing token, cookie-name, and
  `document` checks, build the member access cookie, write the same cookie
  attributes as before, and return its name/role descriptor.
- **Cookie writing disabled:** perform no token check, environment/cookie-name
  lookup, cookie construction, `document` access, or cookie assignment. Return
  `{ name: "<given name> <surname>", role: "member" }` directly from the
  submitted fields. A successful response with no usable JSON body, including
  `204`, is therefore still a successful creation.

The internal `httpRequest` result can be treated as
`PostNewUserResponse | undefined`: the response payload is needed only in the
cookie-writing branch. The public response type remains the documented shape.
`buildAccessCookie` stays unchanged and is simply not called in the
dashboard branch. `NewUserResult` continues to describe the created member
rather than proving that a session exists; neither mutation hook consumes it.

Not requiring a token in the cookie-neutral branch matters for correctness: if
the server created the user but omitted a token, treating that as a failed
login would invite a duplicate create retry. Cookie configuration and browser
storage are likewise session concerns, not creation concerns.

### 3. Update Signup to opt in, with no signup behavior change

In `forms/Signup/hooks/useQuery.ts`, pass
`{ writeAccessCookie: true }` alongside the existing registration body. Its
`onSuccess`, `onError`, redirect, and mutation-state use remain the same. This
is the only existing call site. A repository-wide typecheck must also catch
any missed typed caller.

### 4. Put dashboard request mapping, toasts, and invalidation in one hook

Add `forms/NewUser/hooks/useQuery.ts`, following the Signup/EditUser module
layout. It accepts an `onCreated: () => void` callback and returns a
`useMutation` whose variables are `{ name, email, password }`. Its mutation
function calls `splitFullName(name)` from the existing service formatter and
then:

```ts
PostNewUser(
  { first_name, last_name, email, password },
  { writeAccessCookie: false }
)
```

The confirmation value stays in the form only. The hook's mutation-level
`onSuccess` performs these steps in order:

1. Call `onCreated()` so the Users page requests that the Drawer close.
2. Dispatch the existing Base UI shadcn toast with `type: "success"`, title
   `"User created"`, and description `"The user was created successfully."`.
3. Start `queryClient.invalidateQueries({ queryKey: ["list-users"] })` without
   awaiting it in the callback.

The mutation-level `onError` dispatches `type: "error"`, title
`"User creation failed"`, and description `error.message`. It does not close
the Drawer, reset the form, or invalidate the list.

Keeping shared feedback in the mutation hook follows EditUser and keeps
service-error details out of the component. It also avoids per-call `mutate`
callbacks, which depend on the observing component remaining mounted. The
Drawer-unmount-safe callback matters when the visitor dismisses the Drawer
while a request is in flight: the request still resolves, reports its outcome,
and refreshes a successful creation. `onCreated` is called before invalidation
is triggered; the refetch does not wait for the exit animation, because that
would require extra Drawer-state coupling without changing the data fetched.

### 5. Wire the existing form with a pending guard, not a new form layer

Change `useForm` to accept `onCreated`, call `useNewUserQuery(onCreated)`, and
return both the TanStack form and `isPending`. On submit it returns early while
`isPending` is true; otherwise it calls `mutate({ name, email, password })`.
Validation still runs through the existing schema and submit-then-change logic,
so invalid values never reach the mutation.

`NewUserForm` accepts the additional `onCreated` prop and consumes `isPending`.
The Add button gets `disabled={isPending}` and `aria-busy={isPending}` but keeps
its label, variant, width, and type. Cancel remains enabled and unchanged.
A failed mutation returns to idle, leaving the mounted form's entered values
available for correction or retry. A successful creation closes the Drawer;
the existing open-session key still remounts an empty form next time.

No reset effect or local loading boolean is added. This mirrors Signup's
pending-state handling and EditUser's guard against repeated submissions.

### 6. Close through the page callback and invalidate the existing query prefix

In `app/dashboard/users/page.tsx`, pass
`onCreated={() => setOpen(false)}` to `NewUserForm`. The page remains the owner
of Drawer state. The success callback closes only this Drawer; it does not
change the edit Drawer or select a row.

Keep the query definition exactly `["list-users", page]`, with `page` still
parsed from `useSearchParams()`. Invalidation with the `["list-users"]` prefix
reaches the active entry regardless of which `page` value is current when the
request finishes. The default active-query behavior refetches that entry;
inactive cached pages are only marked stale. Therefore a success on
`/dashboard/users?page=2` refetches page `2`, a success without a `page`
parameter refetches the default page `1`, and an in-flight success after
navigating to page `3` refreshes page `3`.

No router call is made, so neither pathname nor query string can be replaced or
dropped. No page value is threaded into the form or mutation. Existing
`keepPreviousData` behavior remains in charge of what is displayed during the
refetch. The cache is not edited optimistically because the server list is the
source of truth and a new user may not belong on the viewed page.

## Risks / Trade-offs

- **Breaking typed service signature** → Update Signup and the new dashboard
  caller in the same change, enforce the boolean at runtime, and let typecheck
  locate any missed call. Rollback must restore both callers together.
- **The registration endpoint remains access-optional** → This change preserves
  `requiresAccess: false` and does not send an administrator token as part of
  the registration contract. If the real backend later requires authenticated
  admin creation, that is a separate request-authentication change rather than
  a hidden consequence of cookie handling.
- **Returning member details from cookie-neutral creation could be mistaken for
  a session** → Keep `NewUserResult` limited to name/role and document that it
  is a descriptor, not proof of cookie writing. Public signup is the only
  caller that relies on the cookie-writing side effect.
- **Dismissing during a pending request does not cancel it** → The mutation
  continues and still produces its toast and success refresh. A newly reopened
  form has its own pending state, so the duplicate-submit guard covers one open
  form rather than acting as an exactly-once lock; blocking dismissal or
  coordinating mutations globally is outside this change.
- **The refreshed current page may not contain the new row** → Respect the
  backend's ordering and pagination instead of inserting a synthetic row. The
  success toast confirms creation, and the new user becomes visible on a
  refreshed page where the backend includes it.
- **Prefix invalidation affects more than one page's cache entry** → Only active
  entries refetch immediately; other pages become stale and refresh when next
  used. This avoids coupling the mutation to a snapshot of the URL.

## Migration Plan

Implement the type/service option, both explicit call sites, and the query hook
as one deployable change. No persisted data or API schema migrates. Existing
public signup behavior is retained by opting in; dashboard creation becomes
cookie-neutral and gets the new feedback/refresh flow. To roll back, restore
the placeholder NewUser submit and original service signature/cookie write,
remove the new query hook and `onCreated` wiring, and keep Signup's call
adapted to the restored signature. Users already created on the server remain;
a client rollback cannot undo them.

## Verification

The project has no test framework, so the implementation follows the default
local loop: `pnpm typecheck`, `pnpm lint`, `pnpm format`, then start `pnpm dev`
to confirm it boots and compiles before stopping it. Inspect both service
branches and both call sites, confirm an invalid form sends no request and a
failure sends no invalidation, then confirm the list query key and navigation
code are unchanged. Browser verification and `pnpm build` remain optional
unless requested.
