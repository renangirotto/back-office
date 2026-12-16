# Proposal

## Why

The signup form is still a static component under `components/` that relies on HTML `required` attributes and performs no schema validation. The project already uses TanStack Form and Zod for the login form under `forms/Login/`, so migrating the signup form brings it into the established form-handling and validation pattern before account-creation behavior is added.

## What Changes

- Move the public `SignupForm` component from `components/signup-form.tsx` into `forms/Signup/`, preserving the existing card layout, labels, descriptions, submit button, and sign-in link.
- Add a Zod configuration and a TanStack Form hook using the project's submit-then-change validation timing.
- Validate the full name (at least two whitespace-separated parts, each at least two characters), email, password (at least eight characters), and confirm password (must match the password).
- Update `app/signup/page.tsx` to import the form from `@/forms/Signup` and remove the old component file.
- Keep the submit handler as a no-op placeholder. Account creation, API calls, and post-submit navigation are out of scope for this change.

## Capabilities

### New Capabilities

- `signup`: The `/signup` form's presentation and validation behavior, including name format, email, password length, confirm-password matching, and validation timing.

### Modified Capabilities

No existing capability requirements change.

## Impact

- Code: `components/signup-form.tsx` (removed), `forms/Signup/` (added), and `app/signup/page.tsx` (import updated).
- The existing `/signup` route and the form's visual structure remain available.
- No new dependencies, APIs, persistence, or authentication behavior are introduced.
- The signup form adopts the existing `tanstack-form` pattern and `forms/Login/` conventions.
