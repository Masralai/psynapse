export const meta = {
  title: "Self-hosting",
  description:
    "Run Psynapse with Docker, manage auth, and keep your deployment up to date.",
  eyebrow: "Deploy",
};

export const content = `
Psynapse is designed to be self-hosted. The default setup runs the app and SurrealDB with Docker Compose. For most users, this is the recommended path.

## Default Docker Compose setup

The included \`docker-compose.yml\` starts two services:

- \`surrealdb\` - the database (SurrealDB v2)
- \`psynapse\` - the web UI, FastAPI API, and background worker

Start it with:

\`\`\`bash
docker compose up -d
\`\`\`

By default, the UI is published on port \`8502\` and the API on port \`5055\`.

## Single-container option

If you want an all-in-one container that embeds SurrealDB, Psynapse also publishes a single-image variant. The repository includes an example at \`examples/docker-compose-single.yml\`.

Use the single-image variant when you want the simplest deployment shape. Use the default multi-service Compose setup when you prefer keeping the database as a separate service.

## Authentication

Psynapse can protect both the UI and the REST API with a password.

- Set \`PSYNAPSE_PASSWORD\` in your \`.env\` file to enable password protection.
- Leave \`PSYNAPSE_PASSWORD\` empty to disable authentication.

If you expose Psynapse beyond your local machine, enable authentication and put it behind a reverse proxy with HTTPS.

## Database credentials

The default Compose file uses \`root\` / \`root\` for SurrealDB to keep local setup simple. Change \`SURREAL_USER\` and \`SURREAL_PASSWORD\` before exposing the instance to a network.

The same values are used by both the SurrealDB service and the Psynapse service in the shipped Compose file, so keep them in sync.

## Reverse proxy notes

The web UI is the main entry point. In the standard setup, the frontend proxies \`/api/*\` requests to the FastAPI backend. If you place Psynapse behind a reverse proxy, proxy to the web UI port (\`8502\`) unless you have a specific reason to expose the API separately.

Also make sure your proxy's request body limit matches your upload needs (see \`PSYNAPSE_MAX_UPLOAD_SIZE_MB\` in Configuration).

## Data persistence

The default Compose setup mounts persistent data:

- \`./surreal_data\` for SurrealDB data
- \`./notebook_data\` for Psynapse data (including uploaded/processed content and cached runtime assets)

Back up these directories before upgrades or migrations.

## Upgrades

A typical upgrade flow:

\`\`\`bash
docker compose pull
docker compose up -d
\`\`\`

Check container status and logs after upgrading:

\`\`\`bash
docker compose ps
docker compose logs -f psynapse
\`\`\`

## Operational checks

- API health/docs: \`http://localhost:5055/docs\`
- UI: \`http://localhost:8502\`
- If source processing seems stuck, check the \`psynapse\` container logs (the worker runs in the same service in the default image).

For all available runtime settings, see [Configuration](/docs/configuration).
`;