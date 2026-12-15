"""hermes-openui: inline OpenUI cards in Hermes Desktop.

Registers the agent tools (tools.py) and the openui-cards skill. The HTTP
backend the desktop half reads lives in dashboard/plugin_api.py, the desktop
half in desktop/plugin.js.
"""
from pathlib import Path

from .tools import register_tools

SKILL = Path(__file__).resolve().parent / "skills" / "openui-cards" / "SKILL.md"


def register(ctx) -> None:
    register_tools(ctx)
    ctx.register_skill(
        "openui-cards",
        SKILL,
        description="Use when a desktop reply lists items or figures: show cards.",
    )
