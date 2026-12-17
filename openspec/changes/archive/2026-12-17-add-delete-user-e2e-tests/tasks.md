# Tasks

## 1. Spec setup and dialog entry

- [x] 1.1 Create `e2e/delete-user.spec.ts` with local CORS/preflight helpers allowing `GET, DELETE, OPTIONS`, raw users-list response types, a delete-request recorder that captures method, pathname, and body presence, and a `**/api/users**` mock that handles `GET /api/users?page=1` and `DELETE /api/users/7` while recording and aborting unexpected calls; verify `pnpm exec eslint e2e/delete-user.spec.ts` passes.
- [x] 1.2 Add helpers to seed a future-dated admin `_back-office-access` cookie, mock the users list with `George Edwards` (id `7`) and `Janet Weaver` (id `12`), open `/dashboard/users`, and activate the first row's `Delete user` button; verify the mocked rows are visible at `/dashboard/users` and the confirmation dialog is visible.
- [x] 1.3 Add the dialog-entry test asserting the `Delete user` dialog title, the description `Are you sure you want to delete the user George Edwards?`, visible `Cancel` and `Yes, Delete` buttons, one initial `GET /api/users?page=1`, and zero `DELETE` requests; verify it passes with `pnpm exec playwright test e2e/delete-user.spec.ts --project=chromium`.

## 2. Cancel behavior

- [x] 2.1 Add the cancel test that activates `Cancel` inside the open dialog and asserts the dialog closes, no `DELETE /api/users/<id>` request is sent, no toast is shown, and both original mocked user rows remain displayed; verify the test passes with `pnpm exec playwright test e2e/delete-user.spec.ts --project=chromium`.

## 3. Successful deletion

- [x] 3.1 Add the success test where the mocked `DELETE /api/users/7` returns HTTP 204 and the second `GET /api/users?page=1` response omits user `7`; assert exactly one `DELETE /api/users/7` with no JSON body, the dialog closes, the `User deleted` toast with `The user was deleted successfully.` appears, the second list request occurs, the `George Edwards` row disappears, the `Janet Weaver` row remains, and the pathname remains `/dashboard/users`; verify the test passes with `pnpm exec playwright test e2e/delete-user.spec.ts --project=chromium`.

## 4. Bad-request failure

- [x] 4.1 Add the failure test where the mocked `DELETE /api/users/7` returns HTTP 400 with a JSON error body; assert the `Delete failed` toast with `Request failed with status 400` appears, no `User deleted` toast is shown, the dialog remains open for `George Edwards`, exactly one `DELETE /api/users/7` is sent, and no users-list refetch occurs; verify the test passes with `pnpm exec playwright test e2e/delete-user.spec.ts --project=chromium`.

## 5. Verification

- [x] 5.1 Format the spec with `pnpm exec prettier --write e2e/delete-user.spec.ts` and run `pnpm typecheck` and `pnpm exec eslint e2e/delete-user.spec.ts`; verify all pass.
- [x] 5.2 Run `pnpm exec playwright test e2e/delete-user.spec.ts` across all configured browsers (`chromium`, `firefox`, `webkit`); verify all tests pass in every browser.
