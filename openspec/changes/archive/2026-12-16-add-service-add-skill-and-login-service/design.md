# Design

## Context

The app uses a client-only shared HTTP wrapper (`@/services/httpWrapper`) that
resolves paths against `NEXT_PUBLIC_API_BASE_URL` (`https://reqres.in`) and
validates the access cookie named by `NEXT_PUBLIC_ACCESS_COOKIE_NAME`
(`_back-office-access`) before every request, throwing an `AccessError` when it
is missing or expired. It exposes `httpRequest<T>(path, options)` with
`method`, `headers`, and `body`, and today adds only `Content-Type:
application/json` plus caller-supplied headers.

Two gaps follow from that. First, the wrapper adds neither `x-api-key` nor
`user-token`. Second, because it throws before every request when no access
cookie exists, the login service would never be able to call `/api/login` (the
request that creates the cookie in the first place).

Project skills live at `.agents/skills/<name>/SKILL.md` with YAML frontmatter
(`name`, `description`, `user-invocable`); `tanstack-form` is the reference.
The auth-provider (`providers/auth-provider.tsx`) currently treats the
capitalized role `"Admin"` as the admin role, while the login service will now
write lowercase `"admin"`/`"member"`.

## Goals / Non-Goals

**Goals:**

- A reusable `service-add` skill that generates consistent, typed service
  modules.
- Central `x-api-key` and `user-token` header injection, with an opt-out from
  access validation for unauthenticated endpoints.
- A working `services/login/` module that writes the session cookie and returns
  `{ name, role }`.
- Lowercase role values across the app.

**Non-Goals:**

- Wiring the login service into `forms/Login/` or a TanStack Query hook/UI.
- Signup, logout, token refresh, or server-side auth.
- A code-generation CLI; the skill is an agent instruction file.

## Decisions

### 1. Skill lives at `.agents/skills/service-add/SKILL.md`

Match the existing skill convention (`tanstack-form`, `shadcn`). The skill
documents the inputs to ask for and the blueprint to emit, and references
`@/services/httpWrapper` and the `@/*` alias (project root).

### 2. Header injection happens centrally in the wrapper

Add the headers inside `httpRequest` so every service gets them without
repeating the logic. `x-api-key` is read from `NEXT_PUBLIC_API_KEY`;
`user-token` is the `token` field of the access cookie when present, otherwise
no `user-token` value is set.

### 3. Opt-out flag for access validation

Add an option to `HttpRequestOptions` (e.g. `requiresAccess?: boolean`,
defaulting to `true`). When `false`, `httpRequest` skips `validateAccess()`, so
the login endpoint can run before a cookie exists; authenticated services keep
the default. Alternatives considered: a separate unauthenticated fetch helper
(rejected — duplicates URL/header/body logic) and making `validateAccess()`
non-throwing globally (rejected — would silently drop the access guard).

### 4. API key env name is `NEXT_PUBLIC_API_KEY`

The wrapper is client-only and reads `process.env.*` in the browser, so the key
must carry the `NEXT_PUBLIC_` prefix for Next.js to inline it. The user's
"API_KEY" therefore maps to `NEXT_PUBLIC_API_KEY`, consistent with the existing
`.env` holding only `NEXT_PUBLIC_` variables.

### 5. Session cookie shape and expiry

Write the cookie named by `NEXT_PUBLIC_ACCESS_COOKIE_NAME` as a JSON object
`{ expiration_date, token, name, role }` matching the existing
`BackOfficeAccessCookie` type and `validateAccess()` parsing. `expiration_date`
is `new Date(Date.now() + 86400 * 1000).toUTCString()` (24h); `token` comes
from the response `token`; `name` is `""`; `role` is derived from the email.

### 6. Role values are lowercase

`role` is `"admin"` when the email is `lindsay.ferguson@reqres.in`, otherwise
`"member"`. The auth-provider's `ADMIN_ROLE` constant changes from `"Admin"` to
`"admin"` so the dashboard check matches, aligning with the already-lowercase
mock data in `app/dashboard/users/page.tsx`.

### 7. Login service module files

`services/login/index.ts` exports the typed async function (no default export).
Per the blueprint's `<Verb><Name>` naming, the single POST method is
`PostLogin`. `services/login/types.ts` holds the request and response types,
and `services/login/formatters.ts` holds the role derivation and cookie-value
building (the formatting the login flow needs).

### 8. Return value vs cookie side effect

`PostLogin` returns `{ name, role }` as requested, while the full session
(`token`, `expiration_date`, `name`, `role`) is written to the cookie as a side
effect. The raw `token` is not part of the returned object.

## Risks / Trade-offs

- [Public API key ships in the client bundle] → It is a public test key by
  design, so there is no secret to protect.
- [The opt-out flag could be misused] → It defaults to `requiresAccess: true`;
  only login (and future unauthenticated endpoints) pass `false`.
- [Role casing changes from `"Admin"` to `"admin"`] → No login exists yet, so
  no stored sessions need migration; any pre-existing `"Admin"` cookie is
  treated as non-admin until re-login.
- [Login method ambiguity] → Resolved with the user: `POST /api/login`.

## Migration Plan

No data migration. Ship is a code plus `.env` change. Any session cookie
written with `"Admin"` before this change simply requires a fresh login.
Rollback is independent per concern: restore the `ADMIN_ROLE` value, or remove
the header injection, without affecting the other.

## Open Questions

None.
