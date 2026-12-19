# Epoch Companion Engine

Local Bring-Your-Own-Compute (BYOC) runtime for Epoch Studio (`127.0.0.1:8765`).

## Install and Run

```bash
pip install -e .
epoch-companion start
```

On first launch, `epoch-companion` generates a 32-character pairing token at `~/.epoch/config.json` and prints it in the terminal. Paste that token into `/companion` inside Epoch Studio to execute local Python/Jupyter cells, inspect `~/EpochWorkspace`, monitor CPU/RAM/GPU telemetry, and proxy optional Ollama chat requests.
