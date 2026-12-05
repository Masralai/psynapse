"""Retrieval-quality metrics: recall@k and MRR.

Pure functions over ranked ID lists. No database, no models, no I/O, so the
arithmetic can be tested in isolation from anything that could hide a bug.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Iterable, Sequence

#: Cutoff for the recall@k metric reported by the harness.
K = 5


def recall_at_k(ranked: Sequence[str], gold: Iterable[str], k: int = K) -> float:
    """Fraction of gold documents that appear in the top ``k`` results.

    A query with no gold documents is a labeling error, not a miss, so it
    raises instead of silently scoring 0.
    """
    gold_set = set(gold)
    if not gold_set:
        raise ValueError("gold document set is empty; this query is unlabeled")

    top_k = set(ranked[:k])
    return len(gold_set & top_k) / len(gold_set)


def reciprocal_rank(ranked: Sequence[str], gold: Iterable[str]) -> float:
    """Reciprocal rank of the first correct hit, or 0.0 if there is none."""
    gold_set = set(gold)
    if not gold_set:
        raise ValueError("gold document set is empty; this query is unlabeled")

    for position, doc_id in enumerate(ranked, start=1):
        if doc_id in gold_set:
            return 1.0 / position
    return 0.0


@dataclass
class QueryResult:
    """One query scored against one retrieval method."""

    query: str
    axis: str
    method: str
    ranked: list[str]
    gold: list[str]

    @property
    def recall(self) -> float:
        return recall_at_k(self.ranked, self.gold)

    @property
    def rr(self) -> float:
        return reciprocal_rank(self.ranked, self.gold)


@dataclass
class MethodReport:
    """Aggregated scores for one method, plus an axis breakdown."""

    method: str
    recall: float
    mrr: float
    queries: int
    by_axis: dict[str, "AxisReport"] = field(default_factory=dict)


@dataclass
class AxisReport:
    """Aggregated scores for one query axis within a method."""

    axis: str
    recall: float
    mrr: float
    queries: int


def aggregate(results: Sequence[QueryResult], method: str) -> MethodReport:
    """Aggregate per-query results for ``method`` into overall and per-axis scores.

    Recall is averaged per query rather than pooled across all gold sets, so a
    query with many gold documents cannot dominate one with a single answer.
    """
    subset = [r for r in results if r.method == method]
    if not subset:
        raise ValueError(f"no results recorded for method {method!r}")

    axis_names = sorted({r.axis for r in subset})
    by_axis = {}
    for axis in axis_names:
        axis_rows = [r for r in subset if r.axis == axis]
        by_axis[axis] = AxisReport(
            axis=axis,
            recall=_mean(r.recall for r in axis_rows),
            mrr=_mean(r.rr for r in axis_rows),
            queries=len(axis_rows),
        )

    return MethodReport(
        method=method,
        recall=_mean(r.recall for r in subset),
        mrr=_mean(r.rr for r in subset),
        queries=len(subset),
        by_axis=by_axis,
    )


def _mean(values: Iterable[float]) -> float:
    numbers = list(values)
    if not numbers:
        raise ValueError("cannot average an empty series")
    return sum(numbers) / len(numbers)


def format_report(reports: Sequence[MethodReport], k: int = K) -> str:
    """Render a markdown table of the measured results."""
    lines = [
        f"## Retrieval quality (k={k})",
        "",
        "| Method | Axis | Queries | Recall@5 | MRR |",
        "| --- | --- | --- | --- | --- |",
    ]
    for report in reports:
        lines.append(
            f"| {report.method} | (all) | {report.queries} | "
            f"{report.recall:.3f} | {report.mrr:.3f} |"
        )
        for axis in report.by_axis.values():
            lines.append(
                f"| {report.method} | {axis.axis} | {axis.queries} | "
                f"{axis.recall:.3f} | {axis.mrr:.3f} |"
            )
    return "\n".join(lines)
