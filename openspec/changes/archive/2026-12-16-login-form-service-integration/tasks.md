# Tasks

## 1. Dashboard route constants

- [x] 1.1 Add a `dashboard` group to `constants/routes.ts` with `home` pointing to `/dashboard/home` and `users` pointing to `/dashboard/users`, keeping the existing `login`, `signup`, and `home` entries; verify with `pnpm typecheck` and by reading the file

## 2. Login query hook

- [x] 2.1 Create `forms/Login/hooks/useQuery.ts` exporting `useLoginQuery()` built on `useMutation` from `@tanstack/react-query`, with `mutationFn` calling `PostLogin({ email, password })` and `onSuccess` reading `result.role` to `router.replace` to `ROUTES.dashboard.users.href` for `"admin"` and `ROUTES.home.href` otherwise; verify with `pnpm typecheck`

## 3. Wire the form submit

- [x] 3.1 In `forms/Login/hooks/useForm.ts`, call `useLoginQuery()` and change the placeholder `onSubmit` to call `login.mutate({ email: value.email, password: value.password })` from the submit callback's `value`, then return `{ form, isPending: login.isPending }`; verify with `pnpm typecheck`

## 4. Submit button loading and disabled state

- [x] 4.1 In `forms/Login/index.tsx`, read `const { form, isPending } = useForm()`, set `disabled={isPending}` on the submit button, and render a loading indicator (spinner or `Loading…` label) while `isPending` is true; verify with `pnpm typecheck` and by reviewing the rendered button

## 5. Integration verification

- [x] 5.1 Run `pnpm typecheck`, `pnpm lint`, and `pnpm format` and verify they pass with no errors
- [x] 5.2 Run `pnpm dev` and verify the app boots and compiles without errors, then stop the server

## 6. Authenticated auth-route guard

- [x] 6.1 Update `proposal.md` and `design.md` and add `specs/auth-provider/spec.md` in the change to specify that a valid session on `/login` or `/signup` redirects to the role's landing route without clearing the session; verify with `openspec validate "login-form-service-integration"`
- [x] 6.2 In `providers/auth-provider.tsx`, redirect a visitor with a valid session who opens `/login` or `/signup` to `ROUTES.dashboard.users.href` when the role is `"admin"` and `ROUTES.home.href` otherwise, without clearing or modifying the cookie; verify with `pnpm typecheck`
- [x] 6.3 Run `pnpm typecheck`, ESLint and Prettier checks on the changed files, and `openspec validate "login-form-service-integration"`; verify they pass with no errors

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
