# Proposal

## Why

The signup form validates its fields but does nothing on submit: its `onSubmit`
is a placeholder, so a valid name, email, and password never reach a backend and
no account is ever created. The login flow already has a service plus a TanStack
Query hook that writes the access cookie and routes the visitor; signup needs the
same wiring so visitors can register and land in the app.

## What Changes

- Add a `NewUser` service under `services/new-user/` that posts
  `{ first_name, last_name, email, password }` to `POST /api/register` with
  `requiresAccess: false` (no session exists yet), validates every field, and on
  success writes the access cookie named by `NEXT_PUBLIC_ACCESS_COOKIE_NAME`
  (`_back-office-access`) with `expiration_date` 24 hours ahead, `token` from the
  response, `name` built from the first and last names, and `role` equal to
  `"member"`.
- Map the signup form's single `name` field to the request's `first_name` (the
  first whitespace-separated token) and `last_name` (the last token) before
  calling the service.
- Add a TanStack Query hook at `forms/Signup/hooks/useQuery.ts` that consumes the
  service; on success it redirects to `/home`, and on failure it dispatches an
  error toast carrying the service error message.
- Wire `forms/Signup/hooks/useForm.ts` and `forms/Signup/index.tsx` to the hook,
  showing a loading and disabled submit button while the request is in flight.
- Add the shadcn Base UI `toast` component and mount its `Toaster` so the error
  toast renders.

## Capabilities

### New Capabilities

- `new-user-service`: the registration service that posts the signup data to
  `POST /api/register`, records the resulting session in the access cookie, and
  returns the created session.
- `signup-submission`: the signup form's client-side submit flow — mapping the
  full name to `first_name`/`last_name`, sending the data to the NewUser service
  through a TanStack Query hook, redirecting to `/home` on success, and showing
  an error toast on failure.

### Modified Capabilities

None. The existing `signup` spec's field display and validation requirements are
unchanged, and the auth-provider already allows a valid member session on `/home`
and redirects an authenticated visitor away from `/signup`.

## Impact

- `services/new-user/types.ts`, `services/new-user/formatters.ts`,
  `services/new-user/index.ts`: new service module.
- `forms/Signup/hooks/useQuery.ts`: new TanStack Query hook.
- `forms/Signup/hooks/useForm.ts`: wire submit, split the name, expose pending state.
- `forms/Signup/index.tsx`: loading/disabled submit button.
- `components/ui/toast.tsx`: new shadcn Base UI component (plus its `Toaster`).
- `app/layout.tsx`: mount `<Toaster />`.
- No new runtime dependencies: Base UI (`@base-ui/react`) and TanStack Query are
  already installed and `QueryClientProvider` already wraps the app.
