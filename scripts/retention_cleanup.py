#!/usr/bin/env python3
"""Delete Psynapse data older than a retention window.

Intended for the hosted web deployment where user/session data is short-lived
(~1 day by default). This removes old notebooks/sources/notes/chat sessions and
cleans orphaned uploaded files.

Usage:
  uv run python scripts/retention_cleanup.py --dry-run
  uv run python scripts/retention_cleanup.py --retention-hours 24

Requires SurrealDB connection env vars (SURREAL_URL/USER/PASSWORD/NAMESPACE/DATABASE).
"""

from __future__ import annotations

import argparse
import asyncio
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

from psynapse.config import UPLOADS_FOLDER  # noqa: E402
from psynapse.database.repository import repo_query  # noqa: E402


def _parse_dt(value: str | None) -> datetime | None:
    if not value:
        return None
    try:
        # Surreal returns ISO strings; handle trailing Z.
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except Exception:
        return None


async def _delete_by_table(table: str, cutoff_iso: str, dry_run: bool) -> int:
    rows = await repo_query(
        f"SELECT id, created, updated FROM {table} WHERE (updated ?? created) < <datetime>$cutoff",
        {"cutoff": cutoff_iso},
    )
    ids = [r["id"] for r in rows if r.get("id")]
    if dry_run:
        return len(ids)
    for rid in ids:
        await repo_query("DELETE $id", {"id": rid})
    return len(ids)


async def cleanup_uploads(cutoff: datetime, dry_run: bool) -> int:
    root = Path(UPLOADS_FOLDER).resolve()
    if not root.exists():
        return 0
    removed = 0
    # keep files still referenced by sources
    refs = await repo_query("SELECT asset.file_path AS file_path FROM source WHERE asset.file_path != NONE")
    referenced = {str(Path(r["file_path"]).resolve()) for r in refs if r.get("file_path")}
    for path in root.iterdir():
        if not path.is_file():
            continue
        resolved = str(path.resolve())
        if resolved in referenced:
            continue
        mtime = datetime.fromtimestamp(path.stat().st_mtime, tz=timezone.utc)
        if mtime >= cutoff:
            continue
        removed += 1
        if not dry_run:
            try:
                path.unlink()
            except Exception:
                pass
    return removed


async def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--retention-hours", type=int, default=int(os.getenv("PSYNAPSE_RETENTION_HOURS", "24")))
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    cutoff = datetime.now(timezone.utc) - timedelta(hours=args.retention_hours)
    cutoff_iso = cutoff.isoformat()
    mode = "DRY RUN" if args.dry_run else "DELETE"
    print(f"[{mode}] Retention cutoff: {cutoff_iso}")

    # Order matters due to relations.
    counts = {}
    for table in ["chat_session", "note", "source", "notebook"]:
        counts[table] = await _delete_by_table(table, cutoff_iso, args.dry_run)
        print(f"{table}: {counts[table]}")

    uploads = await cleanup_uploads(cutoff, args.dry_run)
    print(f"uploads_orphan_files: {uploads}")

    print("Done.")
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
