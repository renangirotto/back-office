# Proposal

## Why

The `/dashboard/users` page renders a hard-coded list of users and offers no way
to page through results. We need a real `list-users` service backed by
`GET /api/users` so the table shows actual data, plus pagination so visitors can
move between pages.

## What Changes

- Add a `list-users` service module under `services/list-users/` that calls
  `GET /api/users` with a `page` query parameter (defaulting to `1`). It returns
  `{ users, page, total_pages }`, where each `users` item keeps `id`, `email`,
  and `avatar` as returned, merges `first_name` and `last_name` into a single
  `name`, and adds a derived `role` (`admin` when the email is
  `eve.holt@reqres.in`, otherwise `member`).
- Wire the users page to load the list on mount with TanStack Query (`useQuery`)
  and render the fetched users in the existing table (per-user avatar, name,
  email, and role).
- Add a shadcn `pagination` component at the bottom of the page, driven by the
  `page` URL query parameter (`/dashboard/users?page=X`, defaulting to `1`), with
  prev, numbered page, and next links that navigate to the matching URL.
- Leave the New user and Edit user drawers and their forms unchanged, but keep
  the fetched user objects available in the page so they can be passed to the
  edit form later.

## Capabilities

### New Capabilities

- `list-users-service`: the contract for listing users — the `GET /api/users`
  endpoint, the `page` query parameter, the returned `users`/`page`/`total_pages`
  shape, the name merge and role derivation, and error handling.

### Modified Capabilities

- `users-list`: the Users page now renders data fetched from the list-users
  service (per-user avatar, name, email, role) and includes pagination driven by
  the `page` URL query parameter.

## Impact

- New files `services/list-users/index.ts`, `services/list-users/types.ts`, and
  `services/list-users/formatters.ts` (response mapping).
- `app/dashboard/users/page.tsx` becomes data-driven: it calls the service
  through TanStack Query, renders the returned users, and adds the pagination
  control that reads and writes the `page` query parameter.
- New `components/ui/pagination.tsx` added via the shadcn CLI.
- No changes to `services/httpWrapper.ts`: the `user-token` header is already
  attached from the access-cookie token, and access validation already runs for
  every request. No new dependencies (TanStack Query and shadcn are already
  installed).
