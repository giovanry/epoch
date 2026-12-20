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


def test_companion_datasets_preview_and_terminal():
    client = TestClient(app)

    tel = client.get("/telemetry", headers={"X-Epoch-Token": PAIRING_TOKEN}).json()
    assert "diskUsedGb" in tel and "diskTotalGb" in tel

    mount_res = client.post(
        "/datasets/mount",
        json={
            "slug": "pytest-iris",
            "filename": "iris.csv",
            "contentText": "sepal_len,sepal_wid,species\n5.1,3.5,setosa\n6.2,2.9,versicolor\n",
        },
        headers={"X-Epoch-Token": PAIRING_TOKEN},
    )
    assert mount_res.status_code == 200
    mount_data = mount_res.json()
    assert mount_data["mountPath"] == "/epoch/input/pytest-iris"
    assert len(mount_data["files"]) >= 1

    tree_res = client.get("/datasets/tree", headers={"X-Epoch-Token": PAIRING_TOKEN})
    assert tree_res.status_code == 200
    slugs = [d["slug"] for d in tree_res.json()["inputs"]]
    assert "pytest-iris" in slugs

    prev_res = client.get(
        "/datasets/preview?path=/epoch/input/pytest-iris/iris.csv&rows=5",
        headers={"X-Epoch-Token": PAIRING_TOKEN},
    )
    assert prev_res.status_code == 200
    prev = prev_res.json()
    assert prev["totalRows"] == 2
    assert prev["totalCols"] == 3
    assert len(prev["columns"]) == 3

    # Path traversal blocked on preview
    bad_prev = client.get(
        "/datasets/preview?path=/epoch/input/../../etc/passwd",
        headers={"X-Epoch-Token": PAIRING_TOKEN},
    )
    assert bad_prev.status_code == 403

    with client.websocket_connect(f"/ws/terminal?token={PAIRING_TOKEN}") as ws:
        ready = ws.receive_json()
        assert ready["type"] == "ready"
        ws.send_json({"command": "python -c \"print('term-ok')\""})
        out = ws.receive_json()
        assert out["type"] == "output"
        assert "term-ok" in out["stdout"]
