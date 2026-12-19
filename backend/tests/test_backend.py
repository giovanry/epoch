import pytest
from fastapi.testclient import TestClient

from backend.app.core.cache import memory_cache
from backend.app.core.database import init_db
from backend.app.main import app
from backend.app.services.curriculum_service import (
    get_curriculum_tree,
    mark_lesson_complete,
    sync_curriculum_to_db,
)
from backend.app.services.execution_service import execute_python_script
from backend.olympus_tracker import track_accuracy


@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    from backend.app.api.routes import seed_initial_leaderboard_data

    init_db()
    sync_curriculum_to_db()
    seed_initial_leaderboard_data()


def test_epoch_health_endpoint():
    client = TestClient(app)
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "connected"
    assert "python_version" in data
    assert "numpy" in data["packages"]


def test_epoch_execute_and_variables():
    client = TestClient(app)
    res = client.post(
        "/api/execute",
        json={
            "session_id": "test-epoch-session",
            "code": "import numpy as np\nX = np.ones((4, 3))\nprint(X.shape)",
            "timeout_sec": 10,
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"
    assert "(4, 3)" in data["stdout"]
    assert any(v["name"] == "X" and v.get("shape") == [4, 3] for v in data["variables"])

    reset_res = client.post("/api/reset-session", json={"session_id": "test-epoch-session"})
    assert reset_res.status_code == 200
    assert reset_res.json()["status"] == "reset"


def test_epoch_grade_code_endpoint():
    client = TestClient(app)
    res = client.post(
        "/api/grade-code",
        json={
            "problem_id": "opt-03-batch-gd",
            "user_code": "def add_vec(a, b):\n    return a + b\n",
            "test_cases": [
                {"id": "tc-1", "input_code": "assert add_vec(2, 3) == 5"},
                {"id": "tc-2", "input_code": "assert add_vec(1, 1) == 3"},
            ],
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["passed"] is False
    assert data["passed_count"] == 1
    assert data["total_count"] == 2


def test_epoch_dataset_inspect_and_simulate_loss():
    client = TestClient(app)
    ds_res = client.get("/api/dataset/linear_housing/inspect")
    assert ds_res.status_code == 200
    ds = ds_res.json()
    assert ds["total_rows"] == 20
    assert len(ds["preview_rows"]) == 5
    assert any(col["name"] == "price_k" and len(col.get("histogram", [])) == 10 for col in ds["columns"])

    loss_res = client.post(
        "/api/simulate-loss",
        json={"learning_rate": 0.05, "batch_size": 32, "epochs": 25},
    )
    assert loss_res.status_code == 200
    loss_data = loss_res.json()
    assert len(loss_data["points"]) == 25
    assert loss_data["diverged"] is False


def test_script_execution_pass_and_fail():
    code = "def add(a, b):\n    return a + b\n"
    res = execute_python_script(code=code, test_code="assert add(2, 3) == 5", timeout_seconds=5)
    assert res.success is True
    assert res.passed_asserts is True


def test_curriculum_and_streak():
    tree = get_curriculum_tree()
    assert len(tree) >= 3
    result = mark_lesson_complete("py_01_syntax")
    assert result["is_completed"] is True
    assert result["daily_streak"] >= 1


def test_experiment_tracking_and_cache():
    entry = track_accuracy(
        model_name="PyTorch_CNN_Baseline",
        accuracy=0.942,
        f1=0.938,
        parameters={"lr": 0.001, "batch_size": 32},
    )
    assert entry.id is not None

    memory_cache.set("epoch_cache_key", {"ok": True}, ttl_seconds=1.0)
    assert memory_cache.get("epoch_cache_key") == {"ok": True}
    memory_cache.invalidate("epoch_cache_key")
    assert memory_cache.get("epoch_cache_key") is None
