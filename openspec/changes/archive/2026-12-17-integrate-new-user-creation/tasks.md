# Tasks

## 1. Make access-cookie writing explicit in the registration service

- [x] 1.1 Add `PostNewUserOptions` with a required boolean
  `writeAccessCookie` to `services/new-user/types.ts`. Change `PostNewUser` to
  require that option, reject an absent or non-boolean value with a displayable
  `ServiceError` before requesting, and update
  `forms/Signup/hooks/useQuery.ts` to pass `{ writeAccessCookie: true }`.
  Verify only the expected caller and service contract changed, then run
  `pnpm typecheck`; it must pass.
- [x] 1.2 In `services/new-user/index.ts`, keep the existing body checks,
  `POST /api/register` request with `requiresAccess: false`, request-error
  normalization, and cookie-writing branch for `true`. For `false`, return the
  joined submitted name and `"member"` role immediately after a successful
  request without checking the token, reading cookie configuration, calling
  `buildAccessCookie`, accessing `document`, or assigning `document.cookie`.
  Treat the optional response body as unused so a successful empty response is
  accepted. Verify by reading both branches that the enabled branch retains
  the token/config/storage checks and identical cookie attributes, while the
  disabled branch has no session side effect. Run `pnpm eslint
  services/new-user`; it must pass.

## 2. Add the dashboard creation mutation and form wiring

- [x] 2.1 Create `forms/NewUser/hooks/useQuery.ts` with a TanStack Query
  mutation for `{ name, email, password }`. Map the name through
  `splitFullName`, send only the four registration fields with
  `{ writeAccessCookie: false }`, and never send the confirmation value. In the
  mutation-level success callback, call `onCreated()` first, dispatch a
  `success` toast titled `User created` with description
  `The user was created successfully.`, then invalidate the `["list-users"]`
  prefix without awaiting it. On error, dispatch an `error` toast titled
  `User creation failed` with `error.message` as its description and perform no
  close, reset, or invalidation. Verify the hook uses the existing `toast` and
  `useQueryClient`, contains no router call or per-call mutation callback, and
  passes `pnpm eslint forms/NewUser/hooks/useQuery.ts`.
- [x] 2.2 Update `forms/NewUser/hooks/useForm.ts` to accept `onCreated`, use the
  new mutation hook, return `isPending`, ignore submits while pending, and
  mutate with only `name`, `email`, and `password`. Update
  `forms/NewUser/index.tsx` to require `onCreated`, pass it to `useForm`, and
  disable/mark the existing Add button busy while pending without changing its
  label, variant, width, type, Cancel behavior, validation, or layout. Verify
  by inspecting the submit path that invalid values never call `mutate`, failed
  mutation settlement leaves values untouched, and a success relies on the
  existing close-and-remount behavior to clear the next open. Run
  `pnpm eslint forms/NewUser`; it must pass. The required prop is typechecked
  after task 2.3 updates its caller.
- [x] 2.3 Pass `onCreated={() => setOpen(false)}` from
  `app/dashboard/users/page.tsx` to `NewUserForm`. Verify the callback closes
  only the Add new user Drawer, the existing open-session key still remounts
  the form, and no edit target is assigned. Run `pnpm typecheck`; the missing
  required prop must now be resolved and the command must pass.

## 3. Preserve the current route while refreshing after creation

- [x] 3.1 Verify `app/dashboard/users/page.tsx` still obtains `page` from
  `useSearchParams()`, queries with exactly `["list-users", page]`, and keeps
  `keepPreviousData`; the only creation-success refresh is the query-client
  prefix invalidation from the mutation hook. Confirm there is no
  `router.push`, `router.replace`, `router.refresh`, hard navigation, URL
  rewrite, optimistic row insert, or copied `page` value in the form/mutation,
  and that the edit flow's own invalidation is unchanged. Record in the
  implementation evidence that prefix invalidation refetches the active page
  and preserves both `?page=2` and a URL without `page`.

## 4. Verify the integrated change

- [x] 4.1 Format only the affected source files with `pnpm prettier --write
  "services/new-user/*.ts" "forms/Signup/hooks/useQuery.ts"
  "forms/NewUser/**/*.{ts,tsx}" "app/dashboard/users/page.tsx"`, then run
  `pnpm typecheck` and `pnpm lint`; both must pass with no new warnings or
  errors, and the formatting diff must contain no unrelated files.
- [x] 4.2 Start `pnpm dev`, confirm the server boots with no compile or runtime
  errors in its output, then stop it. Do not run `pnpm build` or browser
  verification unless the user later requests full verification.
- [x] 4.3 Review the final diff against the proposal, design, and all four delta
  specs. Confirm both registration callers state their cookie intent, the
  public signup cookie/redirect/error behavior is unchanged, dashboard
  creation is cookie-neutral, success closes/toasts/refetches, failure toasts
  with the error message and does not close/refetch, invalid input makes no
  request, and pagination is not rewritten. Report the verification commands
  run and the skipped browser/build checks in the implementation summary.
