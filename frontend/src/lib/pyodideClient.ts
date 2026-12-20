"use client";

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<PyodideRuntime>;
    __epochPyodidePromise?: Promise<PyodideRuntime>;
  }
}

interface PyodideRuntime {
  setStdout: (opts: { batched: (line: string) => void }) => void;
  setStderr: (opts: { batched: (line: string) => void }) => void;
  loadPackagesFromImports: (code: string) => Promise<void>;
  runPythonAsync: (code: string) => Promise<unknown>;
}

const PYODIDE_BASE = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";

function loadPyodideScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Pyodide hanya berjalan di browser."));
  }
  if (window.loadPyodide) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[data-epoch-pyodide="true"]`
    );
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Gagal memuat Pyodide CDN.")));
      return;
    }
    const script = document.createElement("script");
    script.src = `${PYODIDE_BASE}pyodide.js`;
    script.async = true;
    script.dataset.epochPyodide = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Gagal mengunduh runtime Pyodide WebAssembly."));
    document.head.appendChild(script);
  });
}

async function getPyodideRuntime(): Promise<PyodideRuntime> {
  if (!window.__epochPyodidePromise) {
    window.__epochPyodidePromise = (async () => {
      await loadPyodideScript();
      if (!window.loadPyodide) throw new Error("Runtime loadPyodide tidak tersedia.");
      return window.loadPyodide({ indexURL: PYODIDE_BASE });
    })();
  }
  return window.__epochPyodidePromise;
}

export async function executeViaPyodide(
  code: string,
  virtualFiles?: { path: string; content: string }[]
): Promise<{
  status: "ok" | "error";
  stdout: string;
  stderr: string;
  execution_time_ms: number;
}> {
  const t0 = performance.now();
  const stdoutLines: string[] = [];
  const stderrLines: string[] = [];

  try {
    const pyodide = await getPyodideRuntime();
    if (virtualFiles && virtualFiles.length > 0) {
      const setupScript = [
        "import pathlib, json",
        `__epoch_files = json.loads(${JSON.stringify(JSON.stringify(virtualFiles))})`,
        "for __f in __epoch_files:",
        "    __p = pathlib.Path(__f['path'])",
        "    __p.parent.mkdir(parents=True, exist_ok=True)",
        "    __p.write_text(__f['content'], encoding='utf-8')",
      ].join("\n");
      await pyodide.runPythonAsync(setupScript);
    }
    pyodide.setStdout({ batched: (msg) => stdoutLines.push(msg) });
    pyodide.setStderr({ batched: (msg) => stderrLines.push(msg) });
    await pyodide.loadPackagesFromImports(code);
    await pyodide.runPythonAsync(code);

    return {
      status: stderrLines.length > 0 ? "error" : "ok",
      stdout: stdoutLines.join("\n"),
      stderr: stderrLines.join("\n"),
      execution_time_ms: Math.round(performance.now() - t0),
    };
  } catch (err) {
    return {
      status: "error",
      stdout: stdoutLines.join("\n"),
      stderr: err instanceof Error ? err.message : String(err),
      execution_time_ms: Math.round(performance.now() - t0),
    };
  }
}
