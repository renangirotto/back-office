# Design

## Context

The `/dashboard/users` page is a client component that renders a hard-coded
`users` array in a table and opens two drawers (New user, Edit user) that are not
yet wired to data. The project already has:

- a shared `httpRequest` wrapper (`services/httpWrapper.ts`) that resolves paths
  against `NEXT_PUBLIC_API_BASE_URL`, validates the access cookie, and attaches
  `x-api-key` and `user-token` headers automatically;
- a service blueprint (`services/<name>/{index.ts,types.ts,formatters.ts}`) used
  by `login` and `new-user`, each throwing a `ServiceError` that TanStack Query
  surfaces as the query error;
- a TanStack Query client mounted in `app/providers.tsx`.

See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**

- A typed `list-users` service that returns `{ users, page, total_pages }` with a
  merged `name` and a derived `role` per user.
- The users page fetches the list on load and renders the returned users.
- A shadcn pagination control driven by the `page` URL query parameter.

**Non-Goals:**

- No changes to the New user / Edit user drawers or their forms.
- No server-side rendering of the list; this stays a client-side fetch.
- No changes to `httpWrapper` or its headers.

## Decisions

### 1. Service shape follows the existing blueprint

Create `services/list-users/` with `types.ts`, `formatters.ts`, and `index.ts`,
exporting one async function `GetListUsers(params?: GetListUsersParams)`.

- `types.ts`: `GetListUsersParams { page?: number }`, `ListUsersUser`,
  `GetListUsersResponse`, the raw API response type, `UserRole`, and
  `ServiceError`.
- `formatters.ts`: `formatUser(raw)` and `formatListUsersResponse(raw)`.
- `index.ts`: build the query string with `URLSearchParams`, defaulting `page`
  to `1`, call `httpRequest<RawResponse>("/api/users?<query>")`, map the result
  through the formatter, and catch request errors into `ServiceError`.

Alternative considered: fetching inline in the page. Rejected because it breaks
the service blueprint, loses the typed request/response contract, and duplicates
error handling.

### 2. Response normalization lives in the service

The raw ReqRes response carries `page`, `per_page`, `total`, `total_pages`,
`data`, `support`, and `_meta`. The service returns only `users` (from `data`),
`page`, and `total_pages`, dropping the rest. For each raw user,
`formatUser` builds `name` from `first_name` + " " + `last_name`, keeps `id`,
`email`, and `avatar` as returned, and adds `role` derived from email
(`admin` for `eve.holt@reqres.in`, otherwise `member`). The admin email matches
the existing `login/formatters.ts` rule.

Alternative considered: normalizing in the page. Rejected because the service is
the single contract for this endpoint and the page should stay a thin consumer.

### 3. Token header stays in the wrapper

No `user-token` or `x-api-key` code is added to the service. The shared wrapper
already attaches `user-token` from the access cookie token and `x-api-key` from
`NEXT_PUBLIC_API_KEY` on every request, and validates access by default. The
list request uses the wrapper default (`requiresAccess` omitted). This matches
the user's confirmation to rely on the existing `user-token` header.

### 4. Data fetching via `useQuery`, keyed by page

The page uses TanStack Query `useQuery` with `queryKey: ["list-users", page]`
and `queryFn: () => GetListUsers({ page })`. Changing the page changes the key,
so navigating to a new page triggers a fresh fetch. Optionally use
`placeholderData` to keep the previous page visible while the next loads and
avoid a blank table between pages.

### 5. Current page comes from the URL, read under Suspense

The page derives the current page from the `page` query parameter via
`useSearchParams` (a client hook). Next.js 16 requires a component that calls
`useSearchParams` to be wrapped in a `<Suspense>` boundary, or a static build
fails. To satisfy this, `app/dashboard/users/page.tsx` becomes a thin default
export that renders `<Suspense fallback={...}>` around an inner client
component (in the same file or a sibling) that owns the query, table,
pagination, and drawers and calls `useSearchParams`. Parsing: `Number(page)`
when it is a positive integer, otherwise `1`.

### 6. Pagination uses the shadcn component and navigates via URL

Add the pagination component with `pnpm dlx shadcn@latest add pagination`
(the project uses pnpm). The control renders prev, numbered pages, and next from
`page` and `total_pages`, with each page a link to `/dashboard/users?page=N`.
Prev is disabled on page `1`; next is disabled on `total_pages`. The exact part
names (e.g. `Pagination`, `PaginationList`, `PaginationLink`, `PaginationPrev`,
`PaginationNext`) depend on the base (`base-rhea` / Base UI), so confirm with
`pnpm dlx shadcn@latest docs pagination` at implementation time and compose the
links with Next.js navigation.

## Risks / Trade-offs

- [A client component calling `useSearchParams` without a Suspense boundary
  breaks the production build] → isolate the call inside a Suspense-wrapped
  component.
- [Invalid or out-of-range `page` values] → non-numeric or non-positive values
  default to `1`; pages past `total_pages` simply show an empty list, which the
  API already handles.
- [shadcn pagination part API differs by base library] → confirm the component
  API from the CLI docs before writing the markup.
- [Blank table while a new page loads] → mitigated with `placeholderData`.

## Migration Plan

- No data migration or schema change. The pagination component is added
  locally, then the service and page are wired. Rollback is a revert of the new
  service files, the page changes, and the added `components/ui/pagination.tsx`.

## Open Questions

- None.
