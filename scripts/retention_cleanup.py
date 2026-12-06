#!/usr/bin/env python3
"""Delete Psynapse data older than a retention window.

Intended for the hosted web deployment where user/session data is short-lived
(~1 day by default). Uses domain deletes via the retention service.

Usage:
  uv run python scripts/retention_cleanup.py --dry-run
  uv run python scripts/retention_cleanup.py --retention-hours 24

Requires SurrealDB connection env vars (SURREAL_URL/USER/PASSWORD/NAMESPACE/DATABASE).
"""

from __future__ import annotations

import argparse
import asyncio
import os

from dotenv import load_dotenv

load_dotenv()

from psynapse.services.retention import run_retention_cleanup  # noqa: E402


async def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--retention-hours",
        type=int,
        default=int(os.getenv("PSYNAPSE_RETENTION_HOURS", "24")),
    )
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    result = await run_retention_cleanup(
        retention_hours=args.retention_hours,
        dry_run=args.dry_run,
    )
    mode = "DRY RUN" if result["dry_run"] else "DELETE"
    print(f"[{mode}] Retention cutoff: {result['cutoff']}")
    print(f"notebooks: {result['notebooks']}")
    print(f"chat_sessions: {result['chat_sessions']}")
    print(f"notes: {result['notes']}")
    print(f"sources: {result['sources']}")
    print(f"uploads_orphan_files: {result['uploads_orphan_files']}")
    print("Done. (Deletes expired notebooks via domain cascade; deletes other expired records only when unlinked from notebooks.)")
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
