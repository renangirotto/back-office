# Tasks

## 1. list-users service

- [x] 1.1 Create `services/list-users/types.ts` with `GetListUsersParams`, `ListUsersUser`, `GetListUsersResponse`, `UserRole`, the raw API response type, and `ServiceError`. Verify `pnpm typecheck` passes.
- [x] 1.2 Create `services/list-users/formatters.ts` exporting `formatUser` (merge `first_name` + `last_name` into `name`, derive `role` from email) and `formatListUsersResponse` (map raw `data` to `users`, keep `page` and `total_pages`, drop the rest). Verify the `eve.holt@reqres.in` email maps to `admin` and any other email maps to `member`, and `name` is joined with a single space.
- [x] 1.3 Create `services/list-users/index.ts` exporting `GetListUsers(params = {})` that builds a `page` query (default `1`), calls `httpRequest`, maps the response through the formatter, and throws `ServiceError` on request failure. Verify `pnpm typecheck` passes and the request carries `page=1` when no page is given.

## 2. Pagination component

- [x] 2.1 Add the shadcn pagination component with `pnpm dlx shadcn@latest add pagination`, then read `components/ui/pagination.tsx` and confirm the parts and import paths are correct for the project's base. Verify the file exists and its imports resolve.

## 3. Users page integration

- [x] 3.1 In `app/dashboard/users/page.tsx`, fetch the list with `useQuery` (`queryKey: ["list-users", page]`, `queryFn: () => GetListUsers({ page })`) and render `data.users` in the table using each user's `avatar`, `name`, `email`, and `role`, removing the hard-coded `users` array. Verify `pnpm typecheck` passes and the table renders fetched users in the dev server.
- [x] 3.2 Read the current page from the `page` query parameter via `useSearchParams` (defaulting to `1` for missing or non-positive values) and restructure the page so the component calling `useSearchParams` is wrapped in a `<Suspense>` boundary. Verify `pnpm typecheck` passes and the `useSearchParams` call site sits inside the `<Suspense>` boundary.
- [x] 3.3 Add the pagination control after the table, driven by `data.page` and `data.total_pages`, with prev/numbered/next links that navigate to `/dashboard/users?page=N`, prev disabled on page `1` and next disabled on `total_pages`. Verify selecting a page updates the URL and refetches the list.
- [x] 3.4 Keep the fetched users (including `id`, `name`, `email`, `avatar`, `role`) available in the page so the edit action can reference a row's full user object, while leaving the New user and Edit user drawers and their forms unchanged. Verify `pnpm typecheck` passes and both drawers still open as before.

## 4. Verification

- [x] 4.1 Run `pnpm typecheck`, `pnpm lint`, and `pnpm format` and fix any issues in the touched files. Verify all three pass.
- [ ] 4.2 Run `pnpm dev`, open `/dashboard/users`, and confirm the list loads, pagination changes pages, and the dev server compiles without errors, then stop it. Verify no compile or runtime errors appear.
