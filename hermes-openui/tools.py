"""Agent tools of hermes-openui.

openui_show     write an OpenUI Lang program and check it before it is shown
openui_state    read what the user ticked or submitted in a shown document
openui_settings change the cards' look (whitelisted values only)

Everything lives in <HERMES_HOME>/plugin-data/hermes-openui/. The only process
started is the bundled checker, `node validator/validate.mjs -`, when `node`
is installed; without it programs are saved unchecked.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

from hermes_constants import get_hermes_home

DOC_ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]{0,63}$")
MAX_DOC_BYTES = 200_000
CHECK_TIMEOUT_S = 20
VALIDATOR = Path(__file__).resolve().parent / "validator" / "validate.mjs"
SETTINGS = {
    "density": ("compact", "comfortable"),
    "radius": ("none", "small", "medium", "large"),
    "card": ("border", "shadow", "flat"),
    "accent": ("app", "blue", "green", "purple", "orange"),
}


def data_dir() -> Path:
    return Path(get_hermes_home()) / "plugin-data" / "hermes-openui"


def write_atomic(target: Path, text: str) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=target.parent, prefix=f".{target.name}.", suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            handle.write(text)
        os.replace(tmp, target)
    except BaseException:
        try:
            os.unlink(tmp)
        except OSError:
            pass
        raise


def check_program(program: str) -> list[str] | None:
    """Problems found by the bundled checker, [] when valid, None when it cannot run."""
    node = shutil.which("node")
    if not node or not VALIDATOR.exists():
        return None
    try:
        run = subprocess.run(
            [node, str(VALIDATOR), "-"], input=program, capture_output=True,
            text=True, timeout=CHECK_TIMEOUT_S, check=False,
        )
    except (OSError, subprocess.TimeoutExpired):
        return None
    if run.returncode == 0:
        return []
    problems = [line[4:] for line in run.stdout.splitlines() if line.startswith("  - ")]
    return problems or [(run.stdout + run.stderr).strip()[:2000] or "checker failed"]


def show(doc_id: str, program: str) -> dict:
    if not isinstance(doc_id, str) or not DOC_ID_RE.match(doc_id):
        return {"ok": False, "error": "id: lowercase letters, digits and dashes, max 64 chars"}
    if not isinstance(program, str) or not program.strip():
        return {"ok": False, "error": "program is empty"}
    if len(program.encode("utf-8")) > MAX_DOC_BYTES:
        return {"ok": False, "error": f"program is larger than {MAX_DOC_BYTES} bytes"}
    problems = check_program(program)
    if problems:
        return {
            "ok": False,
            "problems": problems,
            "next": "Fix every problem, then call openui_show again with the same id.",
        }
    write_atomic(data_dir() / "docs" / f"{doc_id}.oui", program)
    result = {
        "ok": True,
        "directive": f'::openui{{id="{doc_id}"}}',
        "next": "Reply with one short sentence, then the directive alone on its own line. "
        "Do not repeat the cards' content as text.",
    }
    if problems is None:
        result["warning"] = "node is not installed: saved without checking; unknown components render as nothing."
    return result


def state(doc_id: str) -> dict:
    if not isinstance(doc_id, str) or not DOC_ID_RE.match(doc_id):
        return {"ok": False, "error": "invalid id"}
    try:
        data = json.loads((data_dir() / "state" / f"{doc_id}.json").read_text(encoding="utf-8"))
    except (FileNotFoundError, ValueError):
        data = {}
    return {"ok": True, "id": doc_id, "state": data if isinstance(data, dict) else {}}


def settings(changes: dict) -> dict:
    path = data_dir() / "settings.json"
    try:
        current = json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, ValueError):
        current = {}
    if not isinstance(current, dict):
        current = {}
    for key, allowed in SETTINGS.items():
        value = changes.get(key)
        if value is None:
            continue
        if value == "default":
            current.pop(key, None)
        elif value in allowed:
            current[key] = value
        else:
            return {"ok": False, "error": f"{key}: one of {', '.join(allowed)} or default"}
    write_atomic(path, json.dumps(current, ensure_ascii=False) + "\n")
    return {"ok": True, "settings": current, "note": "Cards pick it up within 30 s."}


SHOW_SCHEMA = {
    "name": "openui_show",
    "description": (
        "Show an inline UI (cards, tables, charts, checklists, forms, follow-up buttons) in the "
        "Hermes desktop chat. Checks the OpenUI Lang program and saves it; on success, put the "
        "returned directive alone on its own line in your reply. Read the openui-cards skill first."
    ),
    "parameters": {
        "type": "object",
        "properties": {
            "id": {
                "type": "string",
                "description": "New id per answer: lowercase letters, digits, dashes (e.g. mails-2026-12-14-1930).",
            },
            "program": {
                "type": "string",
                "description": "OpenUI Lang program; first line `root = Stack([...])`.",
            },
        },
        "required": ["id", "program"],
    },
}

STATE_SCHEMA = {
    "name": "openui_state",
    "description": "Read what the user ticked (checklist:<id>) or submitted (form:<name>) in a shown OpenUI document.",
    "parameters": {
        "type": "object",
        "properties": {"id": {"type": "string", "description": "The document id."}},
        "required": ["id"],
    },
}

SETTINGS_SCHEMA = {
    "name": "openui_settings",
    "description": "Change how OpenUI cards look when the user asks (denser, no border...). 'default' resets a key.",
    "parameters": {
        "type": "object",
        "properties": {
            key: {"type": "string", "enum": [*allowed, "default"]} for key, allowed in SETTINGS.items()
        },
    },
}


def _json(result: dict) -> str:
    return json.dumps(result, ensure_ascii=False)


def register_tools(ctx) -> None:
    common = {"toolset": "openui", "default_platforms": ("desktop",)}
    ctx.register_tool(
        name="openui_show", schema=SHOW_SCHEMA, emoji="🧩",
        handler=lambda args, **_: _json(show(args.get("id", ""), args.get("program", ""))),
        description=SHOW_SCHEMA["description"], **common,
    )
    ctx.register_tool(
        name="openui_state", schema=STATE_SCHEMA, emoji="🧩",
        handler=lambda args, **_: _json(state(args.get("id", ""))),
        description=STATE_SCHEMA["description"], **common,
    )
    ctx.register_tool(
        name="openui_settings", schema=SETTINGS_SCHEMA, emoji="🧩",
        handler=lambda args, **_: _json(settings(args)),
        description=SETTINGS_SCHEMA["description"], **common,
    )
