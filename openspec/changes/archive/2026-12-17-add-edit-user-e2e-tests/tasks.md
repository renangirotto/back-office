# Tasks

## 1. Build the spec foundation and drawer-opening coverage

- [x] 1.1 Create `e2e/edit-user.spec.ts` with local CORS/preflight handling
  allowing `GET, PUT, OPTIONS`, per-test request recording, the admin
  `_back-office-access` cookie helper, contract-valid initial and refreshed
  raw users-list fixtures, and a `**/api/users**` route handler that dispatches
  by method/path. Include an unhandled-request guard so no users API call can
  leave the browser. Verify the spec compiles with `pnpm typecheck`.
- [x] 1.2 Add the opening test: seed the admin cookie, mock
  `GET /api/users?page=1` with the two-row list, open `/dashboard/users`,
  assert the pathname remains `/dashboard/users`, click the `Edit user` button
  inside the first row for `George Edwards`, and assert the Drawer titled
  `Edit User George Edwards` opens with prefilled Full Name/Email and no
  validation errors. Verify with
  `pnpm exec playwright test e2e/edit-user.spec.ts --project=chromium -g "opens the edit user drawer"`.

## 2. Add validation coverage

- [x] 2.1 Add the empty-submission test: open the Drawer, clear Full Name and
  Email, click Update, assert `Full name is required.` and
  `Email is required.` are visible, assert the Drawer remains open, and assert
  no `PUT` request was recorded. Verify the test passes with
  `--project=chromium` and a filter selecting the empty-submission test.
- [x] 2.2 Add the full-name validation cases for `John` and `John S` with the
  email left valid. For each case, assert the exact full-name format error, the
  Drawer remains open, and no `PUT` request was recorded. Verify both cases pass
  with `--project=chromium`.
- [x] 2.3 Add the malformed-email test with Full Name left valid: set Email to
  `not-an-email`, click Update, assert `Enter a valid email address.`, assert
  the Drawer remains open, and assert no `PUT` request was recorded. Verify the
  test passes with `--project=chromium`.

## 3. Add failed and successful update coverage

- [x] 3.1 Add the failed-update test: edit the form to valid values, mock
  `PUT /api/users/7` with HTTP `400` and a JSON error body, click Update, and
  assert the `Update failed` toast shows `Request failed with status 400`,
  no `User updated` toast appears, the Drawer stays open with the entered
  values, exactly one `PUT` with the expected body was recorded, and no second
  users-list `GET` occurred. Verify the test passes with `--project=chromium`.
- [x] 3.2 Add the successful-update test: edit the form to `George Updated` and
  `george.updated@example.com`, mock `PUT /api/users/7` with HTTP `204`, and
  make the second list `GET` return the refreshed row. Assert one `PUT` with
  the literal `{ "name": "George Updated", "email": "george.updated@example.com" }`
  body and no `id`, the Drawer closes, the `User updated` toast with
  `The user was updated successfully.` is visible, a second
  `GET /api/users?page=1` occurs, the refreshed row values are displayed, and
  the pathname remains `/dashboard/users`. Verify the test passes with
  `--project=chromium`.

## 4. Verify the focused spec

- [x] 4.1 Format the new spec with
  `pnpm exec prettier --write e2e/edit-user.spec.ts`, then run
  `pnpm typecheck` and `pnpm exec eslint e2e/edit-user.spec.ts`. Verify all
  three commands exit successfully.
- [x] 4.2 Run `pnpm exec playwright test e2e/edit-user.spec.ts` without a
  project filter and verify every scenario passes in Chromium, Firefox, and
  WebKit. If a configured browser cannot run, record the limitation rather than
  skipping it silently.
- [x] 4.3 Review the implementation diff and verify that the only application
  file added is `e2e/edit-user.spec.ts`, with no production code, Playwright
  configuration, dependency, or existing e2e spec changes.
