# Proposal

## Why

The application has no shared HTTP client, so every future feature that
consumes an API endpoint would re-implement base-URL wiring, request headers,
and the back-office access check on its own. Introducing one thin wrapper around
`fetch` now gives every service a single place to send requests and to validate
the access cookie configured by `NEXT_PUBLIC_ACCESS_COOKIE_NAME` before each
call, so expired access fails consistently and in a way TanStack Query can
surface.

## What Changes

- Add a `services/` folder holding service modules, importable through the
  existing `@/` path alias as `@/services/...`.
- Add `services/httpWrapper.ts`, the first service module: a typed wrapper
  around the `fetch` API that takes an endpoint path, HTTP method, headers, and
  body, and performs the request against a configured base URL.
- Before every request, validate the access cookie configured by
  `NEXT_PUBLIC_ACCESS_COOKIE_NAME` (set to `_back-office-access`): read the
  cookie, parse its object value, and check the `expiration_date`. If the date
  has already passed, throw an access error with the structure
  `{ error: <code>, message: <expiration message> }`, thrown as an `Error`
  TanStack Query stores as the query error.
- Add a project-root public `.env` file holding only client-safe
  `NEXT_PUBLIC_` values: `NEXT_PUBLIC_API_BASE_URL=https://reqres.in` and
  `NEXT_PUBLIC_ACCESS_COOKIE_NAME=_back-office-access`. Allow it to be
  versioned with a `!.env` exception in `.gitignore`.

## Capabilities

### New Capabilities

- `http-wrapper`: The shared HTTP request wrapper — a typed `fetch` wrapper that
  resolves requests against a configured base URL and, before each request,
  validates the access cookie's `expiration_date`, rejecting expired access
  with a structured error.

### Modified Capabilities

None.

## Impact

- New file `services/httpWrapper.ts`; no existing page, hook, form, or component
  is modified in this change.
- New versionable project-root `.env` file exposing the client-safe
  `NEXT_PUBLIC_API_BASE_URL` and `NEXT_PUBLIC_ACCESS_COOKIE_NAME` variables;
  `.gitignore` gains a `!.env` exception.
- No new dependencies are introduced; the wrapper uses the platform `fetch` API
  and the already-installed TanStack Query, and reads cookies through
  `document.cookie`.
