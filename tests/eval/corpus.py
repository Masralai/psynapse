"""The evaluation corpus: documents, their identities, and labeled queries.

Deterministic and network-free. Documents are repository files; labels are
written by hand against file contents so the ground truth is trustworthy.

Queries are grouped by axis because vector and lexical retrieval fail in
different ways:

- ``identifier``: exact symbols and config keys. BM25 should win here.
- ``concept``: paraphrased questions that avoid the file's own vocabulary.
  Embeddings should win here.
- ``cross_cutting``: one correct file among many similar siblings (e.g. the
  API routers). Tests discrimination, not just topical matching.

Every query carries an ``anchor``: a substring that must occur in its gold
document(s). This makes a mislabeled query fail loudly instead of quietly
depressing the measured scores.
"""

from __future__ import annotations

import hashlib
from dataclasses import dataclass
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]

#: Repository files that make up the corpus. Curated rather than every file so
#: that each document has a distinct subject and labels can be unambiguous.
#: Files with no query targeting them are deliberate distractors.
DOCUMENT_PATHS = (
    "psynapse/config.py",
    "psynapse/exceptions.py",
    "psynapse/utils/chunking.py",
    "psynapse/utils/embedding.py",
    "psynapse/utils/token_utils.py",
    "psynapse/utils/context_builder.py",
    "psynapse/utils/error_classifier.py",
    "psynapse/utils/proxy.py",
    "psynapse/domain/base.py",
    "psynapse/domain/notebook.py",
    "psynapse/domain/transformation.py",
    "psynapse/domain/content_settings.py",
    "psynapse/domain/credential.py",
    "psynapse/domain/provider_config.py",
    "psynapse/graphs/ask.py",
    "psynapse/graphs/chat.py",
    "psynapse/graphs/source.py",
    "psynapse/graphs/source_chat.py",
    "psynapse/graphs/transformation.py",
    "psynapse/graphs/tools.py",
    "psynapse/graphs/prompt.py",
    "psynapse/ai/models.py",
    "psynapse/ai/provision.py",
    "psynapse/ai/provider_registry.py",
    "psynapse/ai/model_discovery.py",
    "psynapse/ai/connection_tester.py",
    "psynapse/ai/key_provider.py",
    "psynapse/database/repository.py",
    "psynapse/database/async_migrate.py",
    "psynapse/database/migrate.py",
    "api/main.py",
    "api/models.py",
    "api/auth.py",
    "api/middleware.py",
    "api/podcast_service.py",
    "api/command_service.py",
    "api/credentials_service.py",
    "api/routers/search.py",
    "api/routers/chat.py",
    "api/routers/sources.py",
    "api/routers/notes.py",
    "api/routers/notebooks.py",
    "api/routers/podcasts.py",
    "api/routers/models.py",
    "api/routers/credentials.py",
    "api/routers/embedding.py",
    "api/routers/embedding_rebuild.py",
    "api/routers/transformations.py",
    "api/routers/source_chat.py",
    "api/routers/commands.py",
    "api/routers/speaker_profiles.py",
    "api/routers/languages.py",
    "prompts/ask/entry.jinja",
    "prompts/ask/query_process.jinja",
    "prompts/ask/final_answer.jinja",
    "prompts/chat/system.jinja",
    "prompts/source_chat/system.jinja",
    "prompts/transformation/execute.jinja",
    "prompts/podcast/outline.jinja",
    "prompts/podcast/transcript.jinja",
    "prompts/pattern/generic.jinja",
    "docker-compose.yml",
    "pyproject.toml",
)


@dataclass(frozen=True)
class CorpusDocument:
    """One source file in the evaluation corpus."""

    doc_id: str
    path: str
    title: str
    text: str

    @property
    def parent_id(self) -> str:
        """The SurrealDB ``source`` record id this document is stored under."""
        return f"source:{self.doc_id}"


@dataclass(frozen=True)
class LabeledQuery:
    """A query with hand-assigned gold documents and a verifiable anchor."""

    text: str
    axis: str
    gold_paths: tuple[str, ...]
    anchor: str


def doc_id_for(path: str) -> str:
    """Deterministic record id for a repository path.

    Hashed so ids stay within SurrealDB's bare-identifier grammar and do not
    encode hierarchical paths into a record key.
    """
    digest = hashlib.sha1(path.encode("utf-8")).hexdigest()[:16]
    return f"doc_{digest}"


def _title_for(path: str) -> str:
    return Path(path).name


def build_corpus(root: Path = REPO_ROOT) -> list[CorpusDocument]:
    """Read every configured document, failing loudly on a missing path."""
    documents: list[CorpusDocument] = []
    missing: list[str] = []

    for relative in DOCUMENT_PATHS:
        absolute = root / relative
        if not absolute.is_file():
            missing.append(relative)
            continue
        documents.append(
            CorpusDocument(
                doc_id=doc_id_for(relative),
                path=relative,
                title=_title_for(relative),
                text=absolute.read_text(encoding="utf-8", errors="replace"),
            )
        )

    if missing:
        raise FileNotFoundError(f"corpus files missing: {missing}")
    if not documents:
        raise AssertionError("corpus is empty")
    return documents


# --------------------------------------------------------------------------
# Labeled queries.
#
# Written against file contents before any search ran, and never re-tuned after
# seeing results. Each anchor was confirmed against the file when written.
# --------------------------------------------------------------------------

QUERIES: tuple[LabeledQuery, ...] = (
    # --- identifier: exact symbols; lexical search is expected to do well ----
    LabeledQuery(
        "MIN_CHUNK_SIZE",
        "identifier",
        ("psynapse/utils/chunking.py",),
        "min_chunk_size",
    ),
    LabeledQuery(
        "detect_content_type_from_extension",
        "identifier",
        ("psynapse/utils/chunking.py",),
        "detect_content_type_from_extension",
    ),
    LabeledQuery(
        "EMBEDDING_BATCH_SIZE",
        "identifier",
        ("psynapse/utils/embedding.py",),
        "embedding_batch_size",
    ),
    LabeledQuery(
        "EMBEDDING_MAX_RETRIES",
        "identifier",
        ("psynapse/utils/embedding.py",),
        "embedding_max_retries",
    ),
    LabeledQuery(
        "DEFAULT_LLM_TIMEOUT_SECONDS",
        "identifier",
        ("psynapse/config.py",),
        "default_llm_timeout_seconds",
    ),
    LabeledQuery(
        "ASK_MAX_TOKENS", "identifier", ("psynapse/graphs/ask.py",), "ask_max_tokens"
    ),
    LabeledQuery(
        "get_current_timestamp",
        "identifier",
        ("psynapse/graphs/tools.py",),
        "get_current_timestamp",
    ),
    LabeledQuery(
        "ProviderSpec",
        "identifier",
        ("psynapse/ai/provider_registry.py",),
        "providerspec",
    ),
    LabeledQuery(
        "PROVIDER_SPECS",
        "identifier",
        ("psynapse/ai/provider_registry.py",),
        "provider_specs",
    ),
    LabeledQuery(
        "get_latest_version",
        "identifier",
        ("psynapse/database/async_migrate.py",),
        "get_latest_version",
    ),
    LabeledQuery(
        "bump_version",
        "identifier",
        ("psynapse/database/async_migrate.py",),
        "bump_version",
    ),
    LabeledQuery(
        "get_database_url",
        "identifier",
        ("psynapse/database/repository.py",),
        "get_database_url",
    ),
    LabeledQuery(
        "SourceState", "identifier", ("psynapse/graphs/source.py",), "sourcestate"
    ),
    LabeledQuery(
        "transform_content",
        "identifier",
        ("psynapse/graphs/source.py",),
        "transform_content",
    ),
    LabeledQuery(
        "create_insight",
        "identifier",
        ("psynapse/domain/notebook.py",),
        "create_insight",
    ),
    LabeledQuery("lifespan", "identifier", ("api/main.py",), "lifespan"),
    LabeledQuery(
        "surrealdb/surrealdb:v2",
        "identifier",
        ("docker-compose.yml",),
        "surrealdb/surrealdb:v2",
    ),
    # --- concept: paraphrased, avoiding the file's own vocabulary -----------
    LabeledQuery(
        "how are long documents divided into smaller pieces before embedding",
        "concept",
        ("psynapse/utils/chunking.py",),
        "recursivecharactertextsplitter",
    ),
    LabeledQuery(
        "combining several vectors into one for text longer than a single chunk",
        "concept",
        ("psynapse/utils/embedding.py",),
        "mean_pool",
    ),
    LabeledQuery(
        "planning several searches in advance and running them at the same time",
        "concept",
        ("psynapse/graphs/ask.py",),
        "trigger_queries",
    ),
    LabeledQuery(
        "keeping a conversation's history available between separate turns",
        "concept",
        ("psynapse/graphs/chat.py",),
        "checkpointer",
    ),
    LabeledQuery(
        "turning an uploaded web page or file into extracted text",
        "concept",
        ("psynapse/graphs/source.py",),
        "content-core",
    ),
    LabeledQuery(
        "protecting a stored provider secret with encryption",
        "concept",
        ("psynapse/domain/credential.py",),
        "encrypt",
    ),
    LabeledQuery(
        "retrying a failed request to a model server and waiting between tries",
        "concept",
        ("psynapse/utils/embedding.py",),
        "retry_delay",
    ),
    LabeledQuery(
        "counting how many tokens a piece of text contains",
        "concept",
        ("psynapse/utils/token_utils.py",),
        "token_count",
    ),
    LabeledQuery(
        "a background worker that processes embeddings out of band",
        "concept",
        ("psynapse/domain/notebook.py",),
        "embed_source",
    ),
    LabeledQuery(
        "turning a finished answer into an audio episode with two hosts",
        "concept",
        ("api/podcast_service.py",),
        "podcast",
    ),
    LabeledQuery(
        "rejecting requests whose body is larger than a configured limit",
        "concept",
        ("api/middleware.py",),
        "max_body",
    ),
    LabeledQuery(
        "requiring a password before the interface can be used",
        "concept",
        ("api/auth.py",),
        "password",
    ),
    LabeledQuery(
        "listing which models a provider exposes for chat and embedding",
        "concept",
        ("psynapse/ai/model_discovery.py",),
        "model",
    ),
    LabeledQuery(
        "validating that a provider is reachable before saving it",
        "concept",
        ("psynapse/ai/connection_tester.py",),
        "connection",
    ),
    LabeledQuery(
        "rewriting the database schema one numbered step at a time",
        "concept",
        ("psynapse/database/async_migrate.py",),
        "migration",
    ),
    LabeledQuery(
        "text short enough to fit the window is returned without being split",
        "concept",
        ("psynapse/utils/chunking.py",),
        "chunk_size",
    ),
    # --- cross_cutting: one right file among similar siblings --------------
    LabeledQuery(
        "a simple non-streaming endpoint that returns a finished answer to a question",
        "cross_cutting",
        ("api/routers/search.py",),
        "simple",
    ),
    LabeledQuery(
        "endpoints to list and cancel queued background jobs",
        "cross_cutting",
        ("api/routers/commands.py",),
        "commands",
    ),
    LabeledQuery(
        "regenerating embeddings for sources that already exist",
        "cross_cutting",
        ("api/routers/embedding_rebuild.py",),
        "rebuild",
    ),
    LabeledQuery(
        "endpoints for creating and editing notes",
        "cross_cutting",
        ("api/routers/notes.py",),
        "note",
    ),
    LabeledQuery(
        "endpoints for creating notebooks and listing their contents",
        "cross_cutting",
        ("api/routers/notebooks.py",),
        "notebook",
    ),
    LabeledQuery(
        "endpoints that expose the list of supported output languages",
        "cross_cutting",
        ("api/routers/languages.py",),
        "language",
    ),
    LabeledQuery(
        "endpoints for uploading a URL or file and listing sources",
        "cross_cutting",
        ("api/routers/sources.py",),
        "source",
    ),
    LabeledQuery(
        "the first prompt that turns a user question into a search plan",
        "cross_cutting",
        ("prompts/ask/entry.jinja",),
        "search",
    ),
    LabeledQuery(
        "instructions telling the model to cite document ids in brackets",
        "cross_cutting",
        ("prompts/ask/query_process.jinja",),
        "citing",
    ),
    LabeledQuery(
        "instructions for producing a podcast outline from sources",
        "cross_cutting",
        ("prompts/podcast/outline.jinja",),
        "outline",
    ),
    LabeledQuery(
        "the system prompt used when chatting with one specific source",
        "cross_cutting",
        ("prompts/source_chat/system.jinja",),
        "source",
    ),
    LabeledQuery(
        "endpoints for generating and downloading podcast episodes",
        "cross_cutting",
        ("api/routers/podcasts.py",),
        "podcast",
    ),
    LabeledQuery(
        "endpoints for adding, testing and removing provider credentials",
        "cross_cutting",
        ("api/routers/credentials.py",),
        "credential",
    ),
    LabeledQuery(
        "endpoints for choosing which model is used by default",
        "cross_cutting",
        ("api/routers/models.py",),
        "model",
    ),
    LabeledQuery(
        "endpoints that apply a saved transformation to a source",
        "cross_cutting",
        ("api/routers/transformations.py",),
        "transformation",
    ),
    LabeledQuery(
        "endpoints for managing who speaks in a generated episode",
        "cross_cutting",
        ("api/routers/speaker_profiles.py",),
        "speaker",
    ),
)
