# Tasks

## 1. Add the edit-user service

- [x] 1.1 Create `services/edit-user/types.ts` with required `id`, `name`, and
  `email` in `PutEditUserParams`, the two-field `PutEditUserRequest`, a
  `PutEditUserResponse` of `void`, and the project's `ServiceError` shape.
  Verify the file declares all four exports and has no response-format fields
  by reading it back.
- [x] 1.2 Add `services/edit-user/index.ts` exporting `PutEditUser`. Validate
  the identifier (including non-finite numbers and blank strings) and the
  required non-blank name and email before any request; throw displayable
  `ServiceError`s with required-value codes and messages matching the New User
  service's checks. Verify each invalid input returns before the wrapper call.
- [x] 1.3 Build the URL with `encodeURIComponent` and the trimmed identifier,
  send `PUT` with only `{ name, email }` through `httpRequest`, omit
  `requiresAccess`, and normalize thrown request errors to `ServiceError`.
  Verify no `formatters.ts` or direct `fetch` exists and run
  `pnpm eslint services/edit-user` and `pnpm typecheck`; both pass.

## 2. Add mutation feedback and prefill the form

- [x] 2.1 Add `forms/EditUser/hooks/useQuery.ts` returning a TanStack Query
  mutation backed by `PutEditUser`. On success, add the `success` toast titled
  `User updated` with description `The user was updated successfully.` and
  invalidate the `["list-users"]` prefix. On error, add the `error` toast
  titled `Update failed` with `error.message` and do neither cache invalidation
  nor closing. Verify the hook uses the existing `toast` and `useQueryClient`
  modules and that its callbacks contain those exact branches.
- [x] 2.2 Change `forms/EditUser/hooks/useForm.ts` to accept the selected
  target (`id`, `name`, and `email`) and an `onUpdated` callback. Initialize
  Full Name and Email from that target, keep the id out of the form fields, and
  submit `{ id: target.id, name: value.name, email: value.email }` only after
  validation. Guard pending submissions and pass `onUpdated` as the
  `mutate` call's success callback so failures cannot close the Drawer. Verify
  the existing shared schema and submit-then-change timing are unchanged and
  run `pnpm typecheck`.
- [x] 2.3 Update `forms/EditUser/index.tsx` and its exported prop type to accept
  the target and `onUpdated`, pass them to `useForm`, and disable the existing
  Update button while the mutation is pending without changing its variant,
  width, label, or the other button/layout requirements. Verify the form still
  renders only Full Name and Email and run `pnpm eslint forms/EditUser` and
  `pnpm typecheck`; both pass.

## 3. Pass row data and close the Drawer from the Users page

- [x] 3.1 In `app/dashboard/users/page.tsx`, narrow the selected edit target to
  the clicked row's `id`, `name`, and `email` and pass it to a conditionally
  rendered `EditUserForm`; retain the existing per-open key and title data
  flow. Wire `onCancel` and `onUpdated` to close the same Drawer. Verify
  opening two different rows gives the form each row's values and run
  `pnpm typecheck`.
- [x] 3.2 Verify closing by Cancel, dismissal, or reopening resets to the
  selected row because the form remounts, while a failed request never invokes
  `onUpdated` and therefore keeps the entered values in the open form. Confirm
  by inspecting the open/close handlers and mutation success callback wiring.
- [x] 3.3 Confirm the page still queries with `["list-users", page]` derived
  from `useSearchParams()` and adds no navigation, router refresh, or `page`
  rewrite. Confirm the mutation's prefix invalidation is the only refresh
  trigger, so the active route's current `page` query is refetched after
  success and the URL stays unchanged.

## 4. Verify the integrated change

- [x] 4.1 Format the touched files with
  `pnpm prettier --write "services/edit-user/*.ts" "forms/EditUser/**/*.{ts,tsx}" "app/dashboard/users/page.tsx"`,
  then run `pnpm typecheck` and `pnpm lint`; both pass with no new warnings or
  errors, and the formatting diff contains no unrelated files.
- [x] 4.2 Start `pnpm dev`, confirm the server boots with no compile or runtime
  errors in the terminal, then stop it. Do not run browser verification or
  `pnpm build` unless the user later asks for full verification.
- [x] 4.3 Review the final diff against all three delta specs: only the service,
  EditUser form/hook, and Users page integration changed; `PostNewUser`,
  shared validators, Delete, NewUser, dependencies, and the HTTP wrapper are
  untouched. Record the verification commands and the skipped browser/build
  checks in the implementation summary.
