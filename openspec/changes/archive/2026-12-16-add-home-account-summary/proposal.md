# Proposal

## Why

Both `/home` and `/dashboard/home` currently render only a placeholder word.
The authenticated session already exposes the visitor's name and role through
the auth provider, so these landing pages can identify the visitor and their
access level instead of showing empty content.

## What Changes

- Render a centered account summary on both `/home` and `/dashboard/home`, using
  the `name` and `role` values from the session exposed by the existing auth
  provider.
- Show `Hello, first_name.` as an `<h1>`, where `first_name` is the first
  whitespace-delimited token of `name`.
- Show `This is a admin access role.` with `admin` in `<strong>` when `role`
  equals `admin`; for every other role, show
  `This is a member access role.` with `member` in `<strong>`.
- Center all summary text and place the summary in the middle of a full-width,
  full-height content container. The container must fit the available page area
  without adding overflow or disturbing the dashboard sidebar's scrolling.
- Add a centered `Sign out` button below the summary only on `/home`, using the
  existing shadcn `Button` without passing a `variant` prop. It is a
  presentational placeholder and does not change the session or navigate.
- Remove the requirement that `/dashboard/home` have no page-specific content,
  because the new account summary is that content.

## Capabilities

### New Capabilities

- `account-summary`: The shared, session-driven greeting and role description on
  both landing pages, and the `/home`-only `Sign out` button.

### Modified Capabilities

- `dashboard-shell`: Remove the `Empty Home child page` requirement so
  `/dashboard/home` can display the account summary owned by the new
  `account-summary` capability. Sidebar, navigation, and Users behavior remain
  unchanged.

## Impact

- `app/home/page.tsx` and `app/dashboard/home/page.tsx` gain page-specific
  content; a shared client-side presentation component holds the duplicated
  session-driven UI.
- The existing `useAuth` hook and `Button` component are reused. The auth
  provider, session shape, cookie handling, dashboard layout, sidebar, and
  shadcn components are unchanged.
- No API, package, routing, redirect, or sign-out behavior changes.
