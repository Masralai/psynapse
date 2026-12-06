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

## Slice 3 (next): Retention/hosting docs + cleanup procedure
Needed:
- Document 1-day retention expectation, daily cleanup/runbook, VPS baseline, CORS/env wiring for Vercel web + hosted backend.
- Add a minimal operator-run cleanup script/command for expired data/files (safe by default, documented).
- Update README/.env docs.

Status: pending.

## Risks / follow-ups
- Workspace “Add source”/notes editing are still mostly local placeholders; notebooks list/open/chat/demo now have real-backend paths.
- Full frontend typecheck/build not run yet in this slice (node_modules not installed in repo). Run before final commit.
- Provider-key UI and retention cleanup still required by spec.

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
