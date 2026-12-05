"""Seeds a real in-memory SurrealDB with the evaluation corpus.

Uses ``AsyncSurreal("mem://")``: an embedded, in-process SurrealDB, so the
harness runs the production SQL and migrations with no server, container or
downloaded binary. The same approach the existing regression tests use.

The embedder is a local ONNX MiniLM model. It is injected at the same seam the
product uses (``model_manager.get_embedding_model``) rather than faked deeper,
so the code path under measurement is the real one.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any, Iterable

import pytest
import pytest_asyncio
from surrealdb import AsyncSurreal, RecordID

from psynapse.utils.chunking import chunk_text
from tests.eval.corpus import CorpusDocument, build_corpus

REPO_ROOT = Path(__file__).resolve().parents[2]
MIGRATIONS_DIR = REPO_ROOT / "psynapse" / "database" / "migrations"

#: Local embedding model. 384-dimensional, matches the dimension the harness
#: asserts so a silent model swap cannot quietly invalidate a comparison.
EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"
EMBEDDING_DIM = 384

#: Mirrors the default floor in ``psynapse.domain.notebook.vector_search``.
MIN_SIMILARITY = 0.2

#: Rows per bulk insert. Large enough to be fast, small enough to stay under
#: any single-request size limit.
INSERT_BATCH = 100


def up_migration_files() -> list[Path]:
    """Every up-migration, ordered by its numeric prefix.

    Excludes ``*_down.surrealql`` rollback files and sorts numerically so
    ``10`` follows ``9`` rather than ``1``.
    """
    files = [
        path
        for path in MIGRATIONS_DIR.glob("*.surrealql")
        if not path.name.endswith("_down.surrealql")
    ]
    return sorted(files, key=lambda path: int(path.name.split(".")[0]))


class LocalEmbedder:
    """fastembed-backed embedder with the ``embed``/``aembed`` shape the app uses."""

    def __init__(self) -> None:
        from fastembed import TextEmbedding

        self._model = TextEmbedding(EMBEDDING_MODEL)

    def embed(self, texts: Iterable[str]) -> list[list[float]]:
        return [list(map(float, vector)) for vector in self._model.embed(list(texts))]


@dataclass
class EmbeddedCorpus:
    """The corpus after real chunking and real embedding."""

    documents: list[CorpusDocument]
    chunks_by_doc: dict[str, list[str]]
    embeddings_by_doc: dict[str, list[list[float]]]
    embedder: LocalEmbedder

    @property
    def chunk_count(self) -> int:
        return sum(len(chunks) for chunks in self.chunks_by_doc.values())

    def document_for_record_id(self, record_id: str) -> str | None:
        """Map a SurrealDB ``source`` id back to a corpus path."""
        prefix = "source:"
        key = record_id[len(prefix) :] if record_id.startswith(prefix) else record_id
        for document in self.documents:
            if document.doc_id == key:
                return document.path
        return None


@pytest.fixture(scope="session")
def embedded_corpus() -> EmbeddedCorpus:
    """Chunk and embed the corpus once per session.

    Skips the whole eval suite when the local embedder is unavailable. It must
    not fall back to a fake embedder: that would produce cosine similarities
    with no relation to text meaning while still emitting a confident number.
    """
    try:
        embedder = LocalEmbedder()
    except Exception as exc:  # ImportError, model download failure, ...
        pytest.skip(f"local embedder unavailable ({exc!r}); cannot measure retrieval")

    documents = build_corpus()
    chunks_by_doc: dict[str, list[str]] = {}
    flat_chunks: list[str] = []

    for document in documents:
        chunks = chunk_text(document.text)
        if not chunks:
            raise AssertionError(f"chunking produced nothing for {document.path}")
        chunks_by_doc[document.path] = chunks
        flat_chunks.extend(chunks)

    embeddings = embedder.embed(flat_chunks)
    if len(embeddings) != len(flat_chunks):
        raise AssertionError("embedder returned the wrong number of vectors")
    if any(len(vector) != EMBEDDING_DIM for vector in embeddings):
        raise AssertionError(f"unexpected embedding dimension (expected {EMBEDDING_DIM})")

    # Group the flat embedding list back onto documents in the same order.
    embeddings_by_doc: dict[str, list[list[float]]] = {}
    cursor = 0
    for document in documents:
        count = len(chunks_by_doc[document.path])
        embeddings_by_doc[document.path] = embeddings[cursor : cursor + count]
        cursor += count

    return EmbeddedCorpus(
        documents=documents,
        chunks_by_doc=chunks_by_doc,
        embeddings_by_doc=embeddings_by_doc,
        embedder=embedder,
    )


@pytest_asyncio.fixture(scope="session", loop_scope="session")
async def seeded_db(embedded_corpus: EmbeddedCorpus):
    """A live in-memory SurrealDB with the schema applied and corpus inserted."""
    async with AsyncSurreal("mem://") as db:
        await db.use("psynapse_eval", "retrieval")

        for migration in up_migration_files():
            try:
                await db.query(migration.read_text(encoding="utf-8"))
            except Exception as exc:
                raise AssertionError(
                    f"migration {migration.name} failed to apply: {exc!r}"
                ) from exc

        await _insert_corpus(db, embedded_corpus)
        yield db


async def _insert_corpus(db: AsyncSurreal, corpus: EmbeddedCorpus) -> None:
    """Insert one ``source`` row per document and one ``source_embedding`` per chunk."""
    embeddings: dict[str, list[list[float]]] = corpus.embeddings_by_doc  # type: ignore[attr-defined]

    source_rows = [
        {
            "id": RecordID("source", document.doc_id),
            "title": document.title,
            "full_text": document.text,
        }
        for document in corpus.documents
    ]
    await _bulk_insert(db, "source", source_rows)

    chunk_rows: list[dict[str, Any]] = []
    for document in corpus.documents:
        for order, (chunk, vector) in enumerate(
            zip(corpus.chunks_by_doc[document.path], embeddings[document.path])
        ):
            chunk_rows.append(
                {
                    "source": RecordID("source", document.doc_id),
                    "order": order,
                    "content": chunk,
                    "embedding": vector,
                }
            )
    await _bulk_insert(db, "source_embedding", chunk_rows)

    # Assert the fixture actually built. A schemafull create that silently
    # fails would leave an empty store and every recall figure would read 0.
    inserted = await db.query("SELECT count() AS n FROM source_embedding GROUP ALL;")
    total = int(_first_record(inserted).get("n", 0))
    expected = corpus.chunk_count
    if total != expected:
        raise AssertionError(
            f"seeded {total} chunks but expected {expected}; "
            "the store is not what the scores would claim to measure"
        )


async def _bulk_insert(db: AsyncSurreal, table: str, rows: list[dict[str, Any]]) -> None:
    for start in range(0, len(rows), INSERT_BATCH):
        batch = rows[start : start + INSERT_BATCH]
        await db.query(f"INSERT INTO {table} $rows;", {"rows": batch})


def _first_record(result: Any) -> dict[str, Any]:
    """Pull the single record out of a ``db.query`` result list."""
    if isinstance(result, list) and result:
        first = result[0]
        if isinstance(first, list):
            return first[0]
        if isinstance(first, dict):
            return first
    raise AssertionError(f"expected a record list, got {result!r}")
