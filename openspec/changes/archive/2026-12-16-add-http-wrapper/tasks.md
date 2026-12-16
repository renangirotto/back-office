# Tasks

## 1. Project scaffolding

- [x] 1.1 Create the `services/` directory and add `services/httpWrapper.ts`;
  verify the file exists and is importable as `@/services/httpWrapper` (the
  `@/*` alias already maps to the repo root).
- [x] 1.2 Add a project-root `.env` containing
  `NEXT_PUBLIC_API_BASE_URL=https://reqres.in`; verify the key uses the
  `NEXT_PUBLIC_` prefix and the value matches the requested base URL.

## 2. Implement the access validator and error

- [x] 2.1 In `services/httpWrapper.ts`, define an `AccessError` class extending
  `Error` with an `error` (code) field, and export the code and expiration
  message constants (`ACCESS_EXPIRED`, `"Your access has expired."`); verify
  `pnpm typecheck` passes.
- [x] 2.2 Implement a `validateAccess` (or `getAccessCookie`) helper that reads
  `document.cookie`, finds and `decodeURIComponent`-decodes the
  `_back-office-access` entry, and `JSON.parse`s it into the
  `{ expiration_date, token, name, role }` shape; verify `pnpm typecheck` passes.
- [x] 2.3 Have the helper parse `expiration_date` with `new Date(...)` and throw
  `AccessError` when the cookie is missing, unparseable, or
  `expiration_date <= Date.now()`; verify `pnpm typecheck` passes.

## 3. Implement the httpRequest wrapper

- [x] 3.1 Implement the generic `httpRequest<T>(path, options?)` signature with
  `method`, `headers`, and `body` options, defaulting `method` to `GET`; verify
  `pnpm typecheck` passes.
- [x] 3.2 Resolve the request URL by joining `path` to
  `process.env.NEXT_PUBLIC_API_BASE_URL` (falling back to `""` when unset) so
  `/api/users` becomes `https://reqres.in/api/users`; verify `pnpm typecheck`
  passes.
- [x] 3.3 Merge default headers (`Content-Type: application/json`) with caller
  headers and serialize a non-string body with `JSON.stringify`; verify
  `pnpm typecheck` passes.
- [x] 3.4 Call the access validator at the top of `httpRequest` so the request
  is never sent when access is expired/missing/invalid; verify `pnpm typecheck`
  passes.
- [x] 3.5 Perform the `fetch`, parse the JSON response body when present (resolve
  `undefined` for bodyless success), and throw an `Error` carrying the HTTP
  status on non-2xx responses; verify `pnpm typecheck` passes.

## 4. Integration verification

- [x] 4.1 Run `pnpm typecheck` and verify it passes with no new errors.
- [x] 4.2 Run `pnpm lint` on `services/httpWrapper.ts` and verify it passes.
- [x] 4.3 Run `pnpm format` on `services/httpWrapper.ts` and verify formatting
  applies cleanly.
- [x] 4.4 Run `pnpm dev` and confirm the app boots and compiles without errors
  in the terminal, then stop it; verify no compile or runtime errors appear.

## 5. Public env configuration

- [x] 5.1 Move the access cookie name out of `services/httpWrapper.ts` into the
  project-root `.env` as `NEXT_PUBLIC_ACCESS_COOKIE_NAME=_back-office-access`
  and read it via `process.env.NEXT_PUBLIC_ACCESS_COOKIE_NAME` in
  `validateAccess()`; verify `pnpm typecheck` and
  `pnpm eslint services/httpWrapper.ts` pass.
- [x] 5.2 Make `.env` a public, versionable env file holding only
  `NEXT_PUBLIC_` client-safe values by adding a `!.env` exception to
  `.gitignore`; verify `git check-ignore -q .env` exits 1 (not ignored) and
  `git status` lists `.env`.
- [x] 5.3 Update the spec, proposal, and design to reflect the env-driven
  cookie name and public `.env`; verify `openspec validate add-http-wrapper`
  passes.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
