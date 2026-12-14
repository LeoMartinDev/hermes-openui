"""hermes-openui backend, mounted at /api/plugins/hermes-openui/.

The agent writes OpenUI Lang programs to
<HERMES_HOME>/plugin-data/hermes-openui/docs/<id>.oui; the desktop plugin
fetches them here to render ::openui{id="<id>"} directives.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

from fastapi import APIRouter, HTTPException

from hermes_constants import get_hermes_home

router = APIRouter()

DOC_ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]{0,63}$")
MAX_DOC_BYTES = 200_000


def data_dir() -> Path:
    return Path(get_hermes_home()) / "plugin-data" / "hermes-openui"


@router.get("/health")
def health() -> dict:
    return {"ok": True}


@router.get("/doc/{doc_id}")
def get_doc(doc_id: str) -> dict:
    if not DOC_ID_RE.match(doc_id):
        raise HTTPException(status_code=400, detail="invalid document id")
    try:
        raw = (data_dir() / "docs" / f"{doc_id}.oui").read_bytes()
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="document not found") from None
    if len(raw) > MAX_DOC_BYTES:
        raise HTTPException(status_code=413, detail="document too large")
    return {"id": doc_id, "source": raw.decode("utf-8", errors="replace")}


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
