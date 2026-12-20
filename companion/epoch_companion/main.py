from __future__ import annotations

import argparse
import asyncio
import importlib.metadata
import json
import os
import secrets
import sys
from pathlib import Path
from typing import Any

from fastapi import FastAPI, File, Form, Header, HTTPException, Request, Response, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from . import __version__
from .datasets import (
    get_dataset_tree,
    kaggle_fetch_dataset,
    mount_dataset,
    preview_dataset_file,
    save_uploaded_dataset,
)
from .kernel_manager import CompanionKernelRegistry
from .llm_bridge import forward_ollama_chat
from .telemetry import detect_gpu, get_telemetry_snapshot
from .tray import start_tray_icon
from .workspace import get_workspace_root, list_workspace_files

CONFIG_PATH = Path.home() / ".epoch" / "config.json"


def load_or_create_pairing_token() -> str:
    """Persist a 32-character pairing token in ~/.epoch/config.json on first run."""
    CONFIG_PATH.parent.mkdir(parents=True, exist_ok=True)
    if CONFIG_PATH.exists():
        try:
            data = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
            if isinstance(data.get("pairingToken"), str) and len(data["pairingToken"]) >= 16:
                return data["pairingToken"]
        except Exception:
            pass

    token = secrets.token_hex(16)
    CONFIG_PATH.write_text(json.dumps({"pairingToken": token}, indent=2), encoding="utf-8")
    return token


PAIRING_TOKEN = load_or_create_pairing_token()
ALLOWED_ORIGINS = [
    os.getenv("EPOCH_WEB_ORIGIN", "https://epoch.vercel.app"),
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app = FastAPI(title="Epoch Companion Engine", version=__version__)
registry = CompanionKernelRegistry()

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=r"^https://[a-zA-Z0-9-]+\.vercel\.app$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_pna_header(request: Request, call_next):
    # Required for Chrome Private Network Access when HTTPS web origin calls 127.0.0.1
    response: Response = await call_next(request)
    response.headers["Access-Control-Allow-Private-Network"] = "true"
    return response


def require_token(x_epoch_token: str | None) -> None:
    if not x_epoch_token or not secrets.compare_digest(x_epoch_token, PAIRING_TOKEN):
        raise HTTPException(status_code=401, detail="Invalid or missing X-Epoch-Token pairing header.")


@app.get("/health")
async def health(x_epoch_token: str | None = Header(default=None)) -> dict[str, Any]:
    gpu = detect_gpu()
    paired = bool(x_epoch_token and secrets.compare_digest(x_epoch_token, PAIRING_TOKEN))
    return {
        "status": "ok",
        "version": __version__,
        "pythonVersion": f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}",
        "gpuAvailable": gpu["gpuAvailable"],
        "gpuName": gpu["gpuName"],
        "paired": paired,
    }


@app.get("/telemetry")
async def telemetry(x_epoch_token: str | None = Header(default=None)) -> dict[str, Any]:
    require_token(x_epoch_token)
    return get_telemetry_snapshot()


@app.websocket("/ws/kernel/{session_id}")
async def ws_kernel(websocket: WebSocket, session_id: str) -> None:
    token = websocket.query_params.get("token")
    if not token or not secrets.compare_digest(token, PAIRING_TOKEN):
        await websocket.close(code=4401)
        return

    await websocket.accept()
    sess = registry.get_or_create(session_id)

    try:
        while True:
            payload = await websocket.receive_json()
            code = str(payload.get("code") or "")
            await websocket.send_json({"type": "status", "state": "busy"})
            result = sess.execute(code)
            await websocket.send_json({"type": "result", **result})
            await websocket.send_json({"type": "status", "state": "idle"})
    except WebSocketDisconnect:
        return


@app.post("/kernel/{session_id}/interrupt")
async def interrupt_kernel(session_id: str, x_epoch_token: str | None = Header(default=None)) -> dict[str, Any]:
    require_token(x_epoch_token)
    return {"interrupted": registry.interrupt(session_id)}


@app.post("/kernel/{session_id}/restart")
async def restart_kernel(session_id: str, x_epoch_token: str | None = Header(default=None)) -> dict[str, Any]:
    require_token(x_epoch_token)
    registry.restart(session_id)
    return {"restarted": True, "sessionId": session_id}


@app.get("/workspace/files")
async def workspace_files(subpath: str = "", x_epoch_token: str | None = Header(default=None)) -> dict[str, Any]:
    require_token(x_epoch_token)
    try:
        return {"files": list_workspace_files(subpath)}
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from exc


@app.post("/packages/check")
async def packages_check(body: dict[str, Any], x_epoch_token: str | None = Header(default=None)) -> dict[str, Any]:
    require_token(x_epoch_token)
    names = body.get("packages") or ["numpy", "pandas", "scikit-learn", "torch", "matplotlib"]
    installed: dict[str, str | None] = {}
    for pkg in names:
        try:
            installed[str(pkg)] = importlib.metadata.version(str(pkg))
        except importlib.metadata.PackageNotFoundError:
            installed[str(pkg)] = None
    return {"packages": installed}


@app.post("/llm/chat")
async def llm_chat(body: dict[str, Any], x_epoch_token: str | None = Header(default=None)) -> dict[str, Any]:
    require_token(x_epoch_token)
    try:
        return await forward_ollama_chat(body)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Ollama proxy unreachable: {exc}") from exc


@app.post("/datasets/mount")
async def datasets_mount(body: dict[str, Any], x_epoch_token: str | None = Header(default=None)) -> dict[str, Any]:
    require_token(x_epoch_token)
    slug = str(body.get("slug") or "dataset").strip()
    try:
        return await mount_dataset(
            slug,
            source_url=body.get("sourceUrl"),
            filename=body.get("filename"),
            content_text=body.get("contentText"),
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Gagal mount dataset: {exc}") from exc


@app.post("/datasets/kaggle-fetch")
async def datasets_kaggle_fetch(
    body: dict[str, Any], x_epoch_token: str | None = Header(default=None)
) -> dict[str, Any]:
    require_token(x_epoch_token)
    slug_or_url = str(body.get("slugOrUrl") or body.get("slug") or "").strip()
    try:
        return await kaggle_fetch_dataset(slug_or_url)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Gagal mengunduh dataset Kaggle: {exc}") from exc


@app.post("/datasets/upload")
async def datasets_upload(
    file: UploadFile = File(...),
    slug: str = Form("uploaded-dataset"),
    x_epoch_token: str | None = Header(default=None),
) -> dict[str, Any]:
    require_token(x_epoch_token)
    raw = await file.read()
    if len(raw) > 250 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Ukuran berkas melebihi batas 250 MB.")
    try:
        return save_uploaded_dataset(slug, file.filename or "dataset.csv", raw)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/datasets/tree")
async def datasets_tree(x_epoch_token: str | None = Header(default=None)) -> dict[str, Any]:
    require_token(x_epoch_token)
    return get_dataset_tree()


@app.get("/datasets/preview")
async def datasets_preview(
    path: str,
    rows: int = 20,
    x_epoch_token: str | None = Header(default=None),
) -> dict[str, Any]:
    require_token(x_epoch_token)
    try:
        return preview_dataset_file(path, max_rows=rows)
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from exc
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Gagal mempratinjau berkas: {exc}") from exc


@app.websocket("/ws/terminal")
async def ws_terminal(websocket: WebSocket, token: str = "") -> None:
    if not token or not secrets.compare_digest(token, PAIRING_TOKEN):
        await websocket.close(code=4401)
        return

    await websocket.accept()
    cwd = get_workspace_root()
    await websocket.send_json({"type": "ready", "cwd": str(cwd)})

    try:
        while True:
            payload = await websocket.receive_json()
            cmd = str(payload.get("command") or "").strip()
            if not cmd:
                continue

            if cmd.startswith("cd "):
                target_arg = cmd[3:].strip().strip('"').strip("'")
                candidate = (cwd / target_arg).resolve()
                root = get_workspace_root()
                if candidate.exists() and candidate.is_dir() and candidate.is_relative_to(root):
                    cwd = candidate
                    await websocket.send_json({"type": "output", "stdout": "", "stderr": "", "exitCode": 0, "cwd": str(cwd)})
                else:
                    await websocket.send_json(
                        {
                            "type": "output",
                            "stdout": "",
                            "stderr": "Direktori tidak valid atau berada di luar ~/EpochWorkspace.",
                            "exitCode": 1,
                            "cwd": str(cwd),
                        }
                    )
                continue

            proc = await asyncio.create_subprocess_shell(
                cmd,
                cwd=str(cwd),
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
            )
            try:
                stdout_b, stderr_b = await asyncio.wait_for(proc.communicate(), timeout=60.0)
            except asyncio.TimeoutError:
                proc.kill()
                await websocket.send_json(
                    {
                        "type": "output",
                        "stdout": "",
                        "stderr": "Perintah dihentikan karena melewati batas waktu 60 detik.",
                        "exitCode": 124,
                        "cwd": str(cwd),
                    }
                )
                continue

            await websocket.send_json(
                {
                    "type": "output",
                    "stdout": stdout_b.decode("utf-8", errors="replace"),
                    "stderr": stderr_b.decode("utf-8", errors="replace"),
                    "exitCode": proc.returncode or 0,
                    "cwd": str(cwd),
                }
            )
    except WebSocketDisconnect:
        return


def cli() -> None:
    parser = argparse.ArgumentParser(description="Epoch Companion Local Compute Engine")
    parser.add_argument("command", nargs="?", default="start", choices=["start", "token"])
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()

    if args.command == "token":
        print(PAIRING_TOKEN)
        return

    print("Epoch Companion Engine starting on http://127.0.0.1:%d" % args.port)
    print(f"Pairing Token: {PAIRING_TOKEN}")
    print(f"Config stored: {CONFIG_PATH}")
    start_tray_icon(PAIRING_TOKEN)
    uvicorn.run(app, host=args.host, port=args.port)


if __name__ == "__main__":
    cli()
