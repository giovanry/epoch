import ast
import base64
import contextlib
import io
import json
import math
import subprocess
import sys
import tempfile
import threading
import time
import traceback
from pathlib import Path
from typing import Any, Dict, List, Optional

from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent.parent.parent.parent
BACKEND_DATASETS_DIR = BASE_DIR / "backend" / "datasets"
ROOT_DATASETS_DIR = BASE_DIR / "data" / "datasets"


class ExecuteCellRequest(BaseModel):
    session_id: str = "default"
    code: str
    dataset_id: Optional[str] = None
    timeout_sec: int = 15


class GradeTestCase(BaseModel):
    id: str
    input_code: str


class GradeCodeRequest(BaseModel):
    problem_id: str
    user_code: str
    test_cases: List[GradeTestCase]


class SimulateLossRequest(BaseModel):
    learning_rate: float = 0.05
    batch_size: int = 32
    epochs: int = 60


class ResetSessionRequest(BaseModel):
    session_id: str = "default"


def resolve_dataset_path(dataset_id: str) -> Optional[Path]:
    clean = dataset_id.strip().replace("\\", "/").strip("/")
    if not clean or ".." in clean:
        return None

    candidates = [
        BACKEND_DATASETS_DIR / clean,
        BACKEND_DATASETS_DIR / f"{clean}.csv",
        ROOT_DATASETS_DIR / clean / "data.csv",
        ROOT_DATASETS_DIR / clean,
        ROOT_DATASETS_DIR / f"{clean}.csv",
    ]
    for path in candidates:
        if path.exists() and path.is_file():
            return path
    return None


def _get_package_versions() -> Dict[str, Optional[str]]:
    import importlib.metadata as metadata

    targets = ["numpy", "pandas", "scikit-learn", "scipy"]
    versions: Dict[str, Optional[str]] = {}
    for pkg in targets:
        try:
            versions[pkg] = metadata.version(pkg)
        except Exception:
            versions[pkg] = None
    return versions


def get_kernel_health() -> Dict[str, Any]:
    raw_versions = _get_package_versions()
    packages = {k: v for k, v in raw_versions.items() if v is not None}
    missing = [k for k, v in raw_versions.items() if v is None]
    py_ver = f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}"
    return {
        "status": "connected",
        "python_version": py_ver,
        "packages": packages,
        "missing_packages": missing,
    }


class EpochKernelRunner:
    def __init__(self) -> None:
        self._sessions: Dict[str, Dict[str, Any]] = {}
        self._lock = threading.Lock()

    def _get_namespace(self, session_id: str, dataset_id: Optional[str] = None) -> Dict[str, Any]:
        with self._lock:
            if session_id not in self._sessions:
                ns: Dict[str, Any] = {"__name__": "__main__"}
                try:
                    import numpy as np

                    ns["np"] = np
                    ns["numpy"] = np
                except ImportError:
                    pass
                try:
                    import pandas as pd

                    ns["pd"] = pd
                    ns["pandas"] = pd
                except ImportError:
                    pass
                self._sessions[session_id] = ns

            ns = self._sessions[session_id]

        if dataset_id:
            ds_path = resolve_dataset_path(dataset_id)
            if ds_path is not None:
                try:
                    import pandas as pd

                    ns["df"] = pd.read_csv(ds_path)
                except Exception:
                    pass
        return ns

    def reset_session(self, session_id: str) -> None:
        with self._lock:
            self._sessions.pop(session_id, None)

    @staticmethod
    def _inspect_variables(ns: Dict[str, Any]) -> List[Dict[str, Any]]:
        out: List[Dict[str, Any]] = []
        skip_names = {"np", "numpy", "pd", "pandas", "plt"}
        for name, val in ns.items():
            if name.startswith("_") or name in skip_names:
                continue
            if callable(val) or isinstance(val, type(sys)):
                continue
            type_name = type(val).__name__
            entry: Dict[str, Any] = {"name": name, "type": type_name}
            if hasattr(val, "shape") and hasattr(val, "dtype"):
                try:
                    entry["shape"] = [int(d) for d in val.shape]
                    entry["dtype"] = str(val.dtype)
                except Exception:
                    pass
            elif hasattr(val, "shape"):
                try:
                    entry["shape"] = [int(d) for d in val.shape]
                except Exception:
                    pass
            elif isinstance(val, list):
                entry["shape"] = [len(val)]
            out.append(entry)
        return out[-16:]

    def execute(
        self,
        session_id: str,
        code: str,
        dataset_id: Optional[str] = None,
        timeout_sec: int = 15,
    ) -> Dict[str, Any]:
        start = time.perf_counter()
        ns = self._get_namespace(session_id, dataset_id)
        stdout_buf = io.StringIO()
        stderr_buf = io.StringIO()
        plot_data: Optional[str] = None
        status = "ok"

        deadline = time.perf_counter() + max(1, min(timeout_sec, 30))

        def _timeout_trace(frame: Any, event: str, arg: Any):
            if time.perf_counter() > deadline:
                raise TimeoutError(f"Execution timed out after {timeout_sec} seconds.")
            return _timeout_trace

        try:
            try:
                import matplotlib

                matplotlib.use("Agg")
                import matplotlib.pyplot as plt

                plt.close("all")
            except ImportError:
                plt = None  # type: ignore

            tree = ast.parse(code, mode="exec")
            last_expr = None
            if tree.body and isinstance(tree.body[-1], ast.Expr):
                last_expr = ast.Expression(body=tree.body.pop().value)
                ast.fix_missing_locations(last_expr)

            sys.settrace(_timeout_trace)
            with contextlib.redirect_stdout(stdout_buf), contextlib.redirect_stderr(stderr_buf):
                if tree.body:
                    exec(compile(tree, "<epoch-cell>", "exec"), ns)
                if last_expr is not None:
                    result = eval(compile(last_expr, "<epoch-cell>", "eval"), ns)
                    if result is not None:
                        print(repr(result))

            if plt is not None and plt.get_fignums():
                fig = plt.gcf()
                svg_buf = io.StringIO()
                fig.savefig(svg_buf, format="svg", bbox_inches="tight")
                plot_data = f"data:image/svg+xml;base64,{base64.b64encode(svg_buf.getvalue().encode('utf-8')).decode('ascii')}"
                plt.close("all")

        except TimeoutError as exc:
            status = "error"
            stderr_buf.write(str(exc))
        except Exception:
            status = "error"
            stderr_buf.write(traceback.format_exc())
        finally:
            sys.settrace(None)

        elapsed_ms = int(round((time.perf_counter() - start) * 1000))
        return {
            "status": status,
            "stdout": stdout_buf.getvalue(),
            "stderr": stderr_buf.getvalue(),
            "execution_time_ms": elapsed_ms,
            "variables": self._inspect_variables(ns),
            "plot_data": plot_data,
        }


kernel_runner = EpochKernelRunner()


def grade_python_code(
    problem_id: str,
    user_code: str,
    test_cases: List[GradeTestCase],
    timeout_sec: int = 12,
) -> Dict[str, Any]:
    cases_payload = [{"id": tc.id, "input_code": tc.input_code} for tc in test_cases]
    harness = f"""
import json, sys, traceback
try:
    import numpy as np
except ImportError:
    np = None
try:
    import pandas as pd
except ImportError:
    pd = None

USER_CODE = {json.dumps(user_code)}
CASES = {json.dumps(cases_payload)}

ns = {{"__name__": "__main__"}}
if np is not None:
    ns["np"] = np
if pd is not None:
    ns["pd"] = pd

results = []
try:
    exec(compile(USER_CODE, "<solution>", "exec"), ns)
except Exception as exc:
    msg = f"{{type(exc).__name__}}: {{exc}}"
    for c in CASES:
        results.append({{"id": c["id"], "passed": False, "message": msg}})
    print(json.dumps({{"results": results}}))
    sys.exit(0)

for c in CASES:
    local_ns = dict(ns)
    try:
        exec(compile(c["input_code"], f"<test-{{c['id']}}>", "exec"), local_ns)
        results.append({{"id": c["id"], "passed": True, "message": "Passed"}})
    except AssertionError as exc:
        detail = str(exc) or "Assertion failed"
        results.append({{"id": c["id"], "passed": False, "message": f"AssertionError: {{detail}}"}})
    except Exception as exc:
        results.append({{"id": c["id"], "passed": False, "message": f"{{type(exc).__name__}}: {{exc}}"}})

print(json.dumps({{"results": results}}))
"""

    with tempfile.NamedTemporaryFile("w", suffix=".py", delete=False, encoding="utf-8") as tmp:
        tmp.write(harness)
        tmp_path = Path(tmp.name)

    try:
        proc = subprocess.run(
            [sys.executable, str(tmp_path)],
            capture_output=True,
            text=True,
            timeout=timeout_sec,
            encoding="utf-8",
        )
        if proc.returncode != 0 or not proc.stdout.strip():
            err = proc.stderr.strip() or "Execution failed"
            results = [{"id": tc.id, "passed": False, "message": err} for tc in test_cases]
        else:
            parsed = json.loads(proc.stdout.strip().splitlines()[-1])
            results = parsed.get("results", [])
    except subprocess.TimeoutExpired:
        results = [
            {"id": tc.id, "passed": False, "message": f"Timed out after {timeout_sec}s"}
            for tc in test_cases
        ]
    except Exception as exc:
        results = [{"id": tc.id, "passed": False, "message": str(exc)} for tc in test_cases]
    finally:
        tmp_path.unlink(missing_ok=True)

    passed_count = sum(1 for r in results if r.get("passed"))
    total_count = len(test_cases)
    return {
        "problem_id": problem_id,
        "passed": total_count > 0 and passed_count == total_count,
        "passed_count": passed_count,
        "total_count": total_count,
        "results": results,
    }


def inspect_dataset_file(dataset_id: str) -> Optional[Dict[str, Any]]:
    path = resolve_dataset_path(dataset_id)
    if path is None:
        return None

    import numpy as np
    import pandas as pd

    df = pd.read_csv(path)
    total_rows, total_cols = int(df.shape[0]), int(df.shape[1])
    total_cells = max(1, total_rows * total_cols)
    missing_total = int(df.isna().sum().sum())
    missing_pct = round((missing_total / total_cells) * 100.0, 2)

    preview_rows = [
        {
            str(k): (
                None
                if pd.isna(v)
                else (v.item() if hasattr(v, "item") else v)
            )
            for k, v in row.items()
        }
        for row in df.head(5).to_dict(orient="records")
    ]

    columns: List[Dict[str, Any]] = []
    for col in df.columns:
        series = df[col]
        is_numeric = bool(pd.api.types.is_numeric_dtype(series))
        col_entry: Dict[str, Any] = {
            "name": str(col),
            "dtype": str(series.dtype),
            "is_numeric": is_numeric,
            "missing_count": int(series.isna().sum()),
        }
        if is_numeric:
            valid = series.dropna().to_numpy(dtype=float)
            if len(valid) > 0:
                col_entry["mean"] = round(float(np.mean(valid)), 4)
                col_entry["std"] = round(float(np.std(valid)), 4)
                col_entry["min"] = round(float(np.min(valid)), 4)
                col_entry["max"] = round(float(np.max(valid)), 4)
                counts, edges = np.histogram(valid, bins=10)
                col_entry["histogram"] = [
                    {
                        "bin_label": f"{edges[i]:.1f}-{edges[i + 1]:.1f}",
                        "count": int(counts[i]),
                    }
                    for i in range(len(counts))
                ]
        columns.append(col_entry)

    return {
        "dataset_id": dataset_id,
        "total_rows": total_rows,
        "total_columns": total_cols,
        "missing_percentage": missing_pct,
        "columns": columns,
        "preview_rows": preview_rows,
    }


def simulate_training_loss(learning_rate: float, batch_size: int, epochs: int) -> Dict[str, Any]:
    import numpy as np

    lr = max(0.0001, min(float(learning_rate), 2.0))
    bs = max(8, min(int(batch_size), 128))
    n_epochs = max(5, min(int(epochs), 200))

    rng = np.random.default_rng(42)
    X_tr = rng.normal(size=(128, 3))
    true_w = np.array([1.8, -1.2, 0.7])
    y_tr = X_tr @ true_w + 0.15 * rng.normal(size=128)

    X_va = rng.normal(size=(64, 3))
    y_va = X_va @ true_w + 0.15 * rng.normal(size=64)

    w = np.zeros(3)
    points: List[Dict[str, Any]] = []
    diverged = False

    for epoch in range(1, n_epochs + 1):
        perm = rng.permutation(len(X_tr))
        for start in range(0, len(X_tr), bs):
            idx = perm[start : start + bs]
            xb, yb = X_tr[idx], y_tr[idx]
            grad = (2.0 / len(xb)) * (xb.T @ (xb @ w - yb))
            w = w - lr * grad

        if not np.all(np.isfinite(w)) or np.linalg.norm(w) > 1e4:
            diverged = True
            tr_loss = 25.0
            va_loss = 28.0
        else:
            tr_loss = float(np.mean((X_tr @ w - y_tr) ** 2))
            va_loss = float(np.mean((X_va @ w - y_va) ** 2))
            if not math.isfinite(tr_loss) or tr_loss > 25.0:
                diverged = True
                tr_loss = 25.0
                va_loss = 28.0

        points.append({
            "epoch": epoch,
            "train_loss": round(tr_loss, 4),
            "val_loss": round(va_loss, 4),
        })

    last = points[-1] if points else {"train_loss": 0.0, "val_loss": 0.0}
    return {
        "points": points,
        "final_train_loss": last["train_loss"],
        "final_val_loss": last["val_loss"],
        "diverged": diverged,
    }
