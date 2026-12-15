import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import tools  # noqa: E402

VALID = 'root = Stack([Heading("Courses")])\n'
NODE = shutil.which("node") is not None


class ToolsTest(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self._patch = mock.patch.object(tools, "data_dir", return_value=self.tmp)
        self._patch.start()

    def tearDown(self):
        self._patch.stop()

    @unittest.skipUnless(NODE, "node not installed")
    def test_show_saves_a_valid_program_and_returns_the_directive(self):
        result = tools.show("courses-1", VALID)
        self.assertTrue(result["ok"], result)
        self.assertEqual(result["directive"], '::openui{id="courses-1"}')
        self.assertNotIn("warning", result)
        self.assertEqual((self.tmp / "docs" / "courses-1.oui").read_text(encoding="utf-8"), VALID)

    @unittest.skipUnless(NODE, "node not installed")
    def test_show_refuses_an_invalid_program_without_saving(self):
        result = tools.show("bad-1", 'root = Stack([Nope("x")])\n')
        self.assertFalse(result["ok"])
        self.assertIn("Nope", result["problems"][0])
        self.assertFalse((self.tmp / "docs" / "bad-1.oui").exists())

    def test_show_without_node_saves_unchecked_with_a_warning(self):
        with mock.patch.object(tools.shutil, "which", return_value=None):
            result = tools.show("plain-1", VALID)
        self.assertTrue(result["ok"])
        self.assertIn("node", result["warning"])
        self.assertTrue((self.tmp / "docs" / "plain-1.oui").exists())

    def test_show_rejects_bad_ids_and_sizes(self):
        self.assertFalse(tools.show("../etc", VALID)["ok"])
        self.assertFalse(tools.show("Caps", VALID)["ok"])
        self.assertFalse(tools.show("ok-id", "")["ok"])
        self.assertFalse(tools.show("ok-id", "x" * (tools.MAX_DOC_BYTES + 1))["ok"])

    def test_state_reads_ticks_and_defaults_to_empty(self):
        self.assertEqual(tools.state("none")["state"], {})
        (self.tmp / "state").mkdir()
        (self.tmp / "state" / "list-1.json").write_text('{"checklist:courses": {"Pain": true}}', encoding="utf-8")
        self.assertEqual(tools.state("list-1")["state"], {"checklist:courses": {"Pain": True}})
        self.assertFalse(tools.state("../x")["ok"])

    def test_settings_merge_reset_and_whitelist(self):
        self.assertEqual(tools.settings({"density": "compact"})["settings"], {"density": "compact"})
        self.assertEqual(tools.settings({"accent": "green"})["settings"], {"density": "compact", "accent": "green"})
        self.assertEqual(tools.settings({"density": "default"})["settings"], {"accent": "green"})
        self.assertFalse(tools.settings({"accent": "red; x"})["ok"])
        saved = json.loads((self.tmp / "settings.json").read_text(encoding="utf-8"))
        self.assertEqual(saved, {"accent": "green"})

    def test_register_declares_three_desktop_tools(self):
        ctx = mock.Mock()
        tools.register_tools(ctx)
        names = [call.kwargs["name"] for call in ctx.register_tool.call_args_list]
        self.assertEqual(names, ["openui_show", "openui_state", "openui_settings"])
        for call in ctx.register_tool.call_args_list:
            self.assertEqual(call.kwargs["default_platforms"], ("desktop",))
            out = json.loads(call.kwargs["handler"]({"id": "../x"}))
            self.assertIn("ok", out)


if __name__ == "__main__":
    unittest.main()
