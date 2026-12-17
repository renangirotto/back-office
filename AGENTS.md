<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Verification loop

Browser verification is **optional** and must not be done on every task — with or without an OpenSpec change. Only open the app in a browser when the user explicitly asks for it, or when the work genuinely cannot be checked any other way (e.g. a visual/UX fix with no meaningful automated check). When in doubt, skip it and say you skipped it.

For a normal task, the default loop is the lightweight checks below, in this order, stopping at the first failure:

```bash
pnpm typecheck   # tsc --noEmit
pnpm lint        # eslint
pnpm format      # prettier --write "**/*.{ts,tsx}" (use oxfmt instead if the project migrated to it)
pnpm dev         # next dev — confirm it starts and compiles without errors, then stop it
```

A dev server check means starting the dev server, confirming it boots/compiles cleanly (no runtime/compile errors in the terminal), and stopping it. It does **not** mean clicking through the UI in a browser.

Full verification — `pnpm build` and browser verification (running the app and exercising the affected flow in a browser) — is not part of the default loop. Run it only when the user asks for a full verification.

For a single file, pass it directly to the tool, e.g. `pnpm prettier --write src/foo.tsx` or `pnpm eslint src/foo.tsx`.

Report what you ran and what you skipped (e.g. "typecheck, lint, format and dev server passed; skipped build and browser check").
