# Tasks

## 1. Spec setup and drawer entry

- [x] 1.1 Create `e2e/new-user.spec.ts` with local CORS/preflight helpers allowing `GET, POST, OPTIONS`, raw users-list and registration response types, and per-test request recorders; verify `pnpm exec eslint e2e/new-user.spec.ts` passes.
- [x] 1.2 Add helpers to seed a future-dated admin `_back-office-access` cookie, mock `GET /api/users?page=1`, and open `/dashboard/users`; verify the mocked user rows are visible at `/dashboard/users`.
- [x] 1.3 Add a test that activates the `New user` button above the table and asserts the `Add new user` drawer with its four empty fields and no validation errors is visible; verify it passes with `pnpm exec playwright test e2e/new-user.spec.ts --project=chromium`.

## 2. Field validation coverage

- [x] 2.1 Add a guard route for `**/api/register` that fulfills preflight, records, and aborts non-preflight requests; verify each validation test records zero registration requests.
- [x] 2.2 Add the empty-submission test asserting `Full name is required.`, `Email is required.`, `Password is required.`, and `Confirm password is required.`, drawer remains open, and no registration request; verify the test passes.
- [x] 2.3 Add parameterized invalid-field tests covering single-part and short-part full names (`Enter a first name and at least one surname, each at least 2 characters.`), malformed email (`Enter a valid email address.`), seven-character password (`Password must be at least 8 characters.`), and mismatched confirmation (`Passwords do not match.`), each with no registration request; verify all pass.
- [x] 2.4 Add the `POST /api/register` failure test returning HTTP 400 and assert `User creation failed`, `Request failed with status 400`, no `User created` toast, drawer open with entered values, and no list refetch; verify the test passes.

## 3. Successful submission coverage

- [x] 3.1 Add the successful-submission test with a valid name, email, matching passwords, and a mocked HTTP 200 registration response; assert one `POST /api/register` with the split `first_name`/`last_name`, email, password, and no confirmation-password field; verify the test passes.
- [x] 3.2 Extend the success test to assert the drawer closes, the `User created` toast with `The user was created successfully.` appears, a second `GET /api/users?page=1` refreshes the list, the created user row is displayed, and the pathname remains `/dashboard/users`; verify the test passes.

## 4. Verification

- [x] 4.1 Format the spec with `pnpm exec prettier --write e2e/new-user.spec.ts` and run `pnpm typecheck` and `pnpm exec eslint e2e/new-user.spec.ts`; verify all pass.
- [x] 4.2 Run `pnpm exec playwright test e2e/new-user.spec.ts` across all configured browsers (`chromium`, `firefox`, `webkit`); verify all tests pass in every browser.
