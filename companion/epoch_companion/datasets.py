from __future__ import annotations

import csv
import io
import json
import math
import re
import shutil
import tarfile
import tempfile
import zipfile
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

import httpx

from .workspace import get_workspace_root


def get_input_root() -> Path:
    root = (get_workspace_root() / "input").resolve()
    root.mkdir(parents=True, exist_ok=True)
    return root


def get_working_root() -> Path:
    root = (get_workspace_root() / "working").resolve()
    root.mkdir(parents=True, exist_ok=True)
    return root


def sanitize_slug(raw: str) -> str:
    slug = re.sub(r"[^a-zA-Z0-9._-]+", "-", (raw or "dataset").strip().lower()).strip("-")
    return slug[:80] or "dataset"


def parse_kaggle_slug(raw: str) -> str | None:
    s = (raw or "").strip()
    m = re.search(r"kaggle\.com/datasets/([A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+)", s)
    if m:
        return m.group(1).strip("/")
    m_comp = re.search(r"kaggle\.com/competitions/([A-Za-z0-9_.-]+)", s)
    if m_comp:
        return f"competitions/{m_comp.group(1)}"
    if re.match(r"^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$", s):
        return s
    return None


def _safe_extract_archive(archive_path: Path, dest_dir: Path) -> list[str]:
    extracted: list[str] = []
    dest_resolved = dest_dir.resolve()
    name_low = archive_path.name.lower()

    if name_low.endswith(".zip"):
        with zipfile.ZipFile(archive_path, "r") as zf:
            for member in zf.infolist():
                if member.is_dir():
                    continue
                target = (dest_resolved / member.filename).resolve()
                if not target.is_relative_to(dest_resolved):
                    continue
                target.parent.mkdir(parents=True, exist_ok=True)
                with zf.open(member, "r") as src, open(target, "wb") as dst:
                    shutil.copyfileobj(src, dst)
                extracted.append(str(target.relative_to(dest_resolved)).replace("\\", "/"))
    elif name_low.endswith((".tar.gz", ".tgz", ".tar")):
        mode = "r:gz" if name_low.endswith((".gz", ".tgz")) else "r:"
        with tarfile.open(archive_path, mode) as tf:
            for member in tf.getmembers():
                if not member.isfile():
                    continue
                target = (dest_resolved / member.name).resolve()
                if not target.is_relative_to(dest_resolved):
                    continue
                target.parent.mkdir(parents=True, exist_ok=True)
                src = tf.extractfile(member)
                if src is not None:
                    with open(target, "wb") as dst:
                        shutil.copyfileobj(src, dst)
                    extracted.append(str(target.relative_to(dest_resolved)).replace("\\", "/"))
    return extracted


def _list_dir_entries(base_dir: Path, mount_prefix: str) -> list[dict[str, Any]]:
    entries: list[dict[str, Any]] = []
    base_resolved = base_dir.resolve()
    if not base_resolved.exists():
        return entries
    for item in sorted(base_resolved.rglob("*")):
        if not item.is_file():
            continue
        rel = str(item.relative_to(base_resolved)).replace("\\", "/")
        st = item.stat()
        entries.append(
            {
                "name": item.name,
                "relativePath": rel,
                "mountPath": f"{mount_prefix}/{rel}",
                "sizeBytes": st.st_size,
                "extension": item.suffix.lower().lstrip("."),
            }
        )
    return entries


async def mount_dataset(
    slug: str,
    *,
    source_url: str | None = None,
    filename: str | None = None,
    content_text: str | None = None,
) -> dict[str, Any]:
    clean_slug = sanitize_slug(slug)
    input_root = get_input_root()
    target_dir = (input_root / clean_slug).resolve()
    if not target_dir.is_relative_to(input_root):
        raise ValueError("Invalid dataset slug.")
    target_dir.mkdir(parents=True, exist_ok=True)

    if content_text is not None:
        safe_name = Path(filename or f"{clean_slug}.csv").name
        (target_dir / safe_name).write_text(content_text, encoding="utf-8")
    elif source_url:
        parsed = urlparse(source_url)
        inferred_name = Path(parsed.path).name or f"{clean_slug}.dat"
        safe_name = Path(filename or inferred_name).name
        async with httpx.AsyncClient(follow_redirects=True, timeout=120.0) as client:
            async with client.stream("GET", source_url) as resp:
                resp.raise_for_status()
                dest_file = target_dir / safe_name
                with open(dest_file, "wb") as fh:
                    async for chunk in resp.aiter_bytes(65536):
                        fh.write(chunk)
        if safe_name.lower().endswith((".zip", ".tar.gz", ".tgz", ".tar")):
            _safe_extract_archive(dest_file, target_dir)
            dest_file.unlink(missing_ok=True)

    return {
        "slug": clean_slug,
        "mountPath": f"/epoch/input/{clean_slug}",
        "hostPath": str(target_dir),
        "files": _list_dir_entries(target_dir, f"/epoch/input/{clean_slug}"),
    }


def save_uploaded_dataset(slug: str, filename: str, raw_bytes: bytes) -> dict[str, Any]:
    clean_slug = sanitize_slug(slug)
    input_root = get_input_root()
    target_dir = (input_root / clean_slug).resolve()
    if not target_dir.is_relative_to(input_root):
        raise ValueError("Invalid dataset slug.")
    target_dir.mkdir(parents=True, exist_ok=True)

    safe_name = Path(filename or f"{clean_slug}.csv").name
    dest_file = target_dir / safe_name
    dest_file.write_bytes(raw_bytes)
    if safe_name.lower().endswith((".zip", ".tar.gz", ".tgz", ".tar")):
        _safe_extract_archive(dest_file, target_dir)
        dest_file.unlink(missing_ok=True)

    return {
        "slug": clean_slug,
        "mountPath": f"/epoch/input/{clean_slug}",
        "hostPath": str(target_dir),
        "files": _list_dir_entries(target_dir, f"/epoch/input/{clean_slug}"),
    }


async def kaggle_fetch_dataset(slug_or_url: str) -> dict[str, Any]:
    parsed_slug = parse_kaggle_slug(slug_or_url)
    if not parsed_slug:
        raise ValueError("Format slug/URL Kaggle tidak valid (gunakan owner/dataset atau URL kaggle.com/datasets/...).")

    folder_slug = sanitize_slug(parsed_slug.replace("/", "-"))
    input_root = get_input_root()
    target_dir = (input_root / folder_slug).resolve()
    target_dir.mkdir(parents=True, exist_ok=True)

    # 1. Try kagglehub when installed locally
    try:
        import kagglehub  # type: ignore

        downloaded_path = Path(kagglehub.dataset_download(parsed_slug))
        if downloaded_path.is_dir():
            for item in downloaded_path.rglob("*"):
                if item.is_file():
                    rel = item.relative_to(downloaded_path)
                    out_file = (target_dir / rel).resolve()
                    if out_file.is_relative_to(target_dir):
                        out_file.parent.mkdir(parents=True, exist_ok=True)
                        shutil.copy2(item, out_file)
            return {
                "slug": folder_slug,
                "kaggleSlug": parsed_slug,
                "mountPath": f"/epoch/input/{folder_slug}",
                "files": _list_dir_entries(target_dir, f"/epoch/input/{folder_slug}"),
                "method": "kagglehub",
            }
    except Exception:
        pass

    # 2. Fallback to Kaggle public archive endpoint if ~/.kaggle/kaggle.json is present or dataset allows unauthenticated zip
    kaggle_cfg = Path.home() / ".kaggle" / "kaggle.json"
    auth = None
    if kaggle_cfg.exists():
        try:
            creds = json.loads(kaggle_cfg.read_text(encoding="utf-8"))
            if creds.get("username") and creds.get("key"):
                auth = (creds["username"], creds["key"])
        except Exception:
            auth = None

    if not parsed_slug.startswith("competitions/"):
        zip_url = f"https://www.kaggle.com/api/v1/datasets/download/{parsed_slug}"
        try:
            with tempfile.NamedTemporaryFile(suffix=".zip", delete=False) as tmp:
                tmp_path = Path(tmp.name)
            async with httpx.AsyncClient(follow_redirects=True, timeout=120.0) as client:
                async with client.stream("GET", zip_url, auth=auth) as resp:
                    if resp.status_code == 200:
                        with open(tmp_path, "wb") as fh:
                            async for chunk in resp.aiter_bytes(65536):
                                fh.write(chunk)
                        _safe_extract_archive(tmp_path, target_dir)
                        tmp_path.unlink(missing_ok=True)
                        return {
                            "slug": folder_slug,
                            "kaggleSlug": parsed_slug,
                            "mountPath": f"/epoch/input/{folder_slug}",
                            "files": _list_dir_entries(target_dir, f"/epoch/input/{folder_slug}"),
                            "method": "kaggle-api",
                        }
            tmp_path.unlink(missing_ok=True)
        except Exception:
            pass

    return {
        "slug": folder_slug,
        "kaggleSlug": parsed_slug,
        "mountPath": f"/epoch/input/{folder_slug}",
        "files": _list_dir_entries(target_dir, f"/epoch/input/{folder_slug}"),
        "needsCredentials": True,
        "message": (
            f"Kaggle membutuhkan kredensial (~/.kaggle/kaggle.json) atau paket kagglehub untuk mengunduh {parsed_slug}. "
            "Anda dapat menjalankan `pip install kagglehub` atau `kaggle datasets download -d "
            f"{parsed_slug}` langsung di Draft Terminal."
        ),
    }


def get_dataset_tree() -> dict[str, Any]:
    input_root = get_input_root()
    working_root = get_working_root()

    inputs: list[dict[str, Any]] = []
    for ds_dir in sorted(input_root.iterdir()):
        if not ds_dir.is_dir():
            continue
        files = _list_dir_entries(ds_dir, f"/epoch/input/{ds_dir.name}")
        inputs.append(
            {
                "slug": ds_dir.name,
                "mountPath": f"/epoch/input/{ds_dir.name}",
                "fileCount": len(files),
                "totalBytes": sum(f["sizeBytes"] for f in files),
                "files": files,
            }
        )

    outputs = _list_dir_entries(working_root, "/epoch/working")
    return {"inputs": inputs, "outputs": outputs}


def resolve_epoch_path(mount_path: str) -> Path:
    normalized = (mount_path or "").replace("\\", "/").strip()
    if normalized.startswith("/epoch/input/"):
        base = get_input_root()
        rel = normalized[len("/epoch/input/") :]
    elif normalized.startswith("/epoch/working/"):
        base = get_working_root()
        rel = normalized[len("/epoch/working/") :]
    else:
        raise PermissionError("Path harus berada di bawah /epoch/input/ atau /epoch/working/.")

    target = (base / rel).resolve()
    if not target.is_relative_to(base):
        raise PermissionError("Path traversal di luar EpochWorkspace ditolak.")
    if not target.exists() or not target.is_file():
        raise FileNotFoundError(f"Berkas tidak ditemukan: {mount_path}")
    return target


def preview_dataset_file(mount_path: str, max_rows: int = 20) -> dict[str, Any]:
    target = resolve_epoch_path(mount_path)
    ext = target.suffix.lower()
    capped_rows = max(1, min(max_rows, 50))

    if ext in (".csv", ".tsv", ".parquet"):
        try:
            import pandas as pd  # type: ignore

            if ext == ".parquet":
                df = pd.read_parquet(target)
            elif ext == ".tsv":
                df = pd.read_csv(target, sep="\t")
            else:
                df = pd.read_csv(target)

            total_rows = int(len(df))
            total_cols = int(len(df.columns))
            col_stats: list[dict[str, Any]] = []
            for col in df.columns:
                ser = df[col]
                missing = int(ser.isna().sum())
                missing_pct = round((missing / total_rows) * 100, 1) if total_rows else 0.0
                stat: dict[str, Any] = {
                    "name": str(col),
                    "dtype": str(ser.dtype),
                    "missingCount": missing,
                    "missingPercent": missing_pct,
                    "uniqueCount": int(ser.nunique(dropna=True)),
                }
                if pd.api.types.is_numeric_dtype(ser) and not pd.api.types.is_bool_dtype(ser):
                    non_na = ser.dropna()
                    if len(non_na) > 0:
                        mn = float(non_na.min())
                        mx = float(non_na.max())
                        av = float(non_na.mean())
                        stat["min"] = None if math.isnan(mn) else round(mn, 4)
                        stat["max"] = None if math.isnan(mx) else round(mx, 4)
                        stat["mean"] = None if math.isnan(av) else round(av, 4)
                col_stats.append(stat)

            preview_df = df.head(capped_rows).where(pd.notnull(df.head(capped_rows)), None)
            rows = preview_df.to_dict(orient="records")
            return {
                "format": ext.lstrip("."),
                "mountPath": mount_path,
                "sizeBytes": target.stat().st_size,
                "totalRows": total_rows,
                "totalCols": total_cols,
                "columns": col_stats,
                "rows": rows,
            }
        except ImportError:
            pass

    if ext in (".csv", ".tsv"):
        delimiter = "\t" if ext == ".tsv" else ","
        with open(target, "r", encoding="utf-8", errors="replace", newline="") as fh:
            reader = csv.DictReader(fh, delimiter=delimiter)
            fieldnames = list(reader.fieldnames or [])
            all_rows = list(reader)
        total_rows = len(all_rows)
        col_stats = []
        for col in fieldnames:
            vals = [r.get(col) for r in all_rows]
            non_empty = [v for v in vals if v not in (None, "")]
            missing = total_rows - len(non_empty)
            col_stats.append(
                {
                    "name": col,
                    "dtype": "string",
                    "missingCount": missing,
                    "missingPercent": round((missing / total_rows) * 100, 1) if total_rows else 0.0,
                    "uniqueCount": len(set(non_empty)),
                }
            )
        return {
            "format": ext.lstrip("."),
            "mountPath": mount_path,
            "sizeBytes": target.stat().st_size,
            "totalRows": total_rows,
            "totalCols": len(fieldnames),
            "columns": col_stats,
            "rows": all_rows[:capped_rows],
        }

    if ext in (".json", ".jsonl"):
        raw = target.read_text(encoding="utf-8", errors="replace")
        if ext == ".jsonl":
            parsed_rows = [json.loads(ln) for ln in raw.splitlines() if ln.strip()][:capped_rows]
        else:
            parsed = json.loads(raw)
            parsed_rows = parsed[:capped_rows] if isinstance(parsed, list) else [parsed]
        dict_rows = [r if isinstance(r, dict) else {"value": r} for r in parsed_rows]
        cols = list(dict_rows[0].keys()) if dict_rows else []
        return {
            "format": ext.lstrip("."),
            "mountPath": mount_path,
            "sizeBytes": target.stat().st_size,
            "totalRows": len(dict_rows),
            "totalCols": len(cols),
            "columns": [{"name": c, "dtype": "json", "missingCount": 0, "missingPercent": 0.0, "uniqueCount": len({str(r.get(c)) for r in dict_rows})} for c in cols],
            "rows": dict_rows,
        }

    text_head = target.read_text(encoding="utf-8", errors="replace")[:8192]
    return {
        "format": ext.lstrip(".") or "text",
        "mountPath": mount_path,
        "sizeBytes": target.stat().st_size,
        "textPreview": text_head,
        "columns": [],
        "rows": [],
    }
