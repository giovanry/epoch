import {
  executeViaCompanionWs,
  getSavedCompanionToken,
  probeCompanionHealth,
} from "@/lib/companionClient";
import { executeViaPyodide } from "@/lib/pyodideClient";

export interface KernelHealthResponse {
  status: "connected" | "offline";
  python_version: string;
  packages: Record<string, string>;
  missing_packages: string[];
  endpointUsed?: string;
}

export interface KernelVariableInfo {
  name: string;
  type: string;
  shape?: number[];
  dtype?: string;
}

export interface ExecuteResponse {
  status: "ok" | "error";
  stdout: string;
  stderr: string;
  execution_time_ms: number;
  variables: KernelVariableInfo[];
  plot_data: string | null;
}

export interface GradeCaseResult {
  id: string;
  passed: boolean;
  message: string;
}

export interface GradeCodeResponse {
  passed: boolean;
  passed_count: number;
  total_count: number;
  results: GradeCaseResult[];
}

export interface DatasetColumnStats {
  name: string;
  dtype: string;
  is_numeric: boolean;
  missing_count: number;
  mean?: number;
  std?: number;
  min?: number;
  max?: number;
  histogram?: { bin_label: string; count: number }[];
}

export interface DatasetInspectResponse {
  dataset_id: string;
  total_rows: number;
  total_columns: number;
  missing_percentage: number;
  columns: DatasetColumnStats[];
  preview_rows: Record<string, string | number | null>[];
}

export interface LossSimulationPoint {
  epoch: number;
  train_loss: number;
  val_loss: number;
}

export interface SimulateLossResponse {
  points: LossSimulationPoint[];
  final_train_loss: number;
  final_val_loss: number;
  diverged: boolean;
  source: "kernel" | "analytical";
}

function normalizeBaseUrl(kernelUrl: string): string {
  return kernelUrl.replace(/\/+$/, "");
}

async function fetchWithFallback(
  kernelUrl: string,
  path: string,
  init?: RequestInit,
  timeoutMs = 3500
): Promise<Response> {
  const base = normalizeBaseUrl(kernelUrl);
  const directUrl = `${base}${path}`;

  try {
    const res = await fetch(directUrl, {
      ...init,
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (res.ok) return res;
  } catch {
    // Fall back to Next.js /api rewrite targeting the integrated backend port when direct :8000 is down.
  }

  return fetch(path, {
    ...init,
    signal: AbortSignal.timeout(timeoutMs),
  });
}

export async function checkKernelHealth(kernelUrl: string): Promise<KernelHealthResponse> {
  try {
    const res = await fetchWithFallback(kernelUrl, "/api/health", undefined, 2500);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return {
      status: data.status === "connected" ? "connected" : "offline",
      python_version: data.python_version || "3.x",
      packages: data.packages || {},
      missing_packages: Array.isArray(data.missing_packages) ? data.missing_packages : [],
    };
  } catch {
    return {
      status: "offline",
      python_version: "Unavailable",
      packages: {},
      missing_packages: ["numpy", "pandas", "scikit-learn", "scipy"],
    };
  }
}

export async function executePythonCell(
  kernelUrl: string,
  payload: {
    session_id: string;
    code: string;
    dataset_id?: string | null;
    timeout_sec?: number;
    preferredRuntime?: "browser" | "companion";
    virtualFiles?: { path: string; content: string }[];
  }
): Promise<ExecuteResponse> {
  // Prefer paired Companion Engine (127.0.0.1:8765), then local FastAPI, then in-browser Pyodide.
  if (payload.preferredRuntime !== "browser") {
    const token = getSavedCompanionToken();
    if (token) {
      const comp = await probeCompanionHealth(token);
      if (comp.reachable && comp.paired) {
        try {
          const wsRes = await executeViaCompanionWs(payload.session_id, payload.code, token);
          return {
            status: wsRes.status,
            stdout: wsRes.stdout,
            stderr: wsRes.stderr,
            execution_time_ms: wsRes.execution_time_ms,
            variables: [],
            plot_data: wsRes.plot_data,
          };
        } catch {
          // Continue to next execution engine if WebSocket drops mid-run.
        }
      }
    }

    try {
      const res = await fetchWithFallback(
        kernelUrl,
        "/api/execute",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
        ((payload.timeout_sec ?? 15) + 2) * 1000
      );
      if (res.ok) {
        return (await res.json()) as ExecuteResponse;
      }
    } catch {
      // Fall through to in-browser Pyodide WebAssembly fallback for serverless Vercel deployments.
    }
  }

  const pyRes = await executeViaPyodide(payload.code, payload.virtualFiles);
  return {
    status: pyRes.status,
    stdout: pyRes.stdout,
    stderr: pyRes.stderr,
    execution_time_ms: pyRes.execution_time_ms,
    variables: [],
    plot_data: null,
  };
}

export async function gradePythonCode(
  kernelUrl: string,
  payload: {
    problem_id: string;
    user_code: string;
    test_cases: { id: string; input_code: string }[];
  }
): Promise<GradeCodeResponse> {
  try {
    const res = await fetchWithFallback(
      kernelUrl,
      "/api/grade-code",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
      16000
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as GradeCodeResponse;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Kernel offline";
    return {
      passed: false,
      passed_count: 0,
      total_count: payload.test_cases.length,
      results: payload.test_cases.map((tc) => ({
        id: tc.id,
        passed: false,
        message: `Local Kernel Offline (${msg}). Run uvicorn backend.app.main:app --port 8000 to grade Python solutions.`,
      })),
    };
  }
}

export async function inspectDataset(
  kernelUrl: string,
  datasetId: string
): Promise<DatasetInspectResponse | null> {
  try {
    const res = await fetchWithFallback(
      kernelUrl,
      `/api/dataset/${encodeURIComponent(datasetId)}/inspect`,
      undefined,
      4000
    );
    if (!res.ok) return null;
    return (await res.json()) as DatasetInspectResponse;
  } catch {
    return null;
  }
}

export function simulateLossAnalytical(params: {
  learning_rate: number;
  batch_size: number;
  epochs: number;
}): SimulateLossResponse {
  const { learning_rate, batch_size, epochs } = params;
  const points: LossSimulationPoint[] = [];
  const diverged = learning_rate > 0.65;
  const batchNoiseScale = Math.sqrt(32 / Math.max(8, batch_size)) * 0.025;
  const effectiveDecay = Math.min(0.45, learning_rate * (32 / Math.max(8, batch_size)) * 1.4);

  let train = 1.42;
  let val = 1.48;

  for (let epoch = 1; epoch <= epochs; epoch++) {
    const deterministicOsc = Math.sin(epoch * 1.37 + batch_size) * batchNoiseScale;
    if (diverged) {
      train = Math.min(25, train * (1 + (learning_rate - 0.55) * 0.28) + Math.abs(deterministicOsc));
      val = Math.min(28, train * 1.08);
    } else {
      const floor = 0.045 + (learning_rate < 0.002 ? 0.25 : 0);
      train = Math.max(floor, floor + (1.42 - floor) * Math.exp(-effectiveDecay * epoch) + deterministicOsc);
      const overfitPenalty =
        learning_rate > 0.08 && epoch > epochs * 0.6
          ? (epoch - epochs * 0.6) * 0.0025
          : 0.035;
      val = Math.max(floor + 0.03, train + overfitPenalty + Math.cos(epoch * 0.9) * batchNoiseScale * 0.7);
    }

    points.push({
      epoch,
      train_loss: Number(train.toFixed(4)),
      val_loss: Number(val.toFixed(4)),
    });
  }

  const last = points[points.length - 1] ?? { train_loss: 1.4, val_loss: 1.45 };
  return {
    points,
    final_train_loss: last.train_loss,
    final_val_loss: last.val_loss,
    diverged,
    source: "analytical",
  };
}

export async function simulateLoss(
  kernelUrl: string,
  params: { learning_rate: number; batch_size: number; epochs: number }
): Promise<SimulateLossResponse> {
  try {
    const res = await fetchWithFallback(
      kernelUrl,
      "/api/simulate-loss",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      },
      2500
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return {
      points: data.points || [],
      final_train_loss: data.final_train_loss ?? 0,
      final_val_loss: data.final_val_loss ?? 0,
      diverged: Boolean(data.diverged),
      source: "kernel",
    };
  } catch {
    return simulateLossAnalytical(params);
  }
}

export async function resetKernelSession(
  kernelUrl: string,
  sessionId: string
): Promise<boolean> {
  try {
    const res = await fetchWithFallback(
      kernelUrl,
      "/api/reset-session",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId }),
      },
      2500
    );
    return res.ok;
  } catch {
    return false;
  }
}
