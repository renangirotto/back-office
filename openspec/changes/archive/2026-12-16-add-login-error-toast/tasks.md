# Tasks

## 1. Toast and Toaster prerequisites

- [x] 1.1 Confirm the existing `components/ui/toast.tsx` is the shadcn Base UI toast: it exports the `toast` manager and `Toaster`, `toast.add(...)` accepts `type: "error"`, and the generated `ToastIcon` renders the error icon for that type; verify by reading the file and the installed Base UI types, and do not re-run `shadcn add` or overwrite the component
- [x] 1.2 Ensure exactly one app-level `<Toaster />` is mounted: check `app/layout.tsx` and `app/providers.tsx` for an existing mount from the concurrent signup work; if none exists, render `<Toaster />` from `@/components/ui/toast` once inside `ThemeProvider` in `app/layout.tsx`, alongside `<Providers>`; verify by reading the layout and running `pnpm typecheck`

## 2. Login error toast

- [x] 2.1 In `forms/Login/hooks/useQuery.ts`, import `toast` from `@/components/ui/toast` and add an `onError` callback to the existing `useMutation` that calls `toast.add({ title: "Login failed", description: error.message, type: "error" })`; keep `mutationFn` and the existing `onSuccess` untouched; verify with `pnpm typecheck` and by reading the hook to confirm the toast has `type: "error"`, carries the service error message, and is not called on the success path

## 3. Integration verification

- [x] 3.1 Run `openspec validate "add-login-error-toast"` and confirm it passes
- [x] 3.2 Run `pnpm typecheck`, `pnpm lint`, and `pnpm format` and confirm they pass and formatting touches only the change's files
- [x] 3.3 Run `pnpm dev`, confirm the app boots and compiles without errors, then stop it; browser verification is optional per `AGENTS.md` and is skipped unless requested

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
