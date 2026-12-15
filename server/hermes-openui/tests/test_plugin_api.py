import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "dashboard"))

from fastapi import FastAPI  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

import plugin_api  # noqa: E402


class BackendTest(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        (self.tmp / "docs").mkdir()
        self._patch = mock.patch.object(plugin_api, "data_dir", return_value=self.tmp)
        self._patch.start()
        app = FastAPI()
        app.include_router(plugin_api.router)
        self.client = TestClient(app)

    def tearDown(self):
        self._patch.stop()

    def test_health(self):
        self.assertEqual(self.client.get("/health").json()["ok"], True)

    def test_returns_document_source(self):
        (self.tmp / "docs" / "demo-1.oui").write_text("root = Stack([])\n", encoding="utf-8")
        r = self.client.get("/doc/demo-1")
        self.assertEqual(r.json(), {"id": "demo-1", "source": "root = Stack([])\n"})

    def test_missing_document_is_404(self):
        self.assertEqual(self.client.get("/doc/nope").status_code, 404)

    def test_invalid_id_is_400(self):
        for bad in ["Bad_ID", "-start", "a" * 65, "x.oui"]:
            self.assertEqual(self.client.get(f"/doc/{bad}").status_code, 400, bad)

    def test_too_large_is_413(self):
        (self.tmp / "docs" / "big.oui").write_bytes(b"x" * (plugin_api.MAX_DOC_BYTES + 1))
        self.assertEqual(self.client.get("/doc/big").status_code, 413)

    def test_settings_default_empty(self):
        self.assertEqual(self.client.get("/settings").json(), {})

    def test_settings_keeps_string_values_only(self):
        (self.tmp / "settings.json").write_text('{"density": "compact", "radius": 3, "card": "flat"}', encoding="utf-8")
        self.assertEqual(self.client.get("/settings").json(), {"density": "compact", "card": "flat"})

    def test_settings_invalid_json_is_empty(self):
        (self.tmp / "settings.json").write_text("{nope", encoding="utf-8")
        self.assertEqual(self.client.get("/settings").json(), {})

    def test_state_round_trip(self):
        payload = {
            "checklist:list": {"Passerelle Zigbee": True, "Capteur": False},
            "form:trip": {"submitted": True, "values": {"destination": "Lisbonne", "budget": 1500}},
        }
        r = self.client.put("/state/demo-1", json=payload)
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json(), payload)
        self.assertEqual(self.client.get("/state/demo-1").json(), payload)
        state_dir = self.tmp / "state"
        self.assertEqual([p.name for p in state_dir.iterdir()], ["demo-1.json"])

    def test_state_put_replaces_existing(self):
        self.client.put("/state/demo-1", json={"a": 1, "b": 2})
        self.client.put("/state/demo-1", json={"c": 3})
        self.assertEqual(self.client.get("/state/demo-1").json(), {"c": 3})

    def test_missing_state_is_empty(self):
        self.assertEqual(self.client.get("/state/nope").json(), {})

    def test_invalid_state_file_is_empty(self):
        state_dir = self.tmp / "state"
        state_dir.mkdir()
        (state_dir / "broken.json").write_text("{nope", encoding="utf-8")
        (state_dir / "list.json").write_text("[]", encoding="utf-8")
        self.assertEqual(self.client.get("/state/broken").json(), {})
        self.assertEqual(self.client.get("/state/list").json(), {})

    def test_state_non_object_is_400(self):
        for body in ([], "text", 42, None):
            r = self.client.put(
                "/state/demo-1",
                content=json.dumps(body).encode(),
                headers={"content-type": "application/json"},
            )
            self.assertEqual(r.status_code, 400, body)
        r = self.client.put(
            "/state/demo-1",
            content=b"{nope",
            headers={"content-type": "application/json"},
        )
        self.assertEqual(r.status_code, 400)

    def test_state_too_large_is_413(self):
        body = b'{"x":"' + b"a" * plugin_api.MAX_STATE_BYTES + b'"}'
        r = self.client.put("/state/demo-1", content=body, headers={"content-type": "application/json"})
        self.assertEqual(r.status_code, 413)
        self.assertEqual(self.client.get("/state/demo-1").json(), {})

    def test_state_invalid_id_is_400(self):
        for bad in ["Bad_ID", "-start", "a" * 65, "x.json"]:
            self.assertEqual(self.client.get(f"/state/{bad}").status_code, 400, bad)
            self.assertEqual(self.client.put(f"/state/{bad}", json={}).status_code, 400, bad)


if __name__ == "__main__":
    unittest.main()
