# Psynapse

An open-source, self-hosted research assistant. Collect documents, web pages, and audio/video into notebooks, then search them and chat across your sources with cited answers — plus generated podcasts and reusable transformations.

- **Backend:** FastAPI + LangGraph, backed by SurrealDB
- **Frontend:** Next.js (App Router) + React + Tailwind CSS
- **Workers:** `surreal-commands` for background ingestion, embedding, and podcast jobs

## Features

- **Notebooks** — group sources and notes into a research workspace with its own context.
- **Multi-format sources** — add links (web pages, YouTube), file uploads, or raw text. Extraction runs through `content-core`, with opt-in heavy engines (Docling, Crawl4AI) for hard documents and local crawling.
- **Cited chat** — stream answers (SSE) across selected sources, with inline citations back to the source text.
- **Source chat** — converse with a single source independently of the notebook chat.
- **Search** — full-text and vector search across notebook content, plus an "ask" mode that answers from search results.
- **Notes & insights** — capture notes, and save source insights as notes.
- **Transformations** — reusable prompts (e.g. summaries, study guides) executed over selected sources.
- **Podcast generation** — turn notebook content into multi-speaker episodes, with configurable episode and speaker profiles.
- **Bring your own model** — OpenAI, Anthropic, Google, Groq, Mistral, DeepSeek, xAI, OpenRouter, Azure, Vertex, Cohere, Voyage, ElevenLabs, Deepgram, DashScope, MiniMax, Novita, SiliconFlow, Z.AI, plus local models via Ollama / oMLX and any OpenAI- or Anthropic-compatible endpoint. Credentials are stored encrypted and are hot-swappable from the UI.
- **Self-hosted by default** — a single container (app + SurrealDB) or a multi-container setup; optional password protection on the UI and API.

## Architecture

```mermaid
flowchart TD
    Browser["Browser (Next.js UI)"]
    Web["web/ — Next.js<br/>port 8502"]
    API["api/ — FastAPI<br/>port 5055"]
    Worker["surreal-commands worker"]
    DB[("SurrealDB v2<br/>port 8000")]
    Providers["AI providers<br/>(cloud or local)"]

    Browser --> Web
    Web -->|"/api/* rewrite"| API
    API -->|"reads/writes"| DB
    API -->|"enqueues jobs"| DB
    Worker -->|"polls queue"| DB
    Worker -->|"extract + embed"| DB
    API -->|"chat / embeddings / TTS"| Providers
    Worker -->|"generation"| Providers
```

The API enqueues long-running work (source extraction, embedding, podcast synthesis) onto a SurrealDB-backed queue. The worker drains it, so heavy jobs never block request handling. In Docker both run under supervisord alongside the Next.js server.

## Quick start (Docker)

The published image bundles the app and runs it with supervisord.

1. Copy the environment file and set the required values:

   ```bash
   cp .env.example .env
   # PSYNAPSE_ENCRYPTION_KEY — generate with: openssl rand -hex 32
   # PSYNAPSE_PASSWORD       — optional, leave blank to disable auth
   ```

2. Start the stack (app + SurrealDB):

   ```bash
   docker compose up -d
   ```

3. Open the UI at <http://localhost:8502>. The API and its docs are at <http://localhost:5055> and <http://localhost:5055/docs>.

To deploy against an external SurrealDB, use the default image. For an all-in-one container that embeds SurrealDB, build with `--target single` or run the `v1-latest-single` image variant (see `examples/docker-compose-single.yml`).

## Run from source

**Prerequisites:** Python 3.11–3.12, [uv](https://docs.astral.sh/uv/), Node.js 22+, Docker (for SurrealDB), and a `.env` file (see [Configuration](#configuration)).

```bash
# Backend dependencies (+ dev tools)
uv sync --group dev

# Frontend dependencies
cd web && npm install && cd ..

# Start SurrealDB, the API, the worker, and the frontend
make start-all
```

`make start-all` runs SurrealDB via `docker compose`, then the API on port 5055 and the frontend on port 3000.

For a leaner loop, start each piece separately:

| Command | What it runs |
| --- | --- |
| `make api` | FastAPI API on port 5055 (autoreload) |
| `make worker` | Background worker |
| `make frontend` | Next.js dev server on port 3000 |
| `make docker-build-local` | Build the production image locally |

The frontend proxies `/api/*` to the API. The web app uses the real backend by default. Set `NEXT_PUBLIC_PSYNAPSE_MOCK=true` only for local UI mock demos. For a split deployment (web on Vercel, backend elsewhere), set `NEXT_PUBLIC_API_URL=https://your-api.example.com` in the web app (or keep the `/api` proxy pointed at the backend).

## Configuration

Configuration is read from `.env`. The essentials:

| Variable | Purpose |
| --- | --- |
| `PSYNAPSE_ENCRYPTION_KEY` | Encrypts stored provider credentials. **Required for saving keys.** |
| `PSYNAPSE_PASSWORD` | Password for the UI and API. Empty disables authentication. |
| `SURREAL_URL` | SurrealDB endpoint (`ws://surrealdb:8000/rpc` in Docker). |
| `SURREAL_USER` / `SURREAL_PASSWORD` | Database credentials. Change before network exposure. |
| `SURREAL_NAMESPACE` / `SURREAL_DATABASE` | Database namespace and database name. |
| `PSYNAPSE_MAX_UPLOAD_SIZE_MB` | Upload/body size limit (default 100). |
| `PSYNAPSE_WORKER_MAX_TASKS` | Concurrent background tasks (default 5). |
| `CORS_ORIGINS` | Comma-separated web origins allowed to call the API (set this for Vercel/web-hosted frontend). |
| `NEXT_PUBLIC_API_URL` | Web-only: direct backend base URL for split deployments (leave empty when using Next `/api` proxy). |
| `PSYNAPSE_RETENTION_HOURS` | Retention window used by `scripts/retention_cleanup.py` (default 24). |

Model provider keys are configured in the web UI (Settings) and stored encrypted by the backend; environment-variable keys are a deprecated fallback. See `.env.example` for the full list and comments.

## Hosted web + hosted backend (current supported scope)

The prioritized deployment is **web UI hosted separately** (e.g. Vercel) calling a **hosted Psynapse backend** (FastAPI + SurrealDB + worker). Current supported working areas are **Notebooks** (`/notebooks`, notebook workspace) and the **demo notebook flow** (`/notebook/demo`). Other pages may be show-only.

### Realistic hosting

Free always-on hosting for the full backend stack is generally impractical. A practical baseline is a **single cheap VPS running Docker Compose** for ~50 total users / low concurrency / light use with **1-day data retention enforced**:

- Baseline: ~2 vCPU, 4 GB RAM, 20–30 GB SSD
- Tune down toward 15–20 GB only with confident cleanup, monitoring, and measured usage
- Scale up for heavy ingestion, many concurrent jobs, or heavy local AI
- Provider examples (terms/prices change): Hetzner Cloud, DigitalOcean, Vultr, Linode
- Oracle Cloud Always Free is a higher-friction optional experiment, not the default

### Required wiring

- Backend env: set `SURREAL_*`, `PSYNAPSE_ENCRYPTION_KEY`, and `CORS_ORIGINS=https://your-web-app.example` (plus password/auth settings as needed).
- Web env: set `NEXT_PUBLIC_API_URL=https://your-backend.example` if the browser should call the backend directly; otherwise configure the Next.js `/api` rewrite/proxy to the backend.
- Keep SurrealDB private (not publicly exposed).

### 1-day retention (required operational control)

Web user/session data is intended to last about 1 day. There is no built-in automatic purge yet; run a daily cleanup job:

```bash
# Preview what would be deleted
uv run python scripts/retention_cleanup.py --dry-run --retention-hours 24

# Delete data older than 24h and clean orphaned uploads
uv run python scripts/retention_cleanup.py --retention-hours 24
```

Run it via cron/systemd timer on the backend host (daily). Also configure log rotation and disk monitoring; cleanup failures can fill disk.

### Hosted smoke checklist (manual)

- Web loads `/notebooks` against hosted backend (no mock mode).
- Create/open/archive/delete notebook works.
- Open `/notebook/demo` (demo entry path) and confirm seeded demo content loads.
- In Settings, save a provider key, test connection, discover/register a model, set default chat model.
- Run one notebook chat question and confirm streamed answer/error is actionable.
- Verify browser network calls succeed cross-origin (CORS) and no secrets appear in responses/logs.
- Run retention cleanup (`--dry-run`, then real) and confirm disk/volume growth is bounded.

## Project layout

```
api/          FastAPI app, routers, auth/CORS, services
psynapse/     Core domain: AI, database, graphs, podcasts, utils
commands/     surreal-commands tasks (source, embedding, podcast)
web/          Next.js frontend
prompts/      Prompt templates per workflow
scripts/      Docker entrypoint, release-test tooling
tests/        pytest suite
```

## Testing & quality

```bash
# Backend
uv run pytest
uv run python -m mypy .
uv run ruff check .

# Frontend
cd web && npm test && npm run lint
```

`uv run pre-commit install` wires the same checks into local commits.

## License

MIT — see the project metadata in `pyproject.toml`.
