from typing import List, Optional

from fastapi import APIRouter, HTTPException, Query
from loguru import logger
from surrealdb import RecordID

from api.models import (
    NotebookCreate,
    NotebookDeletePreview,
    NotebookDeleteResponse,
    NotebookResponse,
    NotebookUpdate,
    RecentlyViewedResponse,
)
from psynapse.database.repository import ensure_record_id, repo_query
from psynapse.domain.notebook import Note, Notebook, Source
from psynapse.exceptions import (
    InvalidInputError,
    NotFoundError,
    OpenNotebookError,
)

router = APIRouter()

DEMO_NOTEBOOK_NAME = "Psynapse Demo Notebook"
DEMO_SOURCE_TITLE = "Psynapse demo source"
DEMO_SOURCE_TEXT = """Psynapse is a self-hosted research assistant.
This demo notebook shows how notebooks, sources, and notes work in the web UI.

Key facts for the demo:
- Notebooks group sources and notes into one workspace.
- Sources can come from links, uploads, or pasted text.
- Notes capture your own takeaways alongside source material.
- The hosted web UI talks to a separate backend API for real data.
"""
DEMO_NOTE_TITLE = "How to use this demo"


async def _ensure_demo_notebook() -> Notebook:
    """Create or return a deterministic demo notebook backed by real records."""
    existing = await repo_query(
        "SELECT * FROM notebook WHERE name = $name ORDER BY updated DESC LIMIT 1",
        {"name": DEMO_NOTEBOOK_NAME},
    )
    if existing:
        notebook = Notebook(**existing[0])
    else:
        notebook = Notebook(
            name=DEMO_NOTEBOOK_NAME,
            description="A working demo notebook backed by the hosted backend.",
            archived=False,
        )
        await notebook.save()

    sources = await notebook.get_sources()
    demo_source = next((s for s in sources if s.title == DEMO_SOURCE_TITLE), None)
    if not demo_source:
        demo_source = Source(
            title=DEMO_SOURCE_TITLE,
            topics=["demo", "psynapse"],
            full_text=DEMO_SOURCE_TEXT,
        )
        await demo_source.save()
        if notebook.id:
            await demo_source.add_to_notebook(notebook.id)

    notes = await notebook.get_notes()
    if not any(n.title == DEMO_NOTE_TITLE for n in notes):
        note = Note(
            title=DEMO_NOTE_TITLE,
            content="Open the source, read the excerpt, and try the notebook workspace actions. This demo is backed by real backend data.",
            note_type="human",
        )
        await note.save()
        if notebook.id:
            await note.add_to_notebook(notebook.id)

    return notebook


async def _resolve_notebook(notebook_id: str) -> Notebook:
    if notebook_id == "demo":
        return await _ensure_demo_notebook()
    return await Notebook.get(notebook_id)


def _last_viewed_sort_key(item: RecentlyViewedResponse) -> str:
    return item.last_viewed_at


async def _stamp_notebook_view(notebook_id: str) -> None:
    # Best-effort write-on-read: recording the view timestamp must never turn a
    # successful read into a 500. Log and move on if the stamp update fails.
    try:
        await repo_query(
            "UPDATE $notebook_id SET last_viewed_at = time::now();",
            {"notebook_id": ensure_record_id(notebook_id)},
        )
    except Exception as e:
        logger.warning(
            f"Failed to stamp last_viewed_at for notebook {notebook_id}: {e}"
        )


def _recently_viewed_notebook(row: dict) -> RecentlyViewedResponse:
    return RecentlyViewedResponse(
        type="notebook",
        id=str(row.get("id", "")),
        title=row.get("title") or row.get("name") or "Untitled notebook",
        last_viewed_at=str(row.get("last_viewed_at", "")),
    )


def _recently_viewed_source(row: dict) -> RecentlyViewedResponse:
    return RecentlyViewedResponse(
        type="source",
        id=str(row.get("id", "")),
        title=row.get("title") or "Untitled source",
        last_viewed_at=str(row.get("last_viewed_at", "")),
    )


@router.get("/notebooks", response_model=List[NotebookResponse])
async def get_notebooks(
    archived: Optional[bool] = Query(None, description="Filter by archived status"),
    order_by: str = Query("updated desc", description="Order by field and direction"),
):
    """Get all notebooks with optional filtering and ordering."""
    try:
        # Normalize through the central validator (SurrealQL injection guard),
        # then apply this endpoint's stricter allowlist: a single clause on one
        # of the sortable notebook fields.
        allowed_fields = {"name", "created", "updated"}
        allowed_message = (
            f"Allowed fields: {', '.join(sorted(allowed_fields))}. "
            "Allowed directions: asc, desc"
        )
        invalid = InvalidInputError(
            f"Invalid order_by: '{order_by}'. {allowed_message}"
        )
        try:
            validated_order_by = Notebook._validate_order_by(order_by)
        except InvalidInputError:
            raise invalid from None
        if (
            "," in validated_order_by
            or validated_order_by.split()[0] not in allowed_fields
        ):
            raise invalid

        # Build the query with counts
        query = f"""
            SELECT *,
            count(<-reference.in) as source_count,
            count(<-artifact.in) as note_count
            FROM notebook
            ORDER BY {validated_order_by}
        """

        result = await repo_query(query)

        # Filter by archived status if specified
        if archived is not None:
            result = [nb for nb in result if nb.get("archived") == archived]

        return [
            NotebookResponse(
                id=str(nb.get("id", "")),
                name=nb.get("name", ""),
                description=nb.get("description", ""),
                archived=nb.get("archived", False),
                created=str(nb.get("created", "")),
                updated=str(nb.get("updated", "")),
                source_count=nb.get("source_count", 0),
                note_count=nb.get("note_count", 0),
            )
            for nb in result
        ]
    except HTTPException:
        raise
    except OpenNotebookError:
        raise
    except Exception as e:
        logger.error(f"Error fetching notebooks: {str(e)}")
        raise HTTPException(
            status_code=500, detail=f"Error fetching notebooks: {str(e)}"
        )


@router.post("/notebooks", response_model=NotebookResponse)
async def create_notebook(notebook: NotebookCreate):
    """Create a new notebook."""
    try:
        new_notebook = Notebook(
            name=notebook.name,
            description=notebook.description,
        )
        await new_notebook.save()

        return NotebookResponse(
            id=new_notebook.id or "",
            name=new_notebook.name,
            description=new_notebook.description,
            archived=new_notebook.archived or False,
            created=str(new_notebook.created),
            updated=str(new_notebook.updated),
            source_count=0,  # New notebook has no sources
            note_count=0,  # New notebook has no notes
        )
    except InvalidInputError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except HTTPException:
        raise
    except OpenNotebookError:
        raise
    except Exception as e:
        logger.error(f"Error creating notebook: {str(e)}")
        raise HTTPException(
            status_code=500, detail=f"Error creating notebook: {str(e)}"
        )


@router.get("/recently-viewed", response_model=List[RecentlyViewedResponse])
async def get_recently_viewed(
    limit: int = Query(12, ge=1, le=50, description="Number of items to return"),
):
    """Get recently viewed notebooks and sources, newest first."""
    try:
        notebooks = await repo_query(
            """
            SELECT id, name AS title, last_viewed_at
            FROM notebook
            WHERE last_viewed_at != NONE AND last_viewed_at != NULL
            ORDER BY last_viewed_at DESC
            LIMIT $limit
            """,
            {"limit": limit},
        )
        sources = await repo_query(
            """
            SELECT id, title, last_viewed_at
            FROM source
            WHERE last_viewed_at != NONE AND last_viewed_at != NULL
            ORDER BY last_viewed_at DESC
            LIMIT $limit
            """,
            {"limit": limit},
        )

        items = [
            *[_recently_viewed_notebook(nb) for nb in notebooks],
            *[_recently_viewed_source(src) for src in sources],
        ]
        items.sort(key=_last_viewed_sort_key, reverse=True)
        return items[:limit]
    except HTTPException:
        raise
    except OpenNotebookError:
        raise
    except Exception as e:
        # Log full context server-side; return a generic message so internal
        # details are not leaked to clients.
        logger.exception(f"Error fetching recently viewed items: {e}")
        raise HTTPException(
            status_code=500, detail="Error fetching recently viewed items"
        )


@router.get(
    "/notebooks/{notebook_id}/delete-preview", response_model=NotebookDeletePreview
)
async def get_notebook_delete_preview(notebook_id: str):
    """Get a preview of what will be deleted when this notebook is deleted."""
    try:
        notebook = await _resolve_notebook(notebook_id)

        preview = await notebook.get_delete_preview()

        return NotebookDeletePreview(
            notebook_id=str(notebook.id),
            notebook_name=notebook.name,
            note_count=preview["note_count"],
            exclusive_source_count=preview["exclusive_source_count"],
            shared_source_count=preview["shared_source_count"],
        )
    except HTTPException:
        raise
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Notebook not found")
    except OpenNotebookError:
        raise
    except Exception as e:
        logger.error(f"Error getting delete preview for notebook {notebook_id}: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Error fetching notebook deletion preview: {str(e)}",
        )


def _notebook_record_id(notebook_id: str) -> RecordID:
    """Parse a notebook id, raising InvalidInputError (mapped to 400) if malformed.

    `ensure_record_id` lets SurrealDB's parse error escape, and the catch-all
    below would report it as a 500 leaking a driver message. A malformed id is a
    client error, so raise the typed error the sibling single-record endpoints
    already produce through `ObjectModel.get`; the `except OpenNotebookError`
    arm re-raises it and the global handler answers 400.
    """
    try:
        return ensure_record_id(notebook_id)
    except Exception as e:
        # Parsing is pure, so any failure here means "not a record id". A
        # parseable id is left alone: unknown records still 404.
        #
        # The message is deliberately constant. Echoing the id back would only
        # repeat what the caller just sent, and it makes the response grow with
        # the request: a 400-character path segment produced a 461-character
        # detail. Other routers here cap reflected text at 200 characters
        # (api/routers/credentials.py, api/routers/models.py); naming the
        # expected format says the same thing in a fixed length.
        raise InvalidInputError(
            "Invalid notebook id (expected the format 'notebook:<id>')"
        ) from e


@router.get("/notebooks/{notebook_id}", response_model=NotebookResponse)
async def get_notebook(notebook_id: str):
    """Get a specific notebook by ID."""
    try:
        if notebook_id == "demo":
            notebook = await _ensure_demo_notebook()
            notebook_id = str(notebook.id)
        # Query with counts for single notebook
        query = """
            SELECT *,
            count(<-reference.in) as source_count,
            count(<-artifact.in) as note_count
            FROM $notebook_id
        """
        result = await repo_query(
            query, {"notebook_id": _notebook_record_id(notebook_id)}
        )

        if not result:
            raise HTTPException(status_code=404, detail="Notebook not found")

        await _stamp_notebook_view(notebook_id)

        nb = result[0]
        return NotebookResponse(
            id=str(nb.get("id", "")),
            name=nb.get("name", ""),
            description=nb.get("description", ""),
            archived=nb.get("archived", False),
            created=str(nb.get("created", "")),
            updated=str(nb.get("updated", "")),
            source_count=nb.get("source_count", 0),
            note_count=nb.get("note_count", 0),
        )
    except HTTPException:
        raise
    except OpenNotebookError:
        raise
    except Exception as e:
        logger.error(f"Error fetching notebook {notebook_id}: {str(e)}")
        raise HTTPException(
            status_code=500, detail=f"Error fetching notebook: {str(e)}"
        )


@router.put("/notebooks/{notebook_id}", response_model=NotebookResponse)
async def update_notebook(notebook_id: str, notebook_update: NotebookUpdate):
    """Update a notebook."""
    try:
        notebook = await _resolve_notebook(notebook_id)

        # Update only provided fields
        if notebook_update.name is not None:
            notebook.name = notebook_update.name
        # An explicit "" (or null) clears the description; only an absent
        # field leaves it untouched.
        if "description" in notebook_update.model_fields_set:
            notebook.description = notebook_update.description or ""
        if notebook_update.archived is not None:
            notebook.archived = notebook_update.archived

        await notebook.save()

        # Query with counts after update
        query = """
            SELECT *,
            count(<-reference.in) as source_count,
            count(<-artifact.in) as note_count
            FROM $notebook_id
        """
        result = await repo_query(query, {"notebook_id": ensure_record_id(notebook_id)})

        if result:
            nb = result[0]
            return NotebookResponse(
                id=str(nb.get("id", "")),
                name=nb.get("name", ""),
                description=nb.get("description", ""),
                archived=nb.get("archived", False),
                created=str(nb.get("created", "")),
                updated=str(nb.get("updated", "")),
                source_count=nb.get("source_count", 0),
                note_count=nb.get("note_count", 0),
            )

        # Fallback if query fails
        return NotebookResponse(
            id=notebook.id or "",
            name=notebook.name,
            description=notebook.description,
            archived=notebook.archived or False,
            created=str(notebook.created),
            updated=str(notebook.updated),
            source_count=0,
            note_count=0,
        )
    except HTTPException:
        raise
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Notebook not found")
    except InvalidInputError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except OpenNotebookError:
        raise
    except Exception as e:
        logger.error(f"Error updating notebook {notebook_id}: {str(e)}")
        raise HTTPException(
            status_code=500, detail=f"Error updating notebook: {str(e)}"
        )


@router.post("/notebooks/{notebook_id}/sources/{source_id}")
async def add_source_to_notebook(notebook_id: str, source_id: str):
    """Add an existing source to a notebook (create the reference)."""
    try:
        # Verify the notebook and source exist (raises NotFoundError -> 404)
        requested_notebook_id = notebook_id
        notebook = await _resolve_notebook(notebook_id)
        await Source.get(source_id)
        if requested_notebook_id == "demo":
            notebook_id = str(notebook.id)

        # Check if reference already exists (idempotency)
        existing_ref = await repo_query(
            "SELECT * FROM reference WHERE out = $notebook_id AND in = $source_id",
            {
                "notebook_id": ensure_record_id(notebook_id),
                "source_id": ensure_record_id(source_id),
            },
        )

        # If reference doesn't exist, create it
        if not existing_ref:
            await repo_query(
                "RELATE $source_id->reference->$notebook_id",
                {
                    "notebook_id": ensure_record_id(notebook_id),
                    "source_id": ensure_record_id(source_id),
                },
            )

        return {"message": "Source linked to notebook successfully"}
    except HTTPException:
        raise
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Notebook or source not found")
    except OpenNotebookError:
        raise
    except Exception as e:
        logger.error(
            f"Error linking source {source_id} to notebook {notebook_id}: {str(e)}"
        )
        raise HTTPException(
            status_code=500, detail=f"Error linking source to notebook: {str(e)}"
        )


@router.delete("/notebooks/{notebook_id}/sources/{source_id}")
async def remove_source_from_notebook(notebook_id: str, source_id: str):
    """Remove a source from a notebook (delete the reference)."""
    try:
        # Verify the notebook exists (raises NotFoundError -> 404)
        requested_notebook_id = notebook_id
        notebook = await _resolve_notebook(notebook_id)
        if requested_notebook_id == "demo":
            notebook_id = str(notebook.id)

        # Delete the reference record linking source to notebook
        await repo_query(
            "DELETE FROM reference WHERE out = $notebook_id AND in = $source_id",
            {
                "notebook_id": ensure_record_id(notebook_id),
                "source_id": ensure_record_id(source_id),
            },
        )

        return {"message": "Source removed from notebook successfully"}
    except HTTPException:
        raise
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Notebook not found")
    except OpenNotebookError:
        raise
    except Exception as e:
        logger.error(
            f"Error removing source {source_id} from notebook {notebook_id}: {str(e)}"
        )
        raise HTTPException(
            status_code=500, detail=f"Error removing source from notebook: {str(e)}"
        )



@router.get("/notebooks/{notebook_id}/sources", response_model=List[dict])
async def get_notebook_sources(notebook_id: str):
    """List sources for a notebook (web-friendly shape)."""
    try:
        notebook = await _resolve_notebook(notebook_id)
        sources = await notebook.get_sources()
        result = []
        for s in sources:
            status = "indexed"
            try:
                status = (await s.get_status()) or ("indexed" if s.full_text else "queued")
            except Exception:
                status = "indexed" if s.full_text else "queued"
            origin = None
            source_type = "note"
            if s.asset and s.asset.url:
                origin = s.asset.url
                source_type = "youtube" if ("youtube.com" in s.asset.url or "youtu.be" in s.asset.url) else "web"
            elif s.asset and s.asset.file_path:
                origin = s.asset.file_path.split("/")[-1]
                lower = (origin or "").lower()
                source_type = "audio" if lower.endswith((".mp3", ".m4a", ".wav", ".ogg")) else "pdf"
            result.append({
                "id": str(s.id),
                "notebookId": str(notebook.id),
                "type": source_type,
                "title": s.title or "Untitled source",
                "origin": origin,
                "status": "indexed" if status in (None, "completed", "unknown") and s.full_text else (status or "queued"),
                "meta": {},
                "inContext": True,
                "addedAt": str(s.created) if s.created else "",
            })
        return result
    except HTTPException:
        raise
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Notebook not found")
    except OpenNotebookError:
        raise
    except Exception as e:
        logger.error(f"Error fetching notebook sources: {e}")
        raise HTTPException(status_code=500, detail="Error fetching notebook sources")


@router.get("/notebooks/{notebook_id}/notes", response_model=List[dict])
async def get_notebook_notes(notebook_id: str):
    """List notes for a notebook (web-friendly shape)."""
    try:
        notebook = await _resolve_notebook(notebook_id)
        notes = await notebook.get_notes()
        return [
            {
                "id": str(n.id),
                "notebookId": str(notebook.id),
                "title": n.title or "Untitled note",
                "done": False,
                "updatedAt": str(n.updated) if n.updated else "",
            }
            for n in notes
        ]
    except HTTPException:
        raise
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Notebook not found")
    except OpenNotebookError:
        raise
    except Exception as e:
        logger.error(f"Error fetching notebook notes: {e}")
        raise HTTPException(status_code=500, detail="Error fetching notebook notes")


@router.get("/notebooks/{notebook_id}/outputs", response_model=List[dict])
async def get_notebook_outputs(notebook_id: str):
    """Outputs are not a first-class backend resource yet; return empty list."""
    try:
        await _resolve_notebook(notebook_id)
        return []
    except HTTPException:
        raise
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Notebook not found")
    except OpenNotebookError:
        raise
    except Exception as e:
        logger.error(f"Error fetching notebook outputs: {e}")
        raise HTTPException(status_code=500, detail="Error fetching notebook outputs")
@router.delete("/notebooks/{notebook_id}", response_model=NotebookDeleteResponse)
async def delete_notebook(
    notebook_id: str,
    delete_exclusive_sources: bool = Query(
        False,
        description="Whether to delete sources that belong only to this notebook",
    ),
):
    """
    Delete a notebook with cascade deletion.

    Always deletes all notes associated with the notebook.
    If delete_exclusive_sources is True, also deletes sources that belong only
    to this notebook (not linked to any other notebooks).
    """
    try:
        notebook = await _resolve_notebook(notebook_id)

        result = await notebook.delete(
            delete_exclusive_sources=delete_exclusive_sources
        )

        return NotebookDeleteResponse(
            message="Notebook deleted successfully",
            deleted_notes=result["deleted_notes"],
            deleted_sources=result["deleted_sources"],
            unlinked_sources=result["unlinked_sources"],
            deleted_chat_sessions=result["deleted_chat_sessions"],
        )
    except HTTPException:
        raise
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Notebook not found")
    except OpenNotebookError:
        raise
    except Exception as e:
        logger.error(f"Error deleting notebook {notebook_id}: {str(e)}")
        raise HTTPException(
            status_code=500, detail=f"Error deleting notebook: {str(e)}"
        )
