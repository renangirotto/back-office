# Design

## Context

See [proposal.md](./proposal.md) for the motivation and
[specs/http-wrapper/spec.md](./specs/http-wrapper/spec.md) for the required
behavior.

The project is Next.js 16.4.6 with the App Router, no `src` directory, and a
`@/*` path alias mapping to the repository root (`tsconfig.json`), so a new
`services/httpWrapper.ts` file is already importable as
`@/services/httpWrapper`. TanStack Query v5 is wired in `app/providers.tsx`, and
no cookie-handling library is installed. `.gitignore` ignores `.env*` files
except the project-root `.env`, which is kept versionable via `!.env`. There
is no automated test setup.

The wrapper's access check reads a browser cookie, so it is a client-side
utility that touches `document`. Requests will be sent from the browser against
the public reqres.in base URL.

## Goals / Non-Goals

**Goals:**

- One typed entry point that resolves a path against a base URL and performs
  the `fetch` with a method, headers, and optional body.
- A single access validator that runs before every request and throws a
  structured error when the access cookie is expired, missing, or unreadable.
- A versionable project-root `.env` exposing only client-safe `NEXT_PUBLIC_`
  variables: the base URL and the access cookie name.

**Non-Goals:**

- Building concrete service modules beyond the wrapper (no users/posts services
  yet).
- Server-side cookie handling or `cookies()` from `next/headers`; the check is
  browser-only.
- Authentication/login flow changes, token refresh, or cookie writing.
- Retry, cancellation, interceptors, or request caching beyond what `fetch` and
  TanStack Query already provide.
- Automated tests, since the project has no test framework yet.

## Decisions

### Single file `services/httpWrapper.ts`

Keep everything in one module as the request asks: the wrapper, the access
validator, the error type, and the access constants. No `services/index.ts`
barrel is added yet, since the first service is the wrapper itself; a barrel
can be introduced when more service modules exist.

### Client-side module reading `document.cookie`

The `_back-office-access` cookie lives in the browser, and no cookie library is
installed, so the validator parses `document.cookie` directly. The module is a
plain TypeScript module (no `"use client"` directive needed); it must only be
called where `document` is defined (client components, TanStack Query hooks).

### Public environment file `.env`

Add a project-root `.env` holding only client-safe values:

```
NEXT_PUBLIC_API_BASE_URL=https://reqres.in
NEXT_PUBLIC_ACCESS_COOKIE_NAME=_back-office-access
```

The `NEXT_PUBLIC_` prefix is required so Next.js inlines both values into the
client bundle where the wrapper runs; a non-prefixed variable would be
undefined in the wrapper. `.gitignore` still ignores `.env*` for local/private
files, but the explicit `!.env` exception makes the project-root `.env`
versionable. Only `NEXT_PUBLIC_` permission-free values belong in it. The
wrapper reads the base URL from `NEXT_PUBLIC_API_BASE_URL` and the access
cookie name from `NEXT_PUBLIC_ACCESS_COOKIE_NAME`.

### Wrapper signature

Expose a generic function shaped for "just inform the endpoint path, method,
headers, body":

```ts
httpRequest<T>(
  path: string,
  options?: {
    method?: string
    headers?: HeadersInit
    body?: unknown
  }
): Promise<T>
```

- `path` is the endpoint path (e.g. `/api/users`); it is joined to the base URL.
- `method` defaults to `GET`.
- `headers` default to `{ "Content-Type": "application/json" }`; caller headers
  are merged over the defaults.
- `body`, when present and not already a `string`, `FormData`, or
  `URLSearchParams`, is serialized with `JSON.stringify`.
- The response body is parsed as JSON when present; a bodyless success (e.g.
  `204`) resolves to `undefined`. Non-2xx responses throw an `Error` carrying the
  HTTP status.

**Alternatives considered:** a config-object style
(`httpRequest({ url, method, ... })`) reads more like `fetch`, but the request
explicitly wants callers to supply only path/method/headers/body, so `path` plus
an options object keeps the common case short.

### Access validator inside the wrapper

An internal `validateAccess()` (or `getAccessCookie()`) runs at the top of
`httpRequest` before `fetch`. It:

1. Reads the cookie name from `process.env.NEXT_PUBLIC_ACCESS_COOKIE_NAME`,
   reads `document.cookie`, finds the matching entry (configured as
   `_back-office-access=`), and `decodeURIComponent`-decodes it.
2. `JSON.parse`s the value into
   `{ expiration_date: string; token: string; name: string; role: string }`.
3. Parses `expiration_date` with `new Date(...)` and compares it to `Date.now()`.

If the cookie is missing, the JSON is invalid, or `expiration_date <= now`, the
validator throws the access error; otherwise the request proceeds. Using
`new Date(expiration_date) <= new Date()` treats an exactly-current date as
expired, matching "has passed the actual time".

### Structured access error

Define an error that TanStack Query can store and consumers can inspect:

```ts
export class AccessError extends Error {
  readonly error: string
  constructor(code: string, message: string) {
    super(message)
    this.name = "AccessError"
    this.error = code
  }
}
```

TanStack Query stores whatever the query function throws as its `error` state,
so throwing an `Error` instance (not a bare object) keeps `error.name`,
`error.error`, and `error.message` all available to callers. This satisfies the
required structure `{ error: <code>, message: <expiration message> }` while
remaining a proper `Error`.

**Assumption — code and message values:** the request names the fields but not
their exact values, so the change uses `ACCESS_EXPIRED_CODE = "400"` and
`ACCESS_EXPIRED_MESSAGE = "Your access has expired."`, exported as constants so
they are easy to change. Any access failure — expired, missing, or unreadable
cookie — throws the same code, since the observable outcome is identical
(access denied).

### Base URL joining

Resolve the final URL as `new URL(path, baseUrl)` so a path with or without a
leading slash joins correctly against
`process.env.NEXT_PUBLIC_API_BASE_URL`. Fall back to `""` if the variable is
unset so an explicit absolute path still works.

## Risks / Trade-offs

- `.env` is versionable and holds only client-safe `NEXT_PUBLIC_` values, so a
  future secret accidentally added there would be committed. → Keep secrets out
  of the project-root `.env` (use `.env.local`, which stays ignored) and review
  `.env` before committing.
- `document.cookie` parsing is manual and brittle if the cookie value ever stops
  being JSON. → The validator fails closed (throws the access error) rather than
  sending the request.
- The wrapper is client-only; importing it in a Server Component would reference
  `document` and fail at render time. → Document that it is for client code and
  TanStack Query hooks.
- Non-2xx handling is minimal and does not map backend error bodies yet. → Keep
  it to a status-carrying `Error`; refine when a real API contract exists.

## Migration Plan

This is an additive change: a new `services/httpWrapper.ts`, a new root public
`.env`, and a `!.env` exception in `.gitignore`. No existing code imports the
wrapper, so nothing to migrate. To roll back, delete `services/httpWrapper.ts`
and `.env`, and remove the `!.env` line from `.gitignore`. Changes to `.env`
take effect after restarting `pnpm dev`, because `NEXT_PUBLIC_*` values are
inlined at dev compile time.
