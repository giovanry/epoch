"use client";

export const COMPANION_URL = "http://127.0.0.1:8765";
export const COMPANION_TOKEN_KEY = "epoch_companion_token_v1";

export interface CompanionHealth {
  reachable: boolean;
  paired: boolean;
  version: string | null;
  pythonVersion: string | null;
  gpuAvailable: boolean;
  gpuName: string | null;
}

export interface CompanionTelemetry {
  cpuPercent: number;
  ramUsedGb: number;
  ramTotalGb: number;
  diskUsedGb?: number;
  diskTotalGb?: number;
  gpuAvailable: boolean;
  gpuName: string | null;
  vramUsedGb: number;
  vramTotalGb: number;
}

export interface CompanionDatasetFileEntry {
  name: string;
  relativePath: string;
  mountPath: string;
  sizeBytes: number;
  extension: string;
}

export interface CompanionDatasetTree {
  inputs: {
    slug: string;
    mountPath: string;
    fileCount: number;
    totalBytes: number;
    files: CompanionDatasetFileEntry[];
  }[];
  outputs: CompanionDatasetFileEntry[];
}

export interface CompanionDatasetPreview {
  format: string;
  mountPath: string;
  sizeBytes: number;
  totalRows?: number;
  totalCols?: number;
  columns: {
    name: string;
    dtype: string;
    missingCount: number;
    missingPercent: number;
    uniqueCount: number;
    min?: number | null;
    max?: number | null;
    mean?: number | null;
  }[];
  rows: Record<string, unknown>[];
  textPreview?: string;
}

export function getSavedCompanionToken(): string {
  if (typeof window === "undefined") return "";
  try {
    return localStorage.getItem(COMPANION_TOKEN_KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveCompanionToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    const clean = token.trim();
    if (clean) localStorage.setItem(COMPANION_TOKEN_KEY, clean);
    else localStorage.removeItem(COMPANION_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

// Required 1200ms probe on Notebook Studio mount before falling back to browser WebAssembly.
export async function probeCompanionHealth(explicitToken?: string): Promise<CompanionHealth> {
  const token = explicitToken ?? getSavedCompanionToken();
  try {
    const res = await fetch(`${COMPANION_URL}/health`, {
      headers: token ? { "X-Epoch-Token": token } : undefined,
      signal: AbortSignal.timeout(1200),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return {
      reachable: data.status === "ok",
      paired: Boolean(data.paired),
      version: data.version ?? null,
      pythonVersion: data.pythonVersion ?? null,
      gpuAvailable: Boolean(data.gpuAvailable),
      gpuName: data.gpuName ?? null,
    };
  } catch {
    return {
      reachable: false,
      paired: false,
      version: null,
      pythonVersion: null,
      gpuAvailable: false,
      gpuName: null,
    };
  }
}

export async function fetchCompanionTelemetry(token: string): Promise<CompanionTelemetry | null> {
  try {
    const res = await fetch(`${COMPANION_URL}/telemetry`, {
      headers: { "X-Epoch-Token": token },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    return (await res.json()) as CompanionTelemetry;
  } catch {
    return null;
  }
}

export async function checkCompanionPackages(
  token: string,
  packages = ["numpy", "pandas", "scikit-learn", "torch", "matplotlib"]
): Promise<Record<string, string | null> | null> {
  try {
    const res = await fetch(`${COMPANION_URL}/packages/check`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Epoch-Token": token,
      },
      body: JSON.stringify({ packages }),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.packages ?? null;
  } catch {
    return null;
  }
}

export async function executeViaCompanionWs(
  sessionId: string,
  code: string,
  token: string
): Promise<{
  status: "ok" | "error";
  stdout: string;
  stderr: string;
  execution_time_ms: number;
  plot_data: string | null;
}> {
  const wsUrl = `ws://127.0.0.1:8765/ws/kernel/${encodeURIComponent(
    sessionId
  )}?token=${encodeURIComponent(token)}`;

  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    const timeout = window.setTimeout(() => {
      try {
        ws.close();
      } catch {
        // ignore
      }
      reject(new Error("Companion WebSocket timeout."));
    }, 20000);

    ws.onopen = () => {
      ws.send(JSON.stringify({ code }));
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(String(event.data));
        if (msg.type === "result") {
          window.clearTimeout(timeout);
          ws.close();
          resolve({
            status: msg.status === "error" ? "error" : "ok",
            stdout: String(msg.stdout ?? ""),
            stderr: String(msg.stderr ?? ""),
            execution_time_ms: Number(msg.execution_time_ms ?? 0),
            plot_data: Array.isArray(msg.display_data) && msg.display_data[0] ? msg.display_data[0] : null,
          });
        }
      } catch {
        // ignore malformed progress message
      }
    };

    ws.onerror = () => {
      window.clearTimeout(timeout);
      reject(new Error("Companion WebSocket connection failed."));
    };
  });
}

export async function interruptCompanionKernel(sessionId: string, token: string): Promise<boolean> {
  try {
    const res = await fetch(`${COMPANION_URL}/kernel/${encodeURIComponent(sessionId)}/interrupt`, {
      method: "POST",
      headers: { "X-Epoch-Token": token },
      signal: AbortSignal.timeout(3000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function restartCompanionKernel(sessionId: string, token: string): Promise<boolean> {
  try {
    const res = await fetch(`${COMPANION_URL}/kernel/${encodeURIComponent(sessionId)}/restart`, {
      method: "POST",
      headers: { "X-Epoch-Token": token },
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function mountCompanionDataset(
  token: string,
  payload: { slug: string; sourceUrl?: string; filename?: string; contentText?: string }
): Promise<{ slug: string; mountPath: string; files: CompanionDatasetFileEntry[] }> {
  const res = await fetch(`${COMPANION_URL}/datasets/mount`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Epoch-Token": token,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(120000),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Mount dataset gagal (HTTP ${res.status})`);
  }
  return res.json();
}

export async function kaggleFetchCompanionDataset(
  token: string,
  slugOrUrl: string
): Promise<{
  slug: string;
  kaggleSlug: string;
  mountPath: string;
  files: CompanionDatasetFileEntry[];
  needsCredentials?: boolean;
  message?: string;
}> {
  const res = await fetch(`${COMPANION_URL}/datasets/kaggle-fetch`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Epoch-Token": token,
    },
    body: JSON.stringify({ slugOrUrl }),
    signal: AbortSignal.timeout(120000),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Kaggle fetch gagal (HTTP ${res.status})`);
  }
  return res.json();
}

export async function uploadCompanionDataset(
  token: string,
  slug: string,
  file: File
): Promise<{ slug: string; mountPath: string; files: CompanionDatasetFileEntry[] }> {
  const fd = new FormData();
  fd.append("slug", slug);
  fd.append("file", file);
  const res = await fetch(`${COMPANION_URL}/datasets/upload`, {
    method: "POST",
    headers: { "X-Epoch-Token": token },
    body: fd,
    signal: AbortSignal.timeout(120000),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Upload gagal (HTTP ${res.status})`);
  }
  return res.json();
}

export async function fetchCompanionDatasetTree(token: string): Promise<CompanionDatasetTree | null> {
  try {
    const res = await fetch(`${COMPANION_URL}/datasets/tree`, {
      headers: { "X-Epoch-Token": token },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    return (await res.json()) as CompanionDatasetTree;
  } catch {
    return null;
  }
}

export async function previewCompanionDatasetFile(
  token: string,
  mountPath: string,
  rows = 20
): Promise<CompanionDatasetPreview> {
  const res = await fetch(
    `${COMPANION_URL}/datasets/preview?path=${encodeURIComponent(mountPath)}&rows=${rows}`,
    {
      headers: { "X-Epoch-Token": token },
      signal: AbortSignal.timeout(8000),
    }
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Gagal mempratinjau berkas (HTTP ${res.status})`);
  }
  return res.json();
}

export function getCompanionTerminalWsUrl(token: string): string {
  return `ws://127.0.0.1:8765/ws/terminal?token=${encodeURIComponent(token)}`;
}
