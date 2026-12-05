export const meta = {
  title: "Getting started",
  description:
    "What Psynapse is, how to run it with Docker, and where to go next.",
  eyebrow: "Overview",
};

export const content = `
Psynapse is an open-source, self-hosted research workspace. You collect documents, web pages, and audio/video into notebooks, then search and chat across your sources with answers that point back to the original material. It also supports notes, reusable transformations, and podcast generation.

## What you get

- **Notebooks** for grouping sources and notes into a research workspace.
- **Multi-format sources** including links, file uploads, and raw text.
- **Cited chat** that streams answers across selected sources.
- **Search and ask** over notebook content using full-text and vector retrieval.
- **Transformations** for reusable prompts like summaries and study guides.
- **Podcast generation** from notebook content.
- **Bring your own model** with credentials stored encrypted and managed in the UI.

## Quick start with Docker

The published image runs the web app, API, and background worker. The default Docker Compose setup also starts SurrealDB.

### 1. Prepare your environment

Copy the example environment file and set the required values:

\`\`\`bash
cp .env.example .env
\`\`\`

At minimum, set an encryption key before saving provider credentials:

\`\`\`bash
# Generate a key
openssl rand -hex 32
\`\`\`

Put the generated value in \`.env\` as \`PSYNAPSE_ENCRYPTION_KEY\`.

\`PSYNAPSE_PASSWORD\` is optional. Leave it empty to disable password protection, or set it to require a password for the UI and API.

### 2. Start the stack

\`\`\`bash
docker compose up -d
\`\`\`

### 3. Open Psynapse

- Web UI: [http://localhost:8502](http://localhost:8502)
- API: [http://localhost:5055](http://localhost:5055)
- API docs (Swagger): [http://localhost:5055/docs](http://localhost:5055/docs)

## First run checklist

1. Open **Settings / Models** in the app and configure a model provider.
2. Create a notebook.
3. Add a source (link, upload, or text).
4. Wait for processing to finish, then ask a question or run a search.

## Next steps

- Need deployment details? Read [Self-hosting](/docs/self-hosting).
- Need environment variable reference? Read [Configuration](/docs/configuration).
- Need to connect providers? Read [Models](/docs/models).
`;