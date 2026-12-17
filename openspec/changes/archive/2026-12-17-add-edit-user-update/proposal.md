# Proposal

## Why

The Edit User Drawer already validates Full Name and Email, but it is
intentionally UI-only: fields open empty, Update performs no request, and the
Users table never changes. Users need to open an existing row, see its current
name and email, save edits through the API, and receive clear success or
failure feedback without losing their place in the paginated list.

## What Changes

- Add the `services/edit-user/` service module with a typed `PutEditUser`
  function that sends the required user `id` in `PUT /api/users/<id>` and sends
  only `{ name, email }` as the JSON body.
- Validate the required `id`, `name`, and `email` before requesting. The service
  follows the New User service's required-field checks for the body values and
  maps request failures to a displayable `ServiceError`.
- When a row's edit button is activated, pass that row's `id`, `name`, and
  `email` to the EditUser form and use them to prefill the Full Name and Email
  fields. Existing NewUser-equivalent validation and submit-then-change timing
  remain in place.
- Wire Update to a TanStack Query mutation. A successful update closes the
  Edit User Drawer and shows a shadcn success toast. A failed update shows a
  shadcn error toast and leaves the Drawer open with the entered values.
- After a successful update, refresh the Users list while keeping the current
  `/dashboard/users?page=<page>` route and its `page` value unchanged.

## Capabilities

### New Capabilities

- `edit-user-service`: The typed `PutEditUser` client contract for updating a
  user with `PUT /api/users/<id>`, including required-input validation and
  error normalization.

### Modified Capabilities

- `edit-user-form`: Replace the empty, UI-only EditUser behavior with
  row-prefilled fields, an API-backed Update mutation, success and error
  feedback, and close-on-success behavior.
- `users-list`: Pass each selected row's `id`, `name`, and `email` to the edit
  flow and refresh the active page's list after an update without changing the
  route's `page` query parameter.

## Impact

- New `services/edit-user/index.ts` and `services/edit-user/types.ts` using the
  existing `httpRequest` wrapper and `ServiceError` convention.
- `forms/EditUser/` gains TanStack Query mutation wiring and row values as
  form defaults; its Zod rules continue to use `forms/validators.shared.ts`
  without changing the NewUser or Signup behavior.
- `app/dashboard/users/page.tsx` passes the selected row's `id`, `name`, and
  `email` and supplies the success close behavior. The existing
  `["list-users", page]` query is invalidated for the active route.
- No new dependencies, routes, shared HTTP changes, or response formatters.
  Changing the API response body is not required by this UI; success and
  failure are handled from the request outcome, and displayed values come from
  reloading the existing users list.
- Delete still performs no action, New User remains unchanged, and no separate
  request fetches a user before editing.
