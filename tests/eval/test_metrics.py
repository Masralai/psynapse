"""Unit tests for the retrieval metrics.

These exist so a scoring bug cannot masquerade as a retrieval finding. Each
case pins an arithmetic result that is checkable by hand.
"""

import pytest

from tests.eval.metrics import (
    QueryResult,
    aggregate,
    format_report,
    recall_at_k,
    reciprocal_rank,
)


class TestRecallAtK:
    def test_hit_at_first_position_scores_one(self):
        assert recall_at_k(["a", "b", "c"], ["a"]) == 1.0

    def test_hit_at_the_cutoff_still_counts(self):
        assert recall_at_k(["x", "y", "z", "w", "a", "b"], ["a"]) == 1.0

    def test_hit_one_past_the_cutoff_is_a_miss(self):
        assert recall_at_k(["x", "y", "z", "w", "v", "a"], ["a"]) == 0.0

    def test_partial_gold_coverage_is_fractional(self):
        # Two of four gold documents are in the top 5.
        assert recall_at_k(["a", "b", "x", "y", "z"], ["a", "b", "c", "d"]) == 0.5

    def test_empty_result_list_scores_zero(self):
        assert recall_at_k([], ["a"]) == 0.0

    def test_empty_gold_raises_rather_than_scoring_zero(self):
        # An unlabeled query is a labeling mistake; scoring it 0 would quietly
        # depress the measured recall and look like a retrieval problem.
        with pytest.raises(ValueError, match="unlabeled"):
            recall_at_k(["a"], [])

    def test_duplicate_gold_entries_do_not_inflate(self):
        assert recall_at_k(["a"], ["a", "a"]) == 1.0

    def test_custom_k_widens_the_window(self):
        assert recall_at_k(["x", "a"], ["a"], k=2) == 1.0
        assert recall_at_k(["x", "a"], ["a"], k=1) == 0.0


class TestReciprocalRank:
    def test_rank_one_is_one(self):
        assert reciprocal_rank(["a"], ["a"]) == 1.0

    def test_rank_three_is_one_third(self):
        assert reciprocal_rank(["x", "y", "a"], ["a"]) == pytest.approx(1 / 3)

    def test_no_hit_is_zero(self):
        assert reciprocal_rank(["x", "y"], ["a"]) == 0.0

    def test_uses_the_first_hit_not_the_best(self):
        # First correct hit is at rank 2, even though another gold is at rank 5.
        assert reciprocal_rank(["x", "a", "y", "z", "b"], ["a", "b"]) == 0.5

    def test_empty_gold_raises(self):
        with pytest.raises(ValueError, match="unlabeled"):
            reciprocal_rank(["a"], [])


class TestAggregate:
    def _results(self):
        return [
            QueryResult("q1", "identifier", "vector", ["a"], ["a"]),  # 1.0 / 1.0
            QueryResult("q2", "identifier", "vector", ["x", "a"], ["a"]),  # 1.0 / .5
            QueryResult("q3", "concept", "vector", ["x", "y"], ["a"]),  # 0.0 / 0.0
        ]

    def test_overall_scores_are_averaged_per_query(self):
        report = aggregate(self._results(), "vector")
        assert report.queries == 3
        assert report.recall == pytest.approx(2 / 3)
        assert report.mrr == pytest.approx(1.5 / 3)

    def test_axis_breakdown_separates_query_types(self):
        report = aggregate(self._results(), "vector")
        assert set(report.by_axis) == {"identifier", "concept"}
        assert report.by_axis["identifier"].recall == 1.0
        assert report.by_axis["identifier"].mrr == pytest.approx(0.75)
        assert report.by_axis["concept"].recall == 0.0
        assert report.by_axis["concept"].queries == 1

    def test_per_query_averaging_prevents_a_wide_gold_set_dominating(self):
        # Pooled recall would weight q_big four times as heavily.
        results = [
            QueryResult("q_small", "a", "vector", ["doc"], ["doc"]),
            QueryResult(
                "q_big", "a", "vector", ["x", "y", "z", "w"], ["d1", "d2", "d3", "d4"]
            ),
        ]
        report = aggregate(results, "vector")
        assert report.recall == pytest.approx(0.5)

    def test_unknown_method_raises(self):
        with pytest.raises(ValueError, match="no results"):
            aggregate(self._results(), "bm25")

    def test_methods_do_not_bleed_into_each_other(self):
        results = self._results() + [
            QueryResult("q4", "concept", "bm25", ["a"], ["a"]),
        ]
        assert aggregate(results, "bm25").queries == 1


class TestFormatReport:
    def test_renders_a_markdown_table_with_every_axis(self):
        report = aggregate(
            [QueryResult("q1", "identifier", "vector", ["a"], ["a"])], "vector"
        )
        rendered = format_report([report])
        assert "| Method | Axis | Queries | Recall@5 | MRR |" in rendered
        assert "| vector | (all) | 1 | 1.000 | 1.000 |" in rendered
        assert "| vector | identifier | 1 | 1.000 | 1.000 |" in rendered
