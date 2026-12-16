# Design

## Context

See [proposal.md](./proposal.md) for the motivation and
[specs/users-list/spec.md](./specs/users-list/spec.md) for the required behavior.

The application uses Next.js 16.4.6 with the App Router, no `src` directory, and
the dashboard section is a nested segment where `app/dashboard/layout.tsx`
renders a shadcn `SidebarInset` with a header and the route `children`. The
Users page (`app/dashboard/users/page.tsx`) currently returns no content.

The shadcn/ui project is configured for the Base UI primitive library, the
`base-rhea` style, and Lucide icons. Installed components are `button`, `card`,
`field`, `input`, `label`, `separator`, `sheet`, `sidebar`, `skeleton`, and
`tooltip`. The `table` and `avatar` components are not installed. The `Button`
component already provides `ghost`, `outline`, `destructive`, and `link`
variants plus `icon` sizes. There is no automated test setup.

## Goals / Non-Goals

**Goals:**

- Build the Users page entirely from shadcn/ui components (`Table`, `Avatar`,
  `Button`) with no custom table or avatar markup.
- Keep the page a Server Component; no client state, effects, or handlers are
  introduced because every control is a no-op.
- Keep the change additive to the existing shell and component library.

**Non-Goals:**

- Data fetching, persistence, routing, or real user data.
- Any edit, delete, or create-user behavior.
- Automated tests, since the project has no test framework yet.
- New design tokens or theme changes.

## Decisions

### Page stays a Server Component

`app/dashboard/users/page.tsx` remains a Server Component. It needs no
`"use client"` directive because it renders static mock data and has no event
handlers, state, effects, or browser APIs. The shadcn `Table`, `Avatar`, and
`Button` primitives are imported into it as children; their own client
boundaries handle interactivity, and the no-op buttons carry no handlers.
Keeping the page server-rendered matches the dashboard shell, whose layout is
also a Server Component.

### 16px content padding via a wrapper

The layout already provides the shell; the page adds the requested padding by
wrapping its content in `<div className="p-4">` (Tailwind `p-4` is 16px). This
keeps the padding as page content rather than changing the shared layout, so the
Home page and shell remain untouched.

### Install `table` and `avatar` through the CLI

Add the missing components with `npx shadcn@latest add table avatar`, matching
the npm-based project. The CLI resolves any dependencies and rewrites imports;
review the generated files and preserve the existing `button` component if the
CLI touches it. Do not use `--overwrite`. Recheck the dry run during
implementation and review any package or lockfile changes before accepting them.

### Table composition

Use shadcn's `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, and
`TableCell`. The header row is: an empty `TableHead` for avatar, then `Name`,
`Email`, `Role`, and an empty `TableHead` for the actions column. This satisfies
"avatar column does not need a header text" and gives the trailing action
buttons a column with no header. The body maps over a static mock-user array.

### Avatar as a rounded square

Use shadcn's `Avatar` with `AvatarImage` and `AvatarFallback`, overriding the
default circular radius with `className="size-6 rounded-md"` so it renders as a
24×24 rounded square. `AvatarImage` uses the fixed placeholder URL
`https://reqres.in/img/faces/8-image.jpg`, and `AvatarFallback` provides a text
fallback (for example, the user's initials) for when the image fails to load.

**Alternatives considered:** a plain `<img>` with `size-6 rounded-md` is simpler,
but the request specifies shadcn components and `Avatar` provides the fallback
behavior for free.

### Admin role color

Render the role with `cn(role === "admin" && "text-cyan-400")` so only the
`admin` value is cyan-400. This intentionally uses a raw Tailwind color rather
than a semantic token because the requirement names `cyan-400` explicitly; a
later change can map it onto a design token if the palette is formalized.

### Row action buttons

Render two `Button` components per row at the end of the actions cell, both
`type="button"`, `variant="ghost"`, `size="icon"`, and with no click handler.
The edit button gets `aria-label="Edit user"` and Lucide's `Pencil`; the delete
button gets `aria-label="Delete user"`, `className="text-rose-500"`, and Lucide's
`Trash2` so its icon renders rose-500. Icons receive no manual size class (the
`Button` base styles size them via `[&_svg]`) and are marked `aria-hidden` so
the accessible name comes only from `aria-label`.

### New user button

Above the table, wrap the action in `<div className="flex justify-end">` so the
button aligns horizontally with the end of the content container. The button is
`type="button"` with no `variant` prop, so it renders in the default primary
style, and contains a Lucide `Plus` icon followed by the text `New user`. The
`Plus` icon carries `data-icon="inline-start"` so the button's inline-icon
padding and sizing apply.

### Mock data

Define a small static array (about four users) directly in the page file,
including at least one `admin` role so the cyan-400 path is visible. Fields are
`name`, `email`, `role`, and the fixed avatar URL is shared across rows. Keeping
it inline avoids introducing a data module for throwaway content.

### Verification

Use the project's `typecheck`, `lint`, and `format` scripts, then start
`pnpm dev` and confirm `/dashboard/users` compiles and renders without errors.
No test framework is introduced. Browser checks are skipped unless the user
asks.

## Risks / Trade-offs

- Adding `table` and `avatar` may propose changes to already-installed shadcn
  components. → Do not overwrite them; accept only new dependency files and
  review the resulting diff and lockfile changes.
- `text-cyan-400` diverges from the shadcn semantic-color convention. → Accepted
  because the requirement names the color explicitly; revisit with a token later.
- Icon-only buttons can be announced poorly by assistive technology. → Give each
  an `aria-label` and mark the icon `aria-hidden`.
- `Avatar` is circular by default. → Override with `rounded-md` to get the
  rounded-square shape.
- The installed `lucide-react` version string is unusual. → Verify `Pencil`,
  `Trash2`, and `Plus` are exported at implementation time and adjust the import
  name if needed.

## Migration Plan

This is an additive, mocked UI change with no data migration or feature flag.
Deploying it only changes the Users page content. To roll back, revert the
`app/dashboard/users/page.tsx` change and remove the `table` and `avatar`
components if nothing else uses them.
