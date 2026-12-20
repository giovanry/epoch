from __future__ import annotations

import os
import shutil
import subprocess
from typing import Any

try:
    import psutil  # type: ignore
except ImportError:
    psutil = None


def detect_gpu() -> dict[str, Any]:
    """Detect NVIDIA CUDA GPU availability via torch or nvidia-smi."""
    try:
        import torch  # type: ignore

        if torch.cuda.is_available():
            props = torch.cuda.get_device_properties(0)
            return {
                "gpuAvailable": True,
                "gpuName": torch.cuda.get_device_name(0),
                "vramTotalGb": round(props.total_memory / (1024**3), 2),
                "vramUsedGb": round(torch.cuda.memory_allocated(0) / (1024**3), 2),
            }
    except Exception:
        pass

    smi = shutil.which("nvidia-smi")
    if smi:
        try:
            out = subprocess.check_output(
                [smi, "--query-gpu=name,memory.used,memory.total", "--format=csv,noheader,nounits"],
                text=True,
                timeout=2,
            ).strip()
            if out:
                parts = [p.strip() for p in out.splitlines()[0].split(",")]
                return {
                    "gpuAvailable": True,
                    "gpuName": parts[0],
                    "vramUsedGb": round(float(parts[1]) / 1024, 2) if len(parts) > 1 else 0.0,
                    "vramTotalGb": round(float(parts[2]) / 1024, 2) if len(parts) > 2 else 0.0,
                }
        except Exception:
            pass

    return {"gpuAvailable": False, "gpuName": None, "vramUsedGb": 0.0, "vramTotalGb": 0.0}


def get_telemetry_snapshot() -> dict[str, Any]:
    """Return current host CPU, RAM, and optional GPU utilization."""
    cpu_percent = 0.0
    ram_used_gb = 0.0
    ram_total_gb = 0.0

    if psutil is not None:
        cpu_percent = float(psutil.cpu_percent(interval=0.1))
        vm = psutil.virtual_memory()
        ram_used_gb = round(vm.used / (1024**3), 2)
        ram_total_gb = round(vm.total / (1024**3), 2)
    else:
        cpu_percent = float(os.getloadavg()[0] * 10) if hasattr(os, "getloadavg") else 0.0

    gpu = detect_gpu()
    disk_used_gb = 0.0
    disk_total_gb = 0.0
    try:
        from pathlib import Path

        usage = shutil.disk_usage(Path.home())
        disk_used_gb = round(usage.used / (1024**3), 1)
        disk_total_gb = round(usage.total / (1024**3), 1)
    except Exception:
        pass

    return {
        "cpuPercent": round(cpu_percent, 1),
        "ramUsedGb": ram_used_gb,
        "ramTotalGb": ram_total_gb,
        "diskUsedGb": disk_used_gb,
        "diskTotalGb": disk_total_gb,
        **gpu,
    }
