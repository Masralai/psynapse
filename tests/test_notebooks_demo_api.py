from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi.testclient import TestClient


@pytest.fixture
def client():
    from api.main import app
    return TestClient(app)


@pytest.mark.asyncio
@patch("api.routers.notebooks._ensure_demo_notebook", new_callable=AsyncMock)
async def test_get_demo_notebook_uses_demo_provisioner(mock_demo, client):
    notebook = MagicMock()
    notebook.id = "notebook:demo123"
    mock_demo.return_value = notebook

    with patch("api.routers.notebooks.repo_query", new_callable=AsyncMock) as mock_query:
        mock_query.return_value = [{
            "id": "notebook:demo123",
            "name": "Psynapse Demo Notebook",
            "description": "demo",
            "archived": False,
            "created": "2026-01-01T00:00:00Z",
            "updated": "2026-01-01T00:00:00Z",
            "source_count": 1,
            "note_count": 1,
        }]
        resp = client.get("/api/notebooks/demo")

    assert resp.status_code == 200
    data = resp.json()
    assert data["name"] == "Psynapse Demo Notebook"
    assert data["source_count"] == 1

@pytest.mark.asyncio
@patch("api.routers.notebooks.repo_query", new_callable=AsyncMock)
@patch("api.routers.notebooks.Source.get", new_callable=AsyncMock)
@patch("api.routers.notebooks._ensure_demo_notebook", new_callable=AsyncMock)
async def test_add_source_to_demo_notebook_resolves_demo(mock_demo, mock_source_get, mock_query, client):
    notebook = MagicMock()
    notebook.id = "notebook:demo123"
    mock_demo.return_value = notebook
    mock_source_get.return_value = MagicMock()
    # no existing ref, then relate
    mock_query.side_effect = [[], []]

    resp = client.post("/api/notebooks/demo/sources/source:abc")

    assert resp.status_code == 200
    assert resp.json()["message"] == "Source linked to notebook successfully"
    mock_demo.assert_awaited()
    # ensure relation used resolved notebook id
    relate_call = mock_query.call_args_list[1]
    assert str(relate_call.args[1]["notebook_id"]) == "notebook:demo123"


@pytest.mark.asyncio
@patch("api.routers.notebooks.repo_query", new_callable=AsyncMock)
@patch("api.routers.notebooks._ensure_demo_notebook", new_callable=AsyncMock)
async def test_remove_source_from_demo_notebook_resolves_demo(mock_demo, mock_query, client):
    notebook = MagicMock()
    notebook.id = "notebook:demo123"
    mock_demo.return_value = notebook
    mock_query.return_value = []

    resp = client.delete("/api/notebooks/demo/sources/source:abc")

    assert resp.status_code == 200
    assert resp.json()["message"] == "Source removed from notebook successfully"
    mock_demo.assert_awaited()
    delete_call = mock_query.call_args_list[0]
    assert str(delete_call.args[1]["notebook_id"]) == "notebook:demo123"
