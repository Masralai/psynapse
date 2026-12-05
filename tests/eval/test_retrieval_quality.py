"""Measures retrieval quality of Psynapse's two search methods.

Runs the production SurrealQL against a real in-memory SurrealDB and reports
recall@5 and MRR for each method, overall and per query axis.

Vector and lexical results are reported separately and never fused. Psynapse
has vector search with BM25 as an embedding-outage fallback; it has no hybrid
retriever, so a combined figure would describe a capability that does not
exist in the product.
"""

from __future__ import annotations

from typing import Any

import pytest

from tests.eval.corpus import QUERIES, LabeledQuery
from tests.eval.metrics import K, QueryResult, aggregate, format_report
from tests.eval.surreal_fixture import (
    MIN_SIMILARITY,
    EmbeddedCorpus,
    embedded_corpus,
    seeded_db,
)

#: Matches the retrieval depth used by the ask graph
#: (``provide_answer`` passes 10 to ``vector_search``).
MATCH_COUNT = 10

pytestmark = pytest.mark.asyncio(loop_scope="session")


def _rows(result: Any) -> list[dict[str, Any]]:
    if not isinstance(result, list):
        raise AssertionError(f"expected a row list, got {result!r}")
    return [row for row in result if isinstance(row, dict)]


async def _vector_ranked(
    db: Any, corpus: EmbeddedCorpus, query: LabeledQuery
) -> list[str]:
    vector = corpus.embedder.embed([query.text])[0]
    rows = _rows(
        await db.query(
            "RETURN fn::vector_search($vector, $limit, true, true, $min, NONE);",
            {"vector": vector, "limit": MATCH_COUNT, "min": MIN_SIMILARITY},
        )
    )
    return _to_documents(rows, corpus)


async def _lexical_ranked(
    db: Any, corpus: EmbeddedCorpus, query: LabeledQuery
) -> list[str]:
    rows = _rows(
        await db.query(
            "RETURN fn::text_search($text, $limit, true, true, NONE);",
            {"text": query.text, "limit": MATCH_COUNT},
        )
    )
    return _to_documents(rows, corpus)


def _to_documents(rows: list[dict[str, Any]], corpus: EmbeddedCorpus) -> list[str]:
    """Map ranked chunk/source hits to document paths, preserving rank order."""
    ranked: list[str] = []
    for row in rows:
        raw_id = row.get("id")
        if raw_id is None:
            continue
        path = corpus.document_for_record_id(str(raw_id))
        if path is None:
            continue
        if path not in ranked:
            ranked.append(path)
    return ranked


async def test_measure_both_methods(seeded_db, embedded_corpus, capsys):
    """Run the eval and print the report.

    Written as one test so a single live connection and a single seeded store
    serve every query, which keeps the run fast and the numbers comparable.
    """
    corpus = embedded_corpus
    results: list[QueryResult] = []

    for query in QUERIES:
        vector_ranked = await _vector_ranked(seeded_db, corpus, query)
        lexical_ranked = await _lexical_ranked(seeded_db, corpus, query)

        results.append(
            QueryResult(
                query.text, query.axis, "vector", vector_ranked, list(query.gold_paths)
            )
        )
        results.append(
            QueryResult(
                query.text, query.axis, "bm25", lexical_ranked, list(query.gold_paths)
            )
        )

    vector_report = aggregate(results, "vector")
    bm25_report = aggregate(results, "bm25")
    report = format_report([vector_report, bm25_report], k=K)

    counts = {
        "documents": len(corpus.documents),
        "chunks": corpus.chunk_count,
        "queries": len(QUERIES),
        "min_similarity": MIN_SIMILARITY,
        "match_count": MATCH_COUNT,
    }
    summary = (
        f"\nCorpus: {counts['documents']} documents, {counts['chunks']} chunks, "
        f"{counts['queries']} labeled queries\n"
        f"Vector floor: {counts['min_similarity']} | depth: {counts['match_count']}\n"
    )
    print(summary + report)  # noqa: T201 - this is the deliverable

    assert vector_report.queries == len(QUERIES)
    assert bm25_report.queries == len(QUERIES)
    assert 0.0 <= vector_report.recall <= 1.0
    assert 0.0 <= bm25_report.recall <= 1.0
    assert 0.0 <= vector_report.mrr <= 1.0
    assert 0.0 <= bm25_report.mrr <= 1.0

    # Gates. These assert the measured *shape* of the product rather than exact
    # values, so a genuine regression fails while ordinary scoring noise does
    # not. They encode the finding the report is meant to support: the two
    # methods are complementary, with lexical search winning on exact
    # identifiers and vector search winning on paraphrases.
    assert bm25_report.by_axis["identifier"].recall > 0.9, (
        "lexical search should retrieve exact identifiers reliably: "
        f"{bm25_report.by_axis['identifier'].recall:.3f}"
    )
    assert vector_report.by_axis["concept"].recall > bm25_report.by_axis[
        "concept"
    ].recall, "vector search should beat lexical search on paraphrased queries"
    assert vector_report.recall >= 0.5, (
        f"vector recall@5 collapsed to {vector_report.recall:.3f}; "
        "this indicates a harness or schema regression, not a retrieval result"
    )

