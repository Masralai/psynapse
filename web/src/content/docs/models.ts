export const meta = {
  title: "Models",
  description:
    "Connect cloud or local model providers and manage credentials in Psynapse.",
  eyebrow: "Providers",
};

export const content = `
Psynapse is model-agnostic. You can connect cloud providers, local models, or OpenAI/Anthropic-compatible endpoints, then switch models from the app.

## Recommended setup (UI)

Configure providers in the app under **Settings -> Models** (the API also exposes this as the models/credentials configuration surface).

This is the recommended approach because:

- credentials are stored encrypted
- keys can be rotated without restarting the stack
- multiple credentials per provider are supported
- configuration is managed in one place

## Supported providers

Psynapse supports a broad set of providers, including:

- OpenAI
- Anthropic
- Google
- Groq
- Mistral
- DeepSeek
- xAI
- OpenRouter
- Azure
- Vertex
- Cohere
- Voyage
- ElevenLabs
- Deepgram
- DashScope
- MiniMax
- Novita
- SiliconFlow
- Z.AI
- Ollama (local)
- oMLX (local, Apple Silicon)
- OpenAI-compatible endpoints
- Anthropic-compatible endpoints

The exact models available depend on the provider and the credentials you configure.

## Local models

For local inference, Psynapse can work with providers such as Ollama and oMLX. Configure them through the Models settings in the UI. If you run Psynapse in Docker and your model server runs on the host machine, make sure the configured base URL is reachable from the container.

## Environment variable fallback (deprecated)

Provider API keys in environment variables (for example \`OPENAI_API_KEY\`) are still supported as a fallback, but they are deprecated. Prefer configuring credentials in the UI.

If you previously relied on env vars, migrating to UI-managed credentials makes rotation and multi-provider setups easier.

## Practical tips

- Set \`PSYNAPSE_ENCRYPTION_KEY\` before saving credentials.
- Start with one chat model and one embedding-capable setup, then expand.
- If a model call fails, confirm the provider credential, base URL (for local/compatible endpoints), and container network reachability.
`;