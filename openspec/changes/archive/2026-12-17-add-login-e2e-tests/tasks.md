# Tasks

## 1. Configure Playwright and the login form

- [x] 1.1 Add `use.baseURL` of `http://localhost:3000` and a `webServer` block
  (command `pnpm dev`, url `http://localhost:3000`,
  `reuseExistingServer: !process.env.CI`) to `playwright.config.ts`. Verify by
  running `pnpm exec playwright test --list` with a dev server available; the
  command must list tests without a config error.
- [x] 1.2 Add `noValidate` to the login `<form>` in `forms/Login/index.tsx` so
  native browser email validation does not block submission and the zod
  `Enter a valid email address.` error can render. Verify the rendered form
  has the attribute and the invalid-email scenario passes with the zod error
  visible and no login request sent.

## 2. Add the login e2e spec with route mocks

- [x] 2.1 Create `e2e/login.spec.ts` with the empty-submit scenario: navigate to
  `/login`, submit with both fields empty, and assert `Email is required.` and
  `Password is required.` are visible while a `**/api/login` mock was never
  called. Verify by running `pnpm exec playwright test e2e/login.spec.ts -g
  "empty"` and confirming it passes.
- [x] 2.2 Add the invalid-email scenario: fill an invalid email and a valid
  password, submit, and assert `Enter a valid email address.` is visible while
  no login request was sent. Verify by running the spec filtered to this
  scenario and confirming it passes.
- [x] 2.3 Add the failed-login scenario: mock `**/api/login` with an HTTP `400`
  response, submit `eve.holt@reqres.in` / `cityslicka`, and assert a toast
  titled `Login failed` appears and the URL stays on `/login`. Verify by
  running the spec filtered to this scenario and confirming it passes.
- [x] 2.4 Add the success-redirect scenario: mock `**/api/login` with a `200`
  body containing a `token`, mock `**/api/users**` with a minimal list body,
  submit `eve.holt@reqres.in` / `cityslicka`, and assert the URL becomes
  `/dashboard/users`. Verify by running the spec filtered to this scenario and
  confirming it passes.

## 3. Remove the placeholder and verify the full suite

- [x] 3.1 Delete `e2e/example.spec.ts`, which navigates to the external
  playwright.dev site. Verify `pnpm exec playwright test --list` no longer
  lists the placeholder tests.
- [x] 3.2 Run `pnpm exec playwright test e2e/login.spec.ts` and confirm all
  four scenarios pass with no request reaching the real API. Verify the run
  exits `0` with no failures.
- [x] 3.3 Run `pnpm typecheck` and `pnpm lint`; both must pass with no new
  errors or warnings from the new spec and config. Verify both commands exit
  `0`.
