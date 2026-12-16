# Proposal

## Why

Services in this app have no shared blueprint: each API integration would be
hand-written with ad-hoc structure, typing, and error handling, and none of
them yet attach the required API-key and user-token headers. We need a reusable
`service-add` skill that generates consistent, typed, TanStack-Query-friendly
service modules, plus the header/credentials plumbing and a first login service
to prove and exercise the blueprint.

## What Changes

- Add a `service-add` skill (`.agents/skills/service-add/SKILL.md`) that asks
  for the endpoint path, HTTP methods, query params, and service name, then
  generates `services/<name>/index.ts` with one typed async function per method
  (`Get`/`Post`/`Put`/`Delete`, no default export), a `types.ts`, and an
  optional `formatters.ts`, all calling `@/services/httpWrapper`.
- Extend `services/httpWrapper.ts` to attach an `x-api-key` header (from
  `NEXT_PUBLIC_API_KEY`) and a `user-token` header (from the
  `_back-office-access` cookie token) to every request, and to allow requests
  without a valid access cookie (required for the login endpoint).
- Add `NEXT_PUBLIC_API_KEY=reqres_ac31b263e5c343ea986dc3fafbd5b11d` to `.env`.
- Add the first service `services/login/` (POST `/api/login`) that types the
  request and response, validates required `email`/`password`, writes the
  `_back-office-access` cookie (24h expiration, token from the response, empty
  name, role derived from the email), and returns `{ name, role }`.
- Change the auth-provider's admin role check from `"Admin"` to `"admin"` so
  the lowercase roles produced by login are recognized.

## Capabilities

### New Capabilities

- `service-generation`: the `service-add` skill and the service module
  blueprint it enforces — the inputs it asks for, the `services/<name>/` file
  layout, the typed async functions per HTTP method, the shared error object
  shape, and the use of `@/services/httpWrapper`.
- `login-service`: the login service module — the typed `POST /api/login`
  contract, the session cookie write, role derivation from the email, and the
  `{ name, role }` return value.

### Modified Capabilities

- `http-wrapper`: adds `x-api-key` and `user-token` request headers, the
  `NEXT_PUBLIC_API_KEY` environment variable, and support for requests that do
  not require a valid access cookie.
- `auth-provider`: the admin role comparison changes from `"Admin"` to
  `"admin"`.

## Impact

- `.env`: adds `NEXT_PUBLIC_API_KEY`.
- `services/httpWrapper.ts`: header injection and an unauthenticated-request
  path.
- `.agents/skills/service-add/SKILL.md`: new skill.
- `services/login/{index.ts,types.ts,formatters.ts}`: new service module.
- `providers/auth-provider.tsx`: admin role constant.
- No new dependencies.
