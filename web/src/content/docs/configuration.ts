export const meta = {
  title: "Configuration",
  description:
    "Environment variables and runtime settings for Docker and local development.",
  eyebrow: "Configure",
};

export const content = `
Psynapse reads configuration from environment variables. For local source runs, copy \`.env.example\` to \`.env\`. For the shipped Docker Compose setup, a few values are interpolated from \`.env\` and the rest are set in \`docker-compose.yml\`.

## Core settings

| Variable | Purpose | Notes |
| --- | --- | --- |
| \`PSYNAPSE_ENCRYPTION_KEY\` | Encrypts stored provider credentials | Required before saving provider keys in the UI. Generate with \`openssl rand -hex 32\`. |
| \`PSYNAPSE_PASSWORD\` | Protects the UI and API | Optional. Leave empty to disable auth. |
| \`SURREAL_URL\` | SurrealDB connection URL | Docker default: \`ws://surrealdb:8000/rpc\`. |
| \`SURREAL_USER\` | SurrealDB username | Default is \`root\` for local use; change before network exposure. |
| \`SURREAL_PASSWORD\` | SurrealDB password | Default is \`root\` for local use; change before network exposure. |
| \`SURREAL_NAMESPACE\` | SurrealDB namespace | Default: \`psynapse\`. |
| \`SURREAL_DATABASE\` | SurrealDB database name | Default: \`psynapse\`. |

## Runtime and processing settings

| Variable | Purpose | Notes |
| --- | --- | --- |
| \`PSYNAPSE_MAX_UPLOAD_SIZE_MB\` | Upload/request body size limit | Default is 100 MB. Also raise reverse-proxy limits if needed. |
| \`PSYNAPSE_WORKER_MAX_TASKS\` | Concurrent background worker tasks | Default is 5. Set to 1 for sequential processing on constrained/local-LLM setups. |
| \`PSYNAPSE_CHUNK_SIZE\` | Embedding chunk size (tokens) | Optional tuning knob. |
| \`PSYNAPSE_CHUNK_OVERLAP\` | Embedding chunk overlap (tokens) | Optional tuning knob. |

## Provider and integration fallbacks (deprecated)

Model provider credentials should be configured in the UI under **Settings -> Models**. Environment-variable provider keys still work as a fallback, but they are deprecated.

Examples:

- \`OPENAI_API_KEY\`
- \`ANTHROPIC_API_KEY\`
- \`GOOGLE_API_KEY\`
- \`GROQ_API_KEY\`
- \`OLLAMA_API_BASE\` (deprecated fallback; prefer UI configuration)
- \`OMLX_API_BASE\` / \`OMLX_API_KEY\` (deprecated fallback; prefer UI configuration)

## Network and proxy settings

In corporate or firewalled environments, you may need outbound proxy configuration:

- \`HTTP_PROXY\`
- \`HTTPS_PROXY\`
- \`NO_PROXY\`

If you use a proxy, keep internal SurrealDB hosts (such as \`localhost\`, \`127.0.0.1\`, \`surrealdb\`, \`host.docker.internal\`) in \`NO_PROXY\` so the app and worker can reach the database directly.

## Docker vs local source runs

- **Docker Compose:** The shipped \`docker-compose.yml\` reads \`PSYNAPSE_ENCRYPTION_KEY\`, \`PSYNAPSE_PASSWORD\`, \`SURREAL_USER\`, and \`SURREAL_PASSWORD\` from \`.env\`. Other values are usually set in the service \`environment:\` block.
- **Local source (\`make start-all\` / API / worker):** the app loads \`.env\` directly.

When you change Docker environment values, recreate the services (for example with \`docker compose up -d\`).
`;