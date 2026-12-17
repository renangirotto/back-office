# Proposal

## Why

The dashboard's Add new user Drawer currently validates and submits without
creating anything, while the registration service always writes the access
cookie as if the person registering were signing in. Connecting the Drawer
must create the user without replacing the logged-in administrator's session,
then give clear feedback and refresh the current users page.

## What Changes

- Wire the NewUser form's valid submit to `PostNewUser` through a TanStack Query
  mutation. Map the form's full name to `first_name` and `last_name`, omit
  `confirmPassword` from the request, and prevent duplicate submissions while
  the request is in flight.
- On success, close the Add new user Drawer, dispatch a `success` toast saying
  the user was created, and refresh the active Users list query.
- On failure, dispatch an `error` toast whose description is the error message.
  Leave the Drawer open with the entered values available for correction or
  retry.
- **BREAKING:** give `PostNewUser` an explicit, required access-cookie policy.
  Public signup opts in to writing the new user's session; dashboard creation
  opts out so it neither replaces nor removes the current access cookie and
  does not require a session token. No other registration outcomes change.
- Refresh the Users list for the current URL `page` without navigating,
  replacing, or dropping the query parameter, including when the route has no
  `page` parameter.
- Remove the NewUser form's obsolete no-persistence placeholder behavior. Its
  fields, validation rules, validation timing, Drawer presentation, and
  form-clearing behavior stay unchanged.

## Capabilities

### New Capabilities

- `new-user-submission`: The dashboard Add new user mutation lifecycle — payload
  mapping, in-flight handling, success and error feedback, and closing the
  Drawer only on success.

### Modified Capabilities

- `new-user-service`: Make access-cookie writing an explicit per-call choice.
  Preserve successful public signup, make dashboard creation cookie-neutral,
  and avoid session-only requirements when no cookie will be written.
- `new-user-form`: Remove the placeholder requirement that a valid Add has no
  persistence and wire the form's pending state and creation callback into the
  mutation flow.
- `users-list`: Refresh the currently displayed user page after successful
  dashboard creation while leaving its route and `page` query parameter intact.

## Impact

- `services/new-user/index.ts` and `services/new-user/types.ts` gain the
  explicit cookie policy and its public option type.
- `forms/Signup/hooks/useQuery.ts` explicitly requests cookie writing so public
  registration continues to establish the new member's session.
- `forms/NewUser/` gains a TanStack Query hook and pending-state/form-callback
  wiring; its existing form configuration and shared validators are reused.
- `app/dashboard/users/page.tsx` supplies the success close behavior alongside
  its existing Users list query and Drawer state.
- No new dependency, endpoint, request body field, route, toast provider, or
  other CRUD behavior is introduced. The existing `/api/register` request
  remains an access-optional API call; only the browser-session side effect
  becomes conditional.
