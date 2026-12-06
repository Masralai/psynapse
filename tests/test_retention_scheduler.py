import asyncio

import pytest

from psynapse.services import retention_scheduler


def test_should_enable_retention_defaults_false(monkeypatch):
    monkeypatch.delenv("PSYNAPSE_RETENTION_ENABLED", raising=False)
    assert retention_scheduler.should_enable_retention() is False


@pytest.mark.parametrize("value", ["1", "true", "TRUE", "yes", "on"])
def test_should_enable_retention_truthy(monkeypatch, value):
    monkeypatch.setenv("PSYNAPSE_RETENTION_ENABLED", value)
    assert retention_scheduler.should_enable_retention() is True


@pytest.mark.parametrize("value", ["0", "false", "no", "off", "", "nope"])
def test_should_enable_retention_falsey(monkeypatch, value):
    monkeypatch.setenv("PSYNAPSE_RETENTION_ENABLED", value)
    assert retention_scheduler.should_enable_retention() is False


def test_get_retention_interval_seconds_default(monkeypatch):
    monkeypatch.delenv("PSYNAPSE_RETENTION_INTERVAL_MINUTES", raising=False)
    assert retention_scheduler.get_retention_interval_seconds() == 24 * 60 * 60


def test_get_retention_interval_seconds_min_clamped(monkeypatch):
    monkeypatch.setenv("PSYNAPSE_RETENTION_INTERVAL_MINUTES", "0")
    assert retention_scheduler.get_retention_interval_seconds() == 60


@pytest.mark.asyncio
async def test_run_retention_once_safely_returns_result(monkeypatch):
    async def fake_cleanup(retention_hours=None, dry_run=False):
        return {"dry_run": dry_run, "retention_hours": retention_hours, "notebooks": 1}

    monkeypatch.setattr(retention_scheduler, "run_retention_cleanup", fake_cleanup)
    result = await retention_scheduler.run_retention_once_safely(retention_hours=24)
    assert result["notebooks"] == 1


@pytest.mark.asyncio
async def test_run_retention_once_safely_swallows_errors(monkeypatch):
    async def boom(**kwargs):
        raise RuntimeError("db down")

    monkeypatch.setattr(retention_scheduler, "run_retention_cleanup", boom)
    result = await retention_scheduler.run_retention_once_safely(retention_hours=24)
    assert result["error"] == "db down"


@pytest.mark.asyncio
async def test_retention_loop_runs_then_stops(monkeypatch):
    calls = []

    async def fake_cleanup(retention_hours=None, dry_run=False):
        calls.append((retention_hours, dry_run))
        return {"ok": True}

    monkeypatch.setattr(retention_scheduler, "run_retention_cleanup", fake_cleanup)

    stop = asyncio.Event()

    async def stop_soon():
        await asyncio.sleep(0.05)
        stop.set()

    asyncio.create_task(stop_soon())
    await retention_scheduler.retention_loop(
        stop_event=stop,
        retention_hours=12,
        interval_seconds=0.01,
        run_immediately=True,
    )

    assert len(calls) >= 1
    assert calls[0] == (12, False)
