# Tasks

## 1. HTTP wrapper credentials and headers

- [x] 1.1 Add `NEXT_PUBLIC_API_KEY=reqres_ac31b263e5c343ea986dc3fafbd5b11d` to the project-root `.env` and verify the line is present by reading `.env`
- [x] 1.2 Add a `requiresAccess` option (default `true`) to `HttpRequestOptions` in `services/httpWrapper.ts` and skip `validateAccess()` when it is `false`; verify with `pnpm typecheck`
- [x] 1.3 Attach an `x-api-key` header (from `NEXT_PUBLIC_API_KEY`) and a `user-token` header (from the access cookie `token`, omitted when absent) in `httpRequest`; verify with `pnpm typecheck` and review the header construction

## 2. service-add skill

- [x] 2.1 Create `.agents/skills/service-add/SKILL.md` documenting the inputs to ask (endpoint path, HTTP methods, query params, service name) and the blueprint to emit (`services/<name>/index.ts` with one typed async `<Verb><Name>` function per method and no default export, `types.ts`, optional `formatters.ts`, `@/services/httpWrapper` usage, and the `{ code, message }` error object); verify the file exists and its instructions match the `service-generation` spec

## 3. Login service

- [x] 3.1 Create `services/login/types.ts` with the request body (`{ email, password }`) and the response body (`token`, `support`, `_meta`) types; verify with `pnpm typecheck`
- [x] 3.2 Create `services/login/formatters.ts` exporting the role derivation (`"admin"` for `lindsay.ferguson@reqres.in`, otherwise `"member"`) and the session-cookie value builder (24h expiration, token, empty name, derived role); verify with `pnpm typecheck`
- [x] 3.3 Create `services/login/index.ts` exporting an async `PostLogin` (no default export) that validates `email` and `password` (throwing the `{ code, message }` error object when missing), calls `httpRequest` with `requiresAccess: false`, writes the `_back-office-access` cookie on success, and returns `{ name, role }`; verify with `pnpm typecheck`

## 4. Auth-provider role casing

- [x] 4.1 Change the `ADMIN_ROLE` constant in `providers/auth-provider.tsx` from `"Admin"` to `"admin"`; verify with `pnpm typecheck` and confirm no other `"Admin"` role comparison remains

## 5. Integration verification

- [x] 5.1 Run `pnpm typecheck`, `pnpm lint`, and `pnpm format` and verify they pass with no errors
- [x] 5.2 Run `pnpm dev` and verify the app boots and compiles without errors, then stop the server

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
