from datetime import datetime, timedelta, timezone

from psynapse.services import retention as rc


def test_is_expired_uses_updated_then_created():
    cutoff = datetime(2026, 1, 2, tzinfo=timezone.utc)
    assert rc._is_expired({"updated": "2026-01-01T00:00:00Z"}, cutoff) is True
    assert rc._is_expired({"updated": "2026-01-03T00:00:00Z"}, cutoff) is False
    assert rc._is_expired({"created": "2026-01-01T00:00:00Z"}, cutoff) is True
    assert rc._is_expired({"created": "2026-01-03T00:00:00Z"}, cutoff) is False
    assert rc._is_expired({}, cutoff) is False


def test_cleanup_uploads_removes_only_unreferenced_old_files(tmp_path, monkeypatch):
    uploads = tmp_path / "uploads"
    uploads.mkdir()
    old_orphan = uploads / "old-orphan.txt"
    old_referenced = uploads / "old-referenced.txt"
    recent = uploads / "recent.txt"
    for p in (old_orphan, old_referenced, recent):
        p.write_text("x")

    old_ts = (datetime.now(timezone.utc) - timedelta(hours=48)).timestamp()
    recent_ts = (datetime.now(timezone.utc) - timedelta(hours=1)).timestamp()
    old_orphan.touch()
    os_utime = __import__("os").utime
    os_utime(old_orphan, (old_ts, old_ts))
    os_utime(old_referenced, (old_ts, old_ts))
    os_utime(recent, (recent_ts, recent_ts))

    monkeypatch.setattr(rc, "UPLOADS_FOLDER", str(uploads))

    async def fake_repo_query(*args, **kwargs):
        return [{"file_path": str(old_referenced)}]

    monkeypatch.setattr(rc, "repo_query", fake_repo_query)

    cutoff = datetime.now(timezone.utc) - timedelta(hours=24)
    import asyncio

    removed = asyncio.run(rc.cleanup_uploads(cutoff, dry_run=True))
    assert removed == 1
    assert old_orphan.exists()
    assert old_referenced.exists()
    assert recent.exists()

    removed2 = asyncio.run(rc.cleanup_uploads(cutoff, dry_run=False))
    assert removed2 == 1
    assert not old_orphan.exists()
    assert old_referenced.exists()
    assert recent.exists()
