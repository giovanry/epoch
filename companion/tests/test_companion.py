import sys
from pathlib import Path
from fastapi.testclient import TestClient

COMPANION_ROOT = Path(__file__).resolve().parents[1]
if str(COMPANION_ROOT) not in sys.path:
    sys.path.insert(0, str(COMPANION_ROOT))

from epoch_companion.main import PAIRING_TOKEN, app  # noqa: E402


def test_companion_health_and_auth():
    client = TestClient(app)

    res = client.get("/health")
    assert res.status_code == 200
    assert res.headers.get("access-control-allow-private-network") == "true"
    data = res.json()
    assert data["status"] == "ok"
    assert data["paired"] is False

    res_paired = client.get("/health", headers={"X-Epoch-Token": PAIRING_TOKEN})
    assert res_paired.status_code == 200
    assert res_paired.json()["paired"] is True


def test_companion_protected_endpoints_and_traversal():
    client = TestClient(app)

    # Reject missing token on protected routes
    assert client.get("/telemetry").status_code == 401
    assert client.get("/workspace/files").status_code == 401

    tel = client.get("/telemetry", headers={"X-Epoch-Token": PAIRING_TOKEN})
    assert tel.status_code == 200
    assert "cpuPercent" in tel.json()

    # Reject path traversal outside ~/EpochWorkspace
    bad_ws = client.get(
        "/workspace/files?subpath=../../etc",
        headers={"X-Epoch-Token": PAIRING_TOKEN},
    )
    assert bad_ws.status_code == 403

    pkgs = client.post(
        "/packages/check",
        json={"packages": ["fastapi", "nonexistent_pkg_xyz"]},
        headers={"X-Epoch-Token": PAIRING_TOKEN},
    )
    assert pkgs.status_code == 200
    assert pkgs.json()["packages"]["fastapi"] is not None
    assert pkgs.json()["packages"]["nonexistent_pkg_xyz"] is None


def test_companion_ws_kernel_execution():
    client = TestClient(app)
    with client.websocket_connect(f"/ws/kernel/test-session?token={PAIRING_TOKEN}") as ws:
        ws.send_json({"code": "x = 21 * 2\nprint('companion-ok:', x)"})
        msg1 = ws.receive_json()
        assert msg1["type"] == "status" and msg1["state"] == "busy"
        msg2 = ws.receive_json()
        assert msg2["type"] == "result"
        assert msg2["status"] == "ok"
        assert "companion-ok: 42" in msg2["stdout"]
        msg3 = ws.receive_json()
        assert msg3["type"] == "status" and msg3["state"] == "idle"
