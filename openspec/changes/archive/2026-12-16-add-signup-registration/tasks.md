# Tasks

## 1. NewUser service module

- [x] 1.1 Create `services/new-user/types.ts` with `PostNewUserRequest` (`first_name`, `last_name`, `email`, `password`), the response types including `id`, `token`, `support`, and `_meta`, `NewUserResult` (`name`, `role`), and `ServiceError`; verify with `pnpm typecheck`
- [x] 1.2 Create `services/new-user/formatters.ts` exporting `splitFullName(name)` (first token + remaining tokens joined by a single space) and `buildAccessCookie(firstName, lastName, token)` (expiration 24h, token, name `first + " " + last`, role `"member"`); verify with `pnpm typecheck`
- [x] 1.3 Create `services/new-user/index.ts` exporting `PostNewUser(body)` that validates all four fields, calls `httpRequest("/api/register", { method: "POST", requiresAccess: false })`, builds and writes the access cookie on success, and returns `{ name, role }`; verify with `pnpm typecheck`

## 2. shadcn Base UI toast

- [x] 2.1 Add the toast component with `pnpm dlx shadcn@latest add toast`; read the generated `components/ui/toast.tsx` and confirm the Base UI `toast.add()` API and the error/destructive variant it exposes
- [x] 2.2 Mount `<Toaster />` from `@/components/ui/toast` once in `app/layout.tsx`; verify with `pnpm typecheck` and by reading the layout

## 3. Signup query hook

- [x] 3.1 Create `forms/Signup/hooks/useQuery.ts` exporting `useSignupQuery()` built on `useMutation`, with `mutationFn` mapping `{ name, email, password }` to `PostNewUser({ first_name, last_name, email, password })` via `splitFullName`, `onSuccess` calling `router.replace(ROUTES.home.href)`, and `onError` dispatching an error toast with `error.message`; verify with `pnpm typecheck`

## 4. Wire the form submit and button state

- [x] 4.1 In `forms/Signup/hooks/useForm.ts`, call `useSignupQuery()`, change the placeholder `onSubmit` to `signup.mutate({ name: value.name, email: value.email, password: value.password })`, and return `{ form, isPending: signup.isPending }`; verify with `pnpm typecheck`
- [x] 4.2 In `forms/Signup/index.tsx`, read `const { form, isPending } = useForm()`, set `disabled={isPending}` on the Create Account button, and render a loading indicator while `isPending` is true; verify with `pnpm typecheck` and by reviewing the rendered button

## 5. Integration verification

- [x] 5.1 Run `openspec validate "add-signup-registration"` and confirm it passes
- [x] 5.2 Run `pnpm typecheck`, `pnpm lint`, and `pnpm format` and confirm they pass with no errors
- [x] 5.3 Run `pnpm dev` and confirm the app boots and compiles without errors, then stop the server

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
