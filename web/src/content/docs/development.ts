export const meta = {
  title: "Development",
  description:
    "Run Psynapse from source, understand the project layout, and use the API.",
  eyebrow: "Contribute",
};

export const content = `
This page covers local development for contributors and advanced users. For normal usage, the Docker quick start is simpler.

## Prerequisites

- Python 3.11-3.12
- [uv](https://docs.astral.sh/uv/)
- Node.js 22+
- Docker (for SurrealDB)
- A configured \`.env\` file (copy from \`.env.example\`)

## Run from source

Install dependencies:

\`\`\`bash
uv sync --group dev
cd web && npm install
\`\`\`

Start the full local stack:

\`\`\`bash
make start-all
\`\`\`

This starts SurrealDB (via Docker), the API, the background worker, and the Next.js frontend.

Useful separate commands:

\`\`\`bash
make api
make worker
make frontend
\`\`\`

Default local endpoints:

- Frontend (dev): \`http://localhost:3000\`
- API: \`http://localhost:5055\`
- API docs (Swagger): \`http://localhost:5055/docs\`

## Project layout

- \`api/\` - FastAPI app, routers, services
- \`psynapse/\` - core domain logic (AI, database, graphs, podcasts, utils)
- \`commands/\` - background jobs (source processing, embedding, podcasts)
- \`web/\` - Next.js frontend
- \`prompts/\` - prompt templates
- \`scripts/\` - scripts and operational helpers
- \`tests/\` - Python tests

## Tests and quality checks

Backend:

\`\`\`bash
uv run pytest
uv run python -m mypy .
uv run ruff check .
\`\`\`

Frontend:

\`\`\`bash
cd web
npm test
npm run lint
\`\`\`

## API surface (high level)

The backend is a FastAPI app. The main route groups include:

- \`auth\` - authentication/session endpoints
- \`notebooks\`, \`sources\`, \`notes\` - core workspace objects
- \`chat\`, \`source_chat\`, \`search\`, \`ask\` - retrieval and chat flows
- \`models\`, \`credentials\`, \`providers\` - model/provider configuration
- \`transformations\`, \`podcasts\`, \`episode_profiles\`, \`speaker_profiles\` - generation features
- \`settings\`, \`config\`, \`commands\` - app configuration and background command status

For the exact, current endpoint reference, use the running API docs:

- Swagger UI: \`/docs\`
- ReDoc: \`/redoc\`
`;