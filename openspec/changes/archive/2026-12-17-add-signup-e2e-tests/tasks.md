# Tasks

## 1. Build the signup spec and validation coverage

- [x] 1.1 Create `e2e/signup.spec.ts` with local CORS/preflight and request
  recording helpers, the React-hydration wait, accessible locators, and the
  empty-submit test. Register a recording handler that aborts unexpected
  registration calls; assert the four required field messages are visible
  before confirming no non-preflight registration call was recorded. Verify by
  running `pnpm exec playwright test e2e/signup.spec.ts --project=chromium -g
  "required"` and confirming it passes.
- [x] 1.2 Add the full-name cases (`John` and `John S`) and malformed-email case
  (`not-an-email`) to the validation matrix. Fill all other fields with valid
  values, wait for the exact field error, and assert no registration request
  was recorded. Verify the new cases pass by running the spec with
  `--project=chromium` filtered to those test titles.
- [x] 1.3 Add the seven-character password case (with a matching seven-character
  confirmation) and the mismatched-confirmation case (`12345678` versus
  `12345679`). Wait for each exact field error and assert no registration
  request was recorded. Verify both cases pass with `--project=chromium` and a
  filter selecting those test titles.

## 2. Add registration outcomes and sign-in navigation

- [x] 2.1 Add the failed-registration test: mock `POST /api/register` with HTTP
  `400` and a JSON body, submit valid values, assert the `Registration failed`
  toast shows `Request failed with status 400`, assert the pathname remains
  `/signup`, and assert exactly one request carried the expected raw payload.
  Verify the new test passes with `--project=chromium`.
- [x] 2.2 Add the successful-registration test: mock `POST /api/register` with
  the contract-valid response containing a token from `design.md`, submit the
  valid values, and assert exactly one request with the literal mapped body.
  Then assert the pathname is `/home`, `Hello, Ada.` is visible, and `This is a
  member access role.` is visible. Verify the new test passes with
  `--project=chromium`.
- [x] 2.3 Add the link-navigation test: open `/signup`, select the `Sign in`
  link by role, assert the pathname becomes `/login`, assert the heading `Login
  to your account` is visible, and confirm no registration request occurred.
  Verify the new test passes with `--project=chromium`.

## 3. Verify the focused spec

- [x] 3.1 Format the new spec with
  `pnpm exec prettier --write e2e/signup.spec.ts`, then run `pnpm typecheck`
  and `pnpm exec eslint e2e/signup.spec.ts`. Verify all three commands exit
  successfully.
- [x] 3.2 Run `pnpm exec playwright test e2e/signup.spec.ts` without a project
  filter and verify every scenario passes in Chromium, Firefox, and WebKit. If
  a configured browser cannot run, record the limitation rather than skipping
  it silently.
- [x] 3.3 Review the implementation diff and verify that the only application
  code added is `e2e/signup.spec.ts`, with no production code, Playwright
  configuration, dependency, or existing login spec changes.
