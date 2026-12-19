from __future__ import annotations

from pathlib import Path
from typing import Any


def get_workspace_root() -> Path:
    root = (Path.home() / "EpochWorkspace").resolve()
    root.mkdir(parents=True, exist_ok=True)
    return root


def list_workspace_files(subpath: str = "") -> list[dict[str, Any]]:
    """List files inside ~/EpochWorkspace while rejecting any path traversal."""
    if ".." in Path(subpath).parts:
        raise PermissionError("Path traversal outside EpochWorkspace is forbidden.")

    root = get_workspace_root()
    target = (root / subpath).resolve()
    if not target.is_relative_to(root):
        raise PermissionError("Target path resolves outside EpochWorkspace.")
    if not target.exists():
        return []

    items: list[dict[str, Any]] = []
    for entry in sorted(target.iterdir(), key=lambda p: (not p.is_dir(), p.name.lower())):
        if entry.name.startswith("."):
            continue
        stat = entry.stat()
        items.append(
            {
                "name": entry.name,
                "relativePath": entry.relative_to(root).as_posix(),
                "isDir": entry.is_dir(),
                "sizeBytes": 0 if entry.is_dir() else stat.st_size,
            }
        )
    return items[:200]
