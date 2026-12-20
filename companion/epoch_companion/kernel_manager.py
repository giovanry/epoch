from __future__ import annotations

import base64
import contextlib
import io
import os
import time
import traceback
from typing import Any

from .datasets import get_input_root, get_working_root

try:
    from jupyter_client import KernelManager as JupyterKM  # type: ignore
except ImportError:
    JupyterKM = None


def _rewrite_epoch_virtual_paths(code: str) -> str:
    """Map /epoch/input and /epoch/working to ~/EpochWorkspace/{input,working} on host OS."""
    in_dir = str(get_input_root()).replace("\\", "/")
    work_dir = str(get_working_root()).replace("\\", "/")
    if os.name == "nt" or not os.path.exists("/epoch/input"):
        code = code.replace("/epoch/input/", f"{in_dir}/").replace("/epoch/input", in_dir)
        code = code.replace("/epoch/working/", f"{work_dir}/").replace("/epoch/working", work_dir)
    return code


class SessionKernel:
    """Manage either a jupyter_client kernel or a stateful in-process Python namespace."""

    def __init__(self, session_id: str) -> None:
        self.session_id = session_id
        self.namespace: dict[str, Any] = {
            "EPOCH_INPUT_DIR": str(get_input_root()),
            "EPOCH_WORKING_DIR": str(get_working_root()),
        }
        self.km: Any = None
        self.kc: Any = None
        self.interrupted = False

        if JupyterKM is not None:
            try:
                km = JupyterKM()
                km.start_kernel()
                kc = km.client()
                kc.start_channels()
                kc.wait_for_ready(timeout=8)
                self.km = km
                self.kc = kc
            except Exception:
                self.km = None
                self.kc = None

    def execute(self, code: str) -> dict[str, Any]:
        t0 = time.perf_counter()
        resolved_code = _rewrite_epoch_virtual_paths(code)
        if self.kc is not None:
            return self._execute_jupyter(resolved_code, t0)
        return self._execute_inprocess(resolved_code, t0)

    def _execute_jupyter(self, code: str, t0: float) -> dict[str, Any]:
        stdout_parts: list[str] = []
        stderr_parts: list[str] = []
        images: list[str] = []
        msg_id = self.kc.execute(code)

        while True:
            try:
                msg = self.kc.get_iopub_msg(timeout=20)
            except Exception:
                stderr_parts.append("Execution timed out waiting for Jupyter IOPub.")
                break

            if msg.get("parent_header", {}).get("msg_id") != msg_id:
                continue

            msg_type = msg.get("msg_type")
            content = msg.get("content", {})
            if msg_type == "stream":
                if content.get("name") == "stderr":
                    stderr_parts.append(content.get("text", ""))
                else:
                    stdout_parts.append(content.get("text", ""))
            elif msg_type in ("display_data", "execute_result"):
                data = content.get("data", {})
                if "image/png" in data:
                    images.append(f"data:image/png;base64,{data['image/png']}")
                elif "text/plain" in data and msg_type == "execute_result":
                    stdout_parts.append(str(data["text/plain"]) + "\n")
            elif msg_type == "error":
                stderr_parts.append("\n".join(content.get("traceback", [])))
            elif msg_type == "status" and content.get("execution_state") == "idle":
                break

        return {
            "status": "error" if stderr_parts else "ok",
            "stdout": "".join(stdout_parts),
            "stderr": "".join(stderr_parts),
            "display_data": images,
            "execution_time_ms": round((time.perf_counter() - t0) * 1000, 1),
        }

    def _execute_inprocess(self, code: str, t0: float) -> dict[str, Any]:
        out_buf = io.StringIO()
        err_buf = io.StringIO()
        images: list[str] = []

        with contextlib.redirect_stdout(out_buf), contextlib.redirect_stderr(err_buf):
            try:
                exec(compile(code, f"<epoch-companion:{self.session_id}>", "exec"), self.namespace)
                # Capture active Matplotlib figures without requiring an interactive display server
                try:
                    import matplotlib.pyplot as plt  # type: ignore

                    if plt.get_fignums():
                        fig_buf = io.BytesIO()
                        plt.savefig(fig_buf, format="png", dpi=130, bbox_inches="tight")
                        images.append("data:image/png;base64," + base64.b64encode(fig_buf.getvalue()).decode("ascii"))
                        plt.close("all")
                except Exception:
                    pass
            except Exception:
                traceback.print_exc(file=err_buf)

        stderr_val = err_buf.getvalue()
        return {
            "status": "error" if stderr_val else "ok",
            "stdout": out_buf.getvalue(),
            "stderr": stderr_val,
            "display_data": images,
            "execution_time_ms": round((time.perf_counter() - t0) * 1000, 1),
        }

    def interrupt(self) -> None:
        self.interrupted = True
        if self.km is not None:
            try:
                self.km.interrupt_kernel()
            except Exception:
                pass

    def shutdown(self) -> None:
        if self.kc is not None:
            try:
                self.kc.stop_channels()
            except Exception:
                pass
        if self.km is not None:
            try:
                self.km.shutdown_kernel(now=True)
            except Exception:
                pass
        self.namespace.clear()


class CompanionKernelRegistry:
    """Thread-safe map from browser session_id to live local kernel instance."""

    def __init__(self) -> None:
        self._sessions: dict[str, SessionKernel] = {}

    def get_or_create(self, session_id: str) -> SessionKernel:
        if session_id not in self._sessions:
            self._sessions[session_id] = SessionKernel(session_id)
        return self._sessions[session_id]

    def interrupt(self, session_id: str) -> bool:
        sess = self._sessions.get(session_id)
        if not sess:
            return False
        sess.interrupt()
        return True

    def restart(self, session_id: str) -> None:
        existing = self._sessions.pop(session_id, None)
        if existing is not None:
            existing.shutdown()
        self._sessions[session_id] = SessionKernel(session_id)
