"""Sanity checks on the corpus and its labels.

A wrong label silently corrupts every score the harness reports, and it is
invisible in the output. These tests make labeling errors fail loudly instead.

Nothing here touches a database or a model.
"""

from collections import Counter

import pytest

from tests.eval.corpus import (
    DOCUMENT_PATHS,
    QUERIES,
    REPO_ROOT,
    build_corpus,
    doc_id_for,
)

CORPUS = {doc.path: doc for doc in build_corpus()}


class TestDocuments:
    def test_every_configured_path_exists(self):
        missing = [p for p in DOCUMENT_PATHS if p not in CORPUS]
        assert not missing, f"configured corpus paths are missing: {missing}"

    def test_document_ids_are_unique(self):
        ids = [doc.doc_id for doc in CORPUS.values()]
        duplicates = [i for i, n in Counter(ids).items() if n > 1]
        assert not duplicates, f"duplicate document ids: {duplicates}"

    def test_document_ids_are_valid_surreal_record_keys(self):
        # Unquoted record ids must not contain ':', whitespace or punctuation.
        for doc in CORPUS.values():
            assert doc.doc_id.replace("_", "").isalnum(), doc.doc_id
            assert ":" not in doc.doc_id

    def test_ids_are_deterministic(self):
        for path in DOCUMENT_PATHS:
            assert doc_id_for(path) == doc_id_for(path)

    def test_no_document_is_empty(self):
        empty = [doc.path for doc in CORPUS.values() if not doc.text.strip()]
        assert not empty, f"corpus documents are empty: {empty}"

    def test_build_corpus_rejects_a_missing_file(self, tmp_path):
        # Guards the fail-loudly contract: a missing file must not silently
        # shrink the corpus and change every number.
        with pytest.raises(FileNotFoundError, match="missing"):
            build_corpus(tmp_path)


class TestQueryLabels:
    def test_query_texts_are_unique(self):
        texts = [q.text for q in QUERIES]
        duplicates = [t for t, n in Counter(texts).items() if n > 1]
        assert not duplicates, f"duplicate query texts: {duplicates}"

    def test_every_query_has_at_least_one_gold_document(self):
        unlabeled = [q.text for q in QUERIES if not q.gold_paths]
        assert not unlabeled, f"queries with no gold documents: {unlabeled}"

    def test_every_gold_path_is_in_the_corpus(self):
        unknown = sorted(
            {p for q in QUERIES for p in q.gold_paths if p not in CORPUS}
        )
        assert not unknown, f"gold paths are not in the corpus: {unknown}"

    def test_axes_are_one_of_the_declared_kinds(self):
        allowed = {"identifier", "concept", "cross_cutting"}
        assert {q.axis for q in QUERIES} <= allowed

    def test_each_axis_has_enough_queries_to_be_meaningful(self):
        counts = Counter(q.axis for q in QUERIES)
        for axis in ("identifier", "concept", "cross_cutting"):
            assert counts[axis] >= 8, f"axis {axis} has only {counts[axis]} queries"

    def test_the_query_set_is_large_enough_to_report(self):
        assert len(QUERIES) >= 40, len(QUERIES)


class TestAnchorsAreVerifiable:
    """Every anchor must actually occur in its gold document(s).

    This catches a label pointing at the wrong file, which would otherwise look
    like a retrieval failure rather than a labeling mistake.
    """

    @pytest.mark.parametrize("query", QUERIES, ids=lambda q: q.text)
    def test_anchor_occurs_in_every_gold_document(self, query):
        for path in query.gold_paths:
            assert query.anchor.lower() in CORPUS[path].text.lower(), (
                f"anchor {query.anchor!r} does not occur in gold document {path!r} "
                f"for query {query.text!r}"
            )


class TestIdentifierLabelsAreUnambiguous:
    """An identifier query must be gradeable: the token should not be scattered.

    If a symbol occurs in many unrelated files, a single gold label is
    ambiguous and the query would understate retrieval quality for reasons that
    have nothing to do with retrieval.
    """

    @pytest.mark.parametrize(
        "query", [q for q in QUERIES if q.axis == "identifier"], ids=lambda q: q.text
    )
    def test_identifier_occurs_only_in_its_gold_documents(self, query):
        needle = query.anchor.lower()
        matches = {p for p, doc in CORPUS.items() if needle in doc.text.lower()}
        assert set(query.gold_paths) <= matches, (
            f"{needle!r} is missing from a gold document: "
            f"gold={query.gold_paths} matches={sorted(matches)}"
        )
        assert matches == set(query.gold_paths), (
            f"{needle!r} also appears in non-gold files {sorted(matches - set(query.gold_paths))}; "
            "an identifier query must be gradeable to a known document set"
        )


class TestRepositoryRoot:
    def test_repo_root_contains_the_package(self):
        assert (REPO_ROOT / "psynapse").is_dir()
