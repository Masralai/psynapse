"""Retention cleanup for short-lived hosted deployments.

Deletes expired notebooks/sources/notes/chat sessions and orphaned upload files.
Uses domain deletes so related records/files are cleaned through existing logic.
"""

from __future__ import annotations

import os
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from loguru import logger

from psynapse.config import UPLOADS_FOLDER
from psynapse.database.repository import repo_query
from psynapse.domain.notebook import ChatSession, Note, Notebook, Source


def _parse_dt(value: object) -> datetime | None:
    if not value:
        return None
    if isinstance(value, datetime):
        return value if value.tzinfo else value.replace(tzinfo=timezone.utc)
    if isinstance(value, str):
        try:
            return datetime.fromisoformat(value.replace("Z", "+00:00"))
        except Exception:
            return None
    return None


def _is_expired(row: dict[str, Any], cutoff: datetime) -> bool:
    ts = _parse_dt(row.get("updated")) or _parse_dt(row.get("created"))
    return ts is not None and ts < cutoff


async def _expired_ids(table: str, cutoff: datetime) -> list[str]:
    rows = await repo_query(f"SELECT id, created, updated FROM {table}")
    return [str(r["id"]) for r in rows if r.get("id") and _is_expired(r, cutoff)]


async def _has_notebook_refs_for_source(source_id: str) -> bool:
    rows = await repo_query(
        "SELECT count() AS count FROM reference WHERE in = $source_id GROUP ALL",
        {"source_id": source_id},
    )
    return bool(rows and (rows[0].get("count") or 0) > 0)


async def _has_notebook_refs_for_note(note_id: str) -> bool:
    rows = await repo_query(
        "SELECT count() AS count FROM artifact WHERE in = $note_id GROUP ALL",
        {"note_id": note_id},
    )
    return bool(rows and (rows[0].get("count") or 0) > 0)


async def _has_notebook_refs_for_chat_session(session_id: str) -> bool:
    rows = await repo_query(
        "SELECT out FROM refers_to WHERE in = $session_id",
        {"session_id": session_id},
    )
    return any(str(r.get("out", "")).startswith("notebook:") for r in rows)


async def _delete_sources(ids: list[str], dry_run: bool, *, require_unlinked: bool) -> int:
    deleted = 0
    for source_id in ids:
        if require_unlinked and await _has_notebook_refs_for_source(source_id):
            continue
        try:
            source = await Source.get(source_id)
        except Exception:
            continue
        deleted += 1
        if not dry_run:
            await source.delete()
    return deleted


async def _delete_notes(ids: list[str], dry_run: bool, *, require_unlinked: bool) -> int:
    deleted = 0
    for note_id in ids:
        if require_unlinked and await _has_notebook_refs_for_note(note_id):
            continue
        try:
            note = await Note.get(note_id)
        except Exception:
            continue
        deleted += 1
        if not dry_run:
            await note.delete()
    return deleted


async def _delete_chat_sessions(ids: list[str], dry_run: bool, *, require_unlinked: bool) -> int:
    deleted = 0
    for session_id in ids:
        if require_unlinked and await _has_notebook_refs_for_chat_session(session_id):
            continue
        try:
            session = await ChatSession.get(session_id)
        except Exception:
            continue
        deleted += 1
        if not dry_run:
            await session.delete()
    return deleted


async def _delete_notebooks(ids: list[str], dry_run: bool) -> int:
    deleted = 0
    for notebook_id in ids:
        try:
            notebook = await Notebook.get(notebook_id)
        except Exception:
            continue
        deleted += 1
        if not dry_run:
            await notebook.delete(delete_exclusive_sources=True)
    return deleted


async def cleanup_uploads(cutoff: datetime, dry_run: bool) -> int:
    root = Path(UPLOADS_FOLDER).resolve()
    if not root.exists():
        return 0
    removed = 0
    refs = await repo_query(
        "SELECT asset.file_path AS file_path FROM source WHERE asset.file_path != NONE"
    )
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


async def run_retention_cleanup(
    retention_hours: int | None = None,
    dry_run: bool = False,
) -> dict[str, Any]:
    """Run retention cleanup and return a summary."""
    hours = retention_hours
    if hours is None:
        hours = int(os.getenv("PSYNAPSE_RETENTION_HOURS", "24"))
    hours = max(int(hours), 1)

    cutoff = datetime.now(timezone.utc) - timedelta(hours=hours)
    logger.info(
        f"Retention cleanup starting (dry_run={dry_run}, hours={hours}, cutoff={cutoff.isoformat()})"
    )

    expired_notebooks = await _expired_ids("notebook", cutoff)
    expired_chat_sessions = await _expired_ids("chat_session", cutoff)
    expired_notes = await _expired_ids("note", cutoff)
    expired_sources = await _expired_ids("source", cutoff)

    notebooks_deleted = await _delete_notebooks(expired_notebooks, dry_run)

    if dry_run:
        chat_deleted = len(expired_chat_sessions)
        notes_deleted = len(expired_notes)
        sources_deleted = len(expired_sources)
    else:
        remaining_chat = await _expired_ids("chat_session", cutoff)
        remaining_notes = await _expired_ids("note", cutoff)
        remaining_sources = await _expired_ids("source", cutoff)
        chat_deleted = await _delete_chat_sessions(
            remaining_chat, dry_run=False, require_unlinked=True
        )
        notes_deleted = await _delete_notes(
            remaining_notes, dry_run=False, require_unlinked=True
        )
        sources_deleted = await _delete_sources(
            remaining_sources, dry_run=False, require_unlinked=True
        )

    uploads = await cleanup_uploads(cutoff, dry_run)
    result = {
        "dry_run": dry_run,
        "retention_hours": hours,
        "cutoff": cutoff.isoformat(),
        "notebooks": notebooks_deleted,
        "chat_sessions": chat_deleted,
        "notes": notes_deleted,
        "sources": sources_deleted,
        "uploads_orphan_files": uploads,
    }
    logger.info(f"Retention cleanup finished: {result}")
    return result
