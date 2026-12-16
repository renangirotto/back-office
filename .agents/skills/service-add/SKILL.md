---
name: service-add
description: Guide for adding API service modules under services/<name>/ following the project blueprint. Use when creating a new service or adding functions to one; asks for the endpoint path, HTTP methods, query params, and service name, then generates typed async functions that call @/services/httpWrapper and throw TanStack Query consumable { code, message } errors.
user-invocable: true
---

# Service Add

Create or extend an API service module under `services/<name>/` using the shared
HTTP wrapper. Every generated function is typed, asynchronous, validates its
required inputs before sending a request, and throws a `ServiceError` carrying
`code` and `message` so TanStack Query exposes it as the query or mutation
error.

## Inputs

Ask the user for, or infer from the request, the following. Ask only for what
is missing and materially affects the generated code.

1. **Endpoint path** — e.g. `/api/users/` or `/api/users/:id`. Treat `:param`
   segments as path parameters.
2. **HTTP methods** — any combination of `GET`, `POST`, `PUT`, `DELETE`. Create
   one exported function for each requested method.
3. **Query parameters** — for each: name, type, and whether required or
   optional.
4. **Service name** — used for the folder and function names. If the user
   provides one, use it. Otherwise derive it from the endpoint path:
   `/api/users/` → `users`, `/api/users/:id` → `users`. Use the resource
   segment, not the HTTP method or a dynamic `:param` segment. Ask when the
   derivation is ambiguous.
5. **Request body** — shape for methods that send a body, from the user's
   TypeScript type or JSON example.
6. **Response body** — shape of a successful response, from the user's example.
7. **Required data** — which path params, query params, and body fields are
   required. Default to required for any path param and any value needed to
   build the URL; ask if unclear.
8. **Formatting** — whether request or response data needs formatting. Only
   generate `formatters.ts` when the user asks for formatting.
9. **Authentication** — whether the endpoint requires a valid access session.
   Default to authenticated (`requiresAccess` omitted or `true`). Endpoints
   used before a session exists (for example login) pass
   `requiresAccess: false`.

## File layout and naming

```
services/<name>/
  index.ts        # exported async functions, always
  types.ts        # parameter, body, and response types + ServiceError, always
  formatters.ts   # optional, only when formatting is requested
```

- Use the service name as given for the folder (lowercase/kebab-case by
  convention).
- Name each function `Verb` + PascalCase service name, using the method as the
  verb: `GetUsers`, `PostUsers`, `PutUsers`, `DeleteUsers`.
- Export every function as a named export. Do not add a default export.
- Keep functions async and return `Promise<ResponseType>`.

## Blueprint

### `types.ts`

Type every parameter object, request body, and response body. Name them after
the function, e.g. `GetUsersParams`, `PostUsersRequest`, `PostUsersResponse`.
Include the error class:

```ts
export class ServiceError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = "ServiceError"
    this.code = code
  }
}
```

`ServiceError` extends `Error`, so its `message` is readable and it carries
`code`; throw it so TanStack Query surfaces it as the error.

### `index.ts`

Call the shared wrapper — never call `fetch` directly from a service — and pass
the method, typed body, and any query string:

```ts
import { httpRequest } from "@/services/httpWrapper"

import type {
  GetUsersParams,
  GetUsersResponse,
  PostUsersRequest,
  PostUsersResponse,
} from "./types"
import { ServiceError } from "./types"

export async function GetUsers(
  params: GetUsersParams = {}
): Promise<GetUsersResponse> {
  // Validate required values before building the URL or sending anything.
  // Build the query string with URLSearchParams, skipping optional values.
  // Call httpRequest("/api/users", { method: "GET", ... })
}

export async function PostUsers(
  body: PostUsersRequest
): Promise<PostUsersResponse> {
  if (!body?.email) {
    throw new ServiceError("REQUIRED_EMAIL", "Email is required.")
  }
  // return httpRequest("/api/users", { method: "POST", body })
}
```

- **Required data**: validate path identifiers, required query params, and
  required body fields at the top of each function. Throw `ServiceError` with a
  related code (for example `REQUIRED_ID`, `REQUIRED_EMAIL`) and a
  user-displayable message; do not call `httpRequest` when data is missing.
- **Path params**: replace `:id` with `encodeURIComponent(id)` after
  validating `id` is present.
- **Query params**: add only defined values with `URLSearchParams`; validate
  required ones before the request.
- **Request errors**: catch errors from `httpRequest` and throw a
  `ServiceError` whose `code` is the request status code when available (or a
  related code such as `REQUEST_ERROR`) and whose `message` is suitable for
  display to the user. The error must be thrown so TanStack Query receives it
  as its error.
- **Headers**: do not set `x-api-key` or `user-token` in the service. The
  shared wrapper adds them to every request. It validates the access cookie by
  default; pass `requiresAccess: false` only for endpoints that must run
  without a session.
- Return the typed response, applying any requested response formatter.

### `formatters.ts`

Generate this file only when the user asks to format request or response data.
Export named formatter functions (no default export) and call them from
`index.ts` at the point where the request is built or the response is returned.

## Steps

1. Gather the inputs above; ask the user for anything missing that changes the
   generated code.
2. Determine the service name (use the user's name or derive it from the path).
3. Create `services/<name>/types.ts` with the typed params, bodies, response,
   and `ServiceError`.
4. If formatting was requested, create `services/<name>/formatters.ts` with the
   named formatter functions.
5. Create `services/<name>/index.ts` with one exported async function per
   requested method, validating required data first, calling `httpRequest`
   from `@/services/httpWrapper`, and throwing `ServiceError` on missing data
   or request failures.
6. Verify with `pnpm typecheck`, `pnpm lint`, and format the touched files
   (for example `pnpm prettier --write "services/<name>/*.ts"`).
