"""Optional in-process retention scheduler.

Disabled by default. Intended for hosted deployments that need automatic
1-day data churn without external cron.
"""

from __future__ import annotations

import asyncio
import os
from typing import Any

from loguru import logger

from psynapse.services.retention import run_retention_cleanup

_TRUTHY = {"1", "true", "yes", "on"}
_FALSEY = {"0", "false", "no", "off", ""}


def should_enable_retention() -> bool:
    value = os.getenv("PSYNAPSE_RETENTION_ENABLED")
    if value is None:
        return False
    normalized = value.strip().lower()
    if normalized in _TRUTHY:
        return True
    if normalized in _FALSEY:
        return False
    return False


def get_retention_hours() -> int:
    try:
        hours = int(os.getenv("PSYNAPSE_RETENTION_HOURS", "24"))
    except ValueError:
        hours = 24
    return max(hours, 1)


def get_retention_interval_seconds() -> int:
    try:
        minutes = int(os.getenv("PSYNAPSE_RETENTION_INTERVAL_MINUTES", str(24 * 60)))
    except ValueError:
        minutes = 24 * 60
    # Clamp to at least 1 minute to avoid accidental tight loops.
    return max(minutes, 1) * 60


async def run_retention_once_safely(retention_hours: int | None = None) -> dict[str, Any]:
    try:
        return await run_retention_cleanup(retention_hours=retention_hours, dry_run=False)
    except Exception as e:
        logger.error(f"Retention cleanup failed: {e}")
        return {"error": str(e)}


async def retention_loop(
    *,
    stop_event: asyncio.Event,
    retention_hours: int | None = None,
    interval_seconds: int | None = None,
    run_immediately: bool = True,
) -> None:
    interval = get_retention_interval_seconds() if interval_seconds is None else max(int(interval_seconds), 1)
    hours = get_retention_hours() if retention_hours is None else retention_hours

    if run_immediately:
        await run_retention_once_safely(retention_hours=hours)

    while not stop_event.is_set():
        try:
            await asyncio.wait_for(stop_event.wait(), timeout=interval)
            break
        except asyncio.TimeoutError:
            pass
        await run_retention_once_safely(retention_hours=hours)
