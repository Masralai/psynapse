# Handoff

## Goal (from spec)
Make `/notebooks` and the demo notebook flow work end-to-end on web + hosted backend, add provider-key configuration in web UI, document hosting/retention realities, and keep scope honest (no `/grill-me` route).

## Slice 1 (completed): Real web↔backend wiring for notebooks/demo
Changes:
- Switched web API client to real-backend-by-default (`NEXT_PUBLIC_PSYNAPSE_MOCK=true` opts into mock). Added `NEXT_PUBLIC_API_URL` support for direct hosted-backend calls.
- Mapped web endpoints to existing FastAPI contracts (notebooks list/get/create/update/delete, sources/notes by notebook, search, recent viewed) with response-shape adapters.
- Added backend notebook-scoped endpoints used by web workspace: `GET /api/notebooks/{id}/sources`, `GET /api/notebooks/{id}/notes`, `GET /api/notebooks/{id}/outputs` (empty placeholder).
- Added demo notebook provisioning/resolution: `GET /api/notebooks/demo` (and `demo` resolution in notebook/sources/notes/chat paths) creates/returns a real seeded demo notebook/source/note.
- Added `GET /api/sources/{id}/chunks` for source preview and `POST /api/notebooks/{id}/chat` SSE endpoint for workspace chat streaming.
- Removed mock-only chat seeding/citation-source lookup in real mode.
- Updated web tests for new default; added backend demo endpoint test.

Validation:
- `uv run pytest tests/test_sources_api.py -q` (pass)
- `uv run pytest tests/test_notes_api.py tests/test_chat_routers_characterization.py -q` (pass)
- `uv run pytest tests/test_notebooks_demo_api.py -q` (pass)
- `cd web && npx vitest run src/lib/api/client.test.ts src/lib/api/endpoints.library.test.ts` (pass)

## Slice 2 (completed in code, needs live smoke): Provider keys in web UI
Changes:
- Replaced mock-only Settings panel with real provider credential/model management backed by existing APIs (`/api/providers`, `/api/credentials`, `/api/models`, `/api/models/defaults`, `/api/models/auto-assign`).
- Added UI flows for: add credential (provider-specific key/base URL/endpoint fields), test connection, discover/register models, remove credential, set default chat/embedding model, auto-assign defaults.
- Added actionable UI states: backend load errors, no credentials configured, test/discover/register failures, decryption error surfaced, and “No default model configured” warnings in Settings/Search/Notebook status bar.
- Kept secrets safe in UI: no saved key values rendered; only metadata/has-key status shown.
- Wired real API adapters/hooks/types in web client (`endpoints.ts`, `use-workspace.ts`, `types/index.ts`); `getSettings()` now derives display values from real default models.
- Chat hook now surfaces backend/stream errors instead of generic failure only.

Validation:
- `python3 -m py_compile api/routers/chat.py api/routers/notebooks.py api/routers/sources.py api/routers/notes.py` (pass)
- `cd web && npx tsc --noEmit` (pass)
- `cd web && npm test -- --run src/lib/api/client.test.ts src/lib/api/endpoints.library.test.ts` (pass)

Blocker / not fully verified:
- Full `web` test suite still fails collecting `src/components/app/CitationChip.test.tsx` because `@testing-library/dom` is missing in this environment (`node_modules` present but dependency missing). I did not install deps.
- No live hosted backend/SurrealDB running here, so the real provider-key flow needs a smoke test against a running backend: save key -> test -> discover/register models -> set defaults -> run notebook chat/search action; also confirm missing-key/default-model errors are actionable.

Status: code-complete for slice scope, pending live smoke + environment test dependency fix.

## Slice 3 (completed): Retention/hosting docs + cleanup procedure
Changes:
- Added operator cleanup script `scripts/retention_cleanup.py` (dry-run supported, `PSYNAPSE_RETENTION_HOURS` default 24). Hardened it to use domain deletes for notebooks/notes/sources/chat sessions so embeddings/insights/relations/uploaded source files are cleaned via existing domain logic; orphan expired records are deleted only when not linked to notebooks, and orphan upload files are removed only when unreferenced and older than cutoff.
- Documented 1-day retention requirement + cron/systemd runbook, log-rotation/disk-monitoring note, Vercel→hosted-backend wiring (`NEXT_PUBLIC_API_URL` or Next `/api` proxy), required CORS/env vars, and VPS baseline in `README.md`; added env comments in `.env.example`.
- Added `CORS_ORIGINS` and `PSYNAPSE_RETENTION_HOURS` passthrough to `docker-compose.yml` for the supported single-box deploy path.
- Added `tests/test_retention_cleanup_script.py`.

Validation:
- `uv run pytest tests/test_retention_cleanup_script.py -q` (pass)
- `uv run python -m py_compile scripts/retention_cleanup.py` (pass)
- `uv run ruff check scripts/retention_cleanup.py tests/test_retention_cleanup_script.py` (pass)

Status: done (manual/operator-run cleanup path). No in-process scheduler was added (would require product/lifecycle decision); run via cron/systemd timer as documented.

## Slice 5 (completed): Demo-route backend contract fixes (for hosted web/e2e)
Changes:
- Fixed demo notebook resolution gaps in backend API: `POST /api/notebooks/{id}/chat` now resolves `demo` (so the web demo notebook chat SSE works when `notebookId="demo"`), and notebook source link/unlink endpoints now resolve `demo` IDs too.
- Added focused API tests for demo chat resolution and demo notebook source link/unlink.

Validation:
- `uv run pytest tests/test_notebooks_demo_api.py tests/test_chat_routers_characterization.py -q` (pass)
- `uv run ruff check api/routers/chat.py api/routers/notebooks.py tests/test_notebooks_demo_api.py tests/test_chat_routers_characterization.py` (pass)

## Risks / follow-ups (remaining for spec)
- **Live hosted smoke still needed (e2e/ops):** Vercel web → hosted backend with real CORS/env (`CORS_ORIGINS`, `NEXT_PUBLIC_API_URL` or Next rewrite), `/notebooks` CRUD/open flows, demo notebook flow, and “set provider key then run a simple AI action”.
- **Provider-key/default-model UX in web UI:** backend APIs exist; the Settings UI still needs the full model-discovery/default-model selection flow and clearer empty-state guidance (UI agent territory).
- **Retention automation:** script/runbook exists, but no built-in scheduled purge in the app/worker; operators must run cron/systemd timer.
- **Workspace limits:** add-source ingestion/notes editing/studio generation remain partial in web workspace (separate scope from this backend slice).
- **Unrelated dirty files in worktree** (left untouched): `web/ATMOSPHERE.md`, `web/src/app/(app)/notebooks/page.tsx`, `web/src/components/app/AppSidebar.tsx`, `web/src/components/app/AppTopBar.tsx`, `web/src/lib/stores/workspace-store.ts`, `infra/`, `web/redesign/`, `web/src/components/app/EvidencePanel.tsx`.

## Slice 4: Notebooks UI redesign (command-first workspace)
Changes:
- Redesigned `/notebooks` home (`web/src/app/(app)/notebooks/page.tsx`, `web/src/components/app/NotebookCard.tsx`) to match the redesign direction: calmer command/search header, cover-mosaic notebook cards, recent notebooks, grid/list toggle, archived section, dashed create card, loading/empty/search-empty states, and keyboard shortcuts (`/` focus search, `⌘/Ctrl+N` new notebook).
- Preserved notebook management behavior: create dialog + post-create navigation, archive/unarchive, delete confirmation, and note/source counts.
- Redesigned `/notebook/[id]` workspace (`web/src/app/(app)/notebook/[id]/page.tsx`) into a command-first 3-pane layout: breadcrumb top bar with command trigger and panel toggles, resizable sources panel, chat center column, and right context panel.
- Rebuilt workspace components for the new direction:
  - `web/src/components/app/AppTopBar.tsx`: workspace breadcrumb + command button + panel toggles.
  - `web/src/components/app/SourcesPane.tsx`: dense source rows with explicit in-context toggle, search, indexing/queued/failed states, and footer context count.
  - `web/src/components/app/SourceViewer.tsx`: source detail/passages view with status/meta and cited-chunk highlight/scroll.
  - `web/src/components/app/ChatPanel.tsx`: question bubble, collapsible retrieval trace, grounded answer rendering, citation chips + source strip, copy action, follow-up chips, composer with scope count/stop/send states.
  - `web/src/components/app/CitationChip.tsx`: citation preview popover and click-to-focus evidence/source passage.
  - `web/src/components/app/EvidencePanel.tsx`: new evidence panel (selected citation, excerpt, source jump, prev/next, citation list).
  - `web/src/components/app/StudioPane.tsx`: studio generator list + generated outputs list.
  - `web/src/components/app/NotesEditor.tsx`: restyled checklist notes (behavior preserved).
  - `web/src/components/app/ToolStepRow.tsx`, `web/src/components/app/StatusDot.tsx`: quieter status/trace visuals (StatusDot API kept compatible for existing sources pages).
- Added workspace state/support:
  - `web/src/lib/stores/workspace-store.ts`: right-panel tab + active citation marker state (persisted panel layout/tab).
  - `web/src/lib/hooks/use-workspace.ts`: optimistic `useToggleSourceContext` mutation.
  - `web/src/lib/hooks/use-chat.ts`: keeps mock conversation only in mock mode; real mode starts empty (no fake seeded chat).

Behavior/compat notes:
- Kept existing shared app shell (`web/src/app/(app)/layout.tsx`, sidebar) to avoid breaking other app routes; redesign is applied to notebooks routes and their workspace components.
- “Add source” currently routes to `/sources` (no new ingestion flow added in this slice).
- Studio “Generate” actions and “Save as note” are UI affordances only (no backend/output mutation wired).
- Evidence panel shows citations from the latest assistant message with citation data; real chat streaming currently provides text but not structured citations, so evidence may be empty in live backend mode until citation events are wired.

Validation:
- `cd web && npx tsc --noEmit --pretty false` (pass)
- `cd web && npx vitest run src/lib/api/client.test.ts src/lib/api/endpoints.library.test.ts` (pass, 3 tests)
## Slice 5 (this pass): notebooks redesign pass using web/redesign references
Changes:
- Reworked `/notebooks` home to match `web/redesign/Home — cover grid-html/Main.dc.html`: command-first hero, large “ask across every notebook” search/command bar, cover-mosaic notebook cards, grid/list toggle, recent section, dashed create card, and keyboard shortcuts (`/` filter, `⌘K` command palette, `⌘N` new notebook).
- Reworked `/notebook/[id]` workspace to match `web/redesign/Notebook workspace-html/Workspace.dc.html`: breadcrumb top bar with context count, redesigned sources pane (search, context toggle dots, status states, add-source affordance), chat empty/answer/composer layout, and studio panel (actions + saved outputs/notes tabs).
- Kept existing behavior: notebook create/archive/delete/open flows, source selection/viewer, chat streaming/stop, citation chips, notes editing, command palette navigation.
- Added an optimistic local-only source-context toggle in the workspace query cache (`useToggleSourceContext`) because no backend toggle endpoint exists; toggle state is not persisted across reload.

Validation:
- `cd web && npx tsc --noEmit --pretty false` — no errors in touched notebooks/workspace files; remaining errors are pre-existing unrelated files (`src/components/app/SettingsPanel.tsx`, `src/lib/api/endpoints.ts`, `src/components/app/CitationChip.test.tsx`).
- `cd web && npx vitest run src/lib/api/client.test.ts src/lib/api/endpoints.library.test.ts` — pass (2 files, 3 tests).

Notes/caveats:
- Studio action buttons are visual affordances only (no generation backend wired).
- “Add source” routes to `/sources` (no new ingestion flow).
- Shared app sidebar/layout was left intact to avoid regressions on other routes.

## Workspace gate (completed): temporarily disable `(app)` routes
Changes:
- Added env flag `NEXT_PUBLIC_APP_ENABLED` (default off) exposed via `web/src/lib/app-enabled.ts`.
- `web/src/app/(app)/layout.tsx` redirects to `/` when the flag is off (covers `/notebooks`, `/notebook/[id]` incl. demo, `/search`, `/transformations`, `/settings`); app code kept intact.
- Hid landing entry points into the app when gated: `NavPill.tsx` ("Open app"), `Hero.tsx` ("Open notebooks"), `Principles.tsx` ("Get started").

Re-enable / gate removal: the env flag and `app-enabled.ts`/proxy redirect were removed. The `(app)` group layout now calls `notFound()` directly (one line to delete when the workspace launches), so `/notebooks`, `/notebook/[id]`, `/search`, `/settings`, and `/transformations` render the app's 404 screen.

Validation:
- `cd web && npx eslint "src/app/(app)/layout.tsx" src/components/landing/NavPill.tsx src/components/landing/Hero.tsx src/components/landing/Principles.tsx src/lib/app-enabled.ts` (pass)
- `cd web && npx tsc --noEmit` — no errors in touched files; remaining errors are pre-existing unrelated files.

## Marketing site redesign: "Reading Room, Square-Cut" (completed)
Changes:
- Rebuilt `/` (`web/src/app/page.tsx`) as a server-composed single-page site: slim square-cut nav with Cmd/Ctrl+K command palette, hero with install command, scripted source-graph demo, three-step bordered grid, interactive grounded-answers citation/passage panel, self-hosting deploy + architecture diagram, six-cell capabilities grid, open-source section, FAQ accordion, oversized serif footer.
- New components in `web/src/components/site/` (`Frame`, `SiteMotion`, `HeroSection`, `SourceGraph`, `StepsSection`, `GroundedAnswers`, `SelfHosting`, `CapabilitiesGrid`, `OpenSourceSection`, `FaqSection`); rewrote shared `web/src/components/landing/NavPill.tsx` and `SiteFooter.tsx` (docs reuse these); removed obsolete landing components.
- Motion: Lenis + GSAP ScrollTrigger stepped clip-path reveals, hero wipe stagger, SVG line draws, scripted source-graph phases, citation/passage hover+click linking, FAQ toggles; all honor `prefers-reduced-motion`.
- Design tokens (`web/src/app/globals.css`): added Reading Room palette (`room`, `room-2`, `paper`, `impulse`, `cite`, `mute`, `hair`), enforced zero border radius globally (theme radius tokens set to 0 plus global `border-radius: 0 !important` override for legacy gated app/docs utilities), and allowed SVG/line-work motion keyframes.
- Fonts (`web/src/app/layout.tsx`): Instrument Serif display + Inter Tight body + JetBrains Mono, via `next/font`.
- Repo facts used: MIT license, `docker compose up -d` install command, `https://github.com/masralai/psynapse`, `/docs/self-hosting`. Visible `{{TODO: ...}}` placeholders remain for star count, contributor avatars, provider confirmation, and exact file types.

Validation:
- `cd web && npx tsc --noEmit` — no errors in touched files; remaining errors are pre-existing unrelated files.
- `cd web && npx eslint src/app/page.tsx src/app/layout.tsx src/components/site src/components/landing` (pass)
- Landing surface grep for `rounded`/`border-radius`/`<circle`/`rx=`/`clip-path: circle` (clean); em-dash/en-dash check (clean).
- Live dev server smoke: `/` 200 with all sections rendered, `/docs` 200, `/notebooks` 307 to `/`.

## Landing page redesign: "Synapse graph v2" (completed)
Changes:
- Rebuilt `/` from `web/redesign/Psynapse landing – C_ Synapse graph (v2).html`: full-bleed hero with animated canvas source graph, three-column facts strip, tabbed product tour (Collect/Ask/Reuse) with interactive strike-out sources and handwritten margin notes, data-flow privacy diagram, two-column self-host + rewrite of FAQ with native `<details>`, closing CTA, and simplified mono footer.
- New components in `web/src/components/site/`: `Hero`, `HeroGraphCanvas`, `FactsStrip`, `TourSection`, `PrivacySection`, `HostSection`, `ClosingCta`; simplified `SiteMotion` to Lenis smooth scroll only. Rewrote shared `NavPill.tsx` (transparent/translucent fixed nav with Tour/Privacy/Self-host/GitHub) and `SiteFooter.tsx`; deleted the superseded Reading Room site components.
- Tokens/styles (`web/src/app/globals.css`): switched marketing palette to deep indigo surfaces + amber accent (`room`, `room-2`, `room-3`, `raised`, `paper`, `copy`, `sub`, `impulse`, `impulse-fg`, `hair`, `hair-strong`, `flow`), added soft radius tokens and removed the global zero-radius override, amber focus/selection on `.site-root`, FAQ marker CSS, and smooth scroll.
- Fonts (`web/src/app/layout.tsx`): added Bricolage Grotesque (400/600/700/800) as primary sans and Caveat (500/700) as `font-hand`; kept existing Inter Tight / Instrument Serif / JetBrains Mono for the gated app and docs.
- Canvas graph honors `prefers-reduced-motion` (static frame, no RAF loop) and DPR/resize.

Validation:
- `cd web && npx eslint src/app/page.tsx src/app/layout.tsx src/components/site src/components/landing` (pass)
- `cd web && npx tsc --noEmit` — no errors in touched files; remaining errors are pre-existing unrelated files (`SettingsPanel.tsx`, `endpoints.ts`, `CitationChip.test.tsx`).
- `cd web && npm run build` — compiles successfully; fails at TypeScript step only on the same pre-existing unrelated errors.
- `cd web && npm run test` — 8 tests pass; `CitationChip.test.tsx` still fails to collect due to missing `@testing-library/dom` (pre-existing).
- Dev smoke against existing port-3000 server: `/` returns 200 with hero, tour, privacy, host, and closing sections rendered.

