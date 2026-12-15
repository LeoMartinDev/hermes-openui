"""hermes-openui backend, mounted at /api/plugins/hermes-openui/.

The agent writes OpenUI Lang programs to
<HERMES_HOME>/plugin-data/hermes-openui/docs/<id>.oui; the desktop plugin
fetches them here to render ::openui{id="<id>"} directives.

Interactive state (checklist ticks, submitted forms) lives in
<HERMES_HOME>/plugin-data/hermes-openui/state/<id>.json.
"""
from __future__ import annotations

import json
import os
import re
import tempfile
from pathlib import Path

from fastapi import APIRouter, HTTPException, Request

from hermes_constants import get_hermes_home

router = APIRouter()

DOC_ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]{0,63}$")
MAX_DOC_BYTES = 200_000
MAX_STATE_BYTES = 64 * 1024


def data_dir() -> Path:
    return Path(get_hermes_home()) / "plugin-data" / "hermes-openui"


def check_doc_id(doc_id: str) -> None:
    if not DOC_ID_RE.match(doc_id):
        raise HTTPException(status_code=400, detail="invalid document id")


@router.get("/health")
def health() -> dict:
    return {"ok": True}


@router.get("/doc/{doc_id}")
def get_doc(doc_id: str) -> dict:
    check_doc_id(doc_id)
    try:
        raw = (data_dir() / "docs" / f"{doc_id}.oui").read_bytes()
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="document not found") from None
    if len(raw) > MAX_DOC_BYTES:
        raise HTTPException(status_code=413, detail="document too large")
    return {"id": doc_id, "source": raw.decode("utf-8", errors="replace")}


@router.get("/state/{doc_id}")
def get_state(doc_id: str) -> dict:
    check_doc_id(doc_id)
    try:
        data = json.loads((data_dir() / "state" / f"{doc_id}.json").read_text(encoding="utf-8"))
    except (FileNotFoundError, ValueError):
        return {}
    return data if isinstance(data, dict) else {}


@router.put("/state/{doc_id}")
async def put_state(doc_id: str, request: Request) -> dict:
    check_doc_id(doc_id)
    raw = await request.body()
    if len(raw) > MAX_STATE_BYTES:
        raise HTTPException(status_code=413, detail="state too large")
    try:
        data = json.loads(raw.decode("utf-8"))
    except ValueError:
        raise HTTPException(status_code=400, detail="invalid state body") from None
    if not isinstance(data, dict):
        raise HTTPException(status_code=400, detail="state must be an object")
    state_dir = data_dir() / "state"
    state_dir.mkdir(parents=True, exist_ok=True)
    target = state_dir / f"{doc_id}.json"
    fd, tmp_path = tempfile.mkstemp(dir=state_dir, prefix=f".{doc_id}.", suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            json.dump(data, handle, ensure_ascii=False)
        os.replace(tmp_path, target)
    except BaseException:
        try:
            os.unlink(tmp_path)
        except OSError:
            pass
        raise
    return data


@router.get("/settings")
def get_settings() -> dict:
    """Raw display settings; the desktop plugin whitelists the values."""
    try:
        data = json.loads((data_dir() / "settings.json").read_text(encoding="utf-8")[:4096])
    except (FileNotFoundError, ValueError):
        return {}
    if not isinstance(data, dict):
        return {}
    return {k: v for k, v in data.items() if isinstance(v, str)}
