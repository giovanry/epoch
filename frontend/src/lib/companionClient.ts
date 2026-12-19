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
  gpuAvailable: boolean;
  gpuName: string | null;
  vramUsedGb: number;
  vramTotalGb: number;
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
