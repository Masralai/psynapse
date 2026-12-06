# Frontend rules (apps/web)

Normative rules for the PSYNAPSE Next.js frontend. Read before changing code.

## Commands (run inside `apps/web`)

- Dev: `npm run dev` (port 3000; mock data, no backend needed)
- Lint: `npm run lint` · Tests: `npm run test` · Build: `npm run build`

## Hard rules

- **Dark-only.** The app is a single dark theme (`class="dark"` on `<html>`).
  Do not add light-mode variants or `next-themes`.
- **Design tokens live in `src/app/globals.css`** (Tailwind v4 `@theme`). Use
  semantic utilities (`bg-background`, `text-fg-secondary`, `text-coral`,
  `border-hairline`, …). Never raw Tailwind palette classes.
- **Coral is scarce.** `#FF6363` is for the primary brand moment, active
  citations, and the focus ring only — once or twice per viewport.
- **No auth, no accounts, no pricing/billing UI.** This is a local single-user
  app. Leave any self-host auth hook clearly separated and unwired.
- **Motion tokens only.** Import durations/easings from `src/lib/motion.ts`.
  Animate `transform`/`opacity` only. Always respect `prefers-reduced-motion`
  (see `src/hooks/use-prefers-reduced-motion.ts`).
- **Two registers.** Landing (`src/app/page.tsx`) is cinematic; the app shell
  (`src/app/(app)/…`) is fast/restrained — no parallax, scroll-jacking or shader
  inside the app.

## Data

- All network access goes through `src/lib/api/`. Endpoints branch on `USE_MOCK`
  (`client.ts`). Mock fixtures live in `src/lib/mock/data.ts`.
- Fetch with the TanStack Query hooks in `src/lib/hooks/use-workspace.ts` and
  `QUERY_KEYS`.
- SSE parsing (`src/lib/api/sse.ts`) keeps partial lines buffered between reads
  and skips incomplete JSON — do not simplify it.

## Layout notes

- The landing page uses Lenis + GSAP ScrollTrigger (`src/lib/smooth-scroll.ts`).
  Never mount smooth scroll inside the app shell.
- Workspace pane sizes/collapse and citation targeting persist in
  `src/lib/stores/workspace-store.ts` (zustand `persist`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
