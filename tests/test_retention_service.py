from datetime import datetime, timedelta, timezone

import pytest

from psynapse.services import retention


class FakeModel:
    deleted_ids = []

    def __init__(self, id):
        self.id = id

    async def delete(self, *args, **kwargs):
        FakeModel.deleted_ids.append((type(self).__name__, str(self.id), kwargs))

    @classmethod
    async def get(cls, id):
        return cls(id)


@pytest.mark.asyncio
async def test_run_retention_cleanup_dry_run_reports_counts(monkeypatch):
    now = datetime.now(timezone.utc)
    old = (now - timedelta(hours=48)).isoformat()
    recent = (now - timedelta(hours=1)).isoformat()

    async def fake_repo_query(query, vars=None):
        if query.startswith("SELECT id, created, updated FROM notebook"):
            return [{"id": "notebook:old", "created": old, "updated": old}, {"id": "notebook:new", "created": recent, "updated": recent}]
        if query.startswith("SELECT id, created, updated FROM chat_session"):
            return [{"id": "chat_session:old", "created": old, "updated": old}]
        if query.startswith("SELECT id, created, updated FROM note"):
            return [{"id": "note:old", "created": old, "updated": old}]
        if query.startswith("SELECT id, created, updated FROM source"):
            return [{"id": "source:old", "created": old, "updated": old}]
        if "FROM source WHERE asset.file_path" in query:
            return []
        return []

    monkeypatch.setattr(retention, "repo_query", fake_repo_query)
    monkeypatch.setattr(retention, "Notebook", FakeModel)
    monkeypatch.setattr(retention, "Note", FakeModel)
    monkeypatch.setattr(retention, "Source", FakeModel)
    monkeypatch.setattr(retention, "ChatSession", FakeModel)
    monkeypatch.setattr(retention, "UPLOADS_FOLDER", "/tmp/does-not-exist-retention-test")

    result = await retention.run_retention_cleanup(retention_hours=24, dry_run=True)

    assert result["dry_run"] is True
    assert result["retention_hours"] == 24
    assert result["notebooks"] == 1
    assert result["chat_sessions"] == 1
    assert result["notes"] == 1
    assert result["sources"] == 1
    assert result["uploads_orphan_files"] == 0
    # dry run should not delete
    assert FakeModel.deleted_ids == []


@pytest.mark.asyncio
async def test_run_retention_cleanup_deletes_expired_unlinked_records(monkeypatch):
    now = datetime.now(timezone.utc)
    old = (now - timedelta(hours=48)).isoformat()
    FakeModel.deleted_ids = []

    async def fake_repo_query(query, vars=None):
        if query.startswith("SELECT id, created, updated FROM notebook"):
            return [{"id": "notebook:old", "created": old, "updated": old}]
        if query.startswith("SELECT id, created, updated FROM chat_session"):
            return [{"id": "chat_session:old", "created": old, "updated": old}]
        if query.startswith("SELECT id, created, updated FROM note"):
            return [{"id": "note:old", "created": old, "updated": old}]
        if query.startswith("SELECT id, created, updated FROM source"):
            return [{"id": "source:old", "created": old, "updated": old}]
        if "FROM reference WHERE in = $source_id" in query:
            return [{"count": 0}]
        if "FROM artifact WHERE in = $note_id" in query:
            return [{"count": 0}]
        if "SELECT out FROM refers_to WHERE in = $session_id" in query:
            return []
        if "FROM source WHERE asset.file_path" in query:
            return []
        return []

    monkeypatch.setattr(retention, "repo_query", fake_repo_query)
    monkeypatch.setattr(retention, "Notebook", FakeModel)
    monkeypatch.setattr(retention, "Note", FakeModel)
    monkeypatch.setattr(retention, "Source", FakeModel)
    monkeypatch.setattr(retention, "ChatSession", FakeModel)
    monkeypatch.setattr(retention, "UPLOADS_FOLDER", "/tmp/does-not-exist-retention-test")

    result = await retention.run_retention_cleanup(retention_hours=24, dry_run=False)

    assert result["dry_run"] is False
    assert result["notebooks"] == 1
    assert result["chat_sessions"] == 1
    assert result["notes"] == 1
    assert result["sources"] == 1
    # notebook delete called with cascade arg; others plain deletes
    assert ("FakeModel", "notebook:old", {"delete_exclusive_sources": True}) in FakeModel.deleted_ids
    assert ("FakeModel", "chat_session:old", {}) in FakeModel.deleted_ids
    assert ("FakeModel", "note:old", {}) in FakeModel.deleted_ids
    assert ("FakeModel", "source:old", {}) in FakeModel.deleted_ids


@pytest.mark.asyncio
async def test_run_retention_cleanup_skips_linked_orphans(monkeypatch):
    now = datetime.now(timezone.utc)
    old = (now - timedelta(hours=48)).isoformat()
    FakeModel.deleted_ids = []

    async def fake_repo_query(query, vars=None):
        if query.startswith("SELECT id, created, updated FROM notebook"):
            return []
        if query.startswith("SELECT id, created, updated FROM chat_session"):
            return [{"id": "chat_session:old", "created": old, "updated": old}]
        if query.startswith("SELECT id, created, updated FROM note"):
            return [{"id": "note:old", "created": old, "updated": old}]
        if query.startswith("SELECT id, created, updated FROM source"):
            return [{"id": "source:old", "created": old, "updated": old}]
        if "FROM reference WHERE in = $source_id" in query:
            return [{"count": 2}]
        if "FROM artifact WHERE in = $note_id" in query:
            return [{"count": 1}]
        if "SELECT out FROM refers_to WHERE in = $session_id" in query:
            return [{"out": "notebook:active"}]
        if "FROM source WHERE asset.file_path" in query:
            return []
        return []

    monkeypatch.setattr(retention, "repo_query", fake_repo_query)
    monkeypatch.setattr(retention, "Notebook", FakeModel)
    monkeypatch.setattr(retention, "Note", FakeModel)
    monkeypatch.setattr(retention, "Source", FakeModel)
    monkeypatch.setattr(retention, "ChatSession", FakeModel)
    monkeypatch.setattr(retention, "UPLOADS_FOLDER", "/tmp/does-not-exist-retention-test")

    result = await retention.run_retention_cleanup(retention_hours=24, dry_run=False)

    assert result["chat_sessions"] == 0
    assert result["notes"] == 0
    assert result["sources"] == 0
    assert FakeModel.deleted_ids == []
