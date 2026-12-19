"use client";

import React, { useEffect, useMemo, useState } from "react";
import { PauseMark as Pause, PlayMark as Play, ResetMark as RotateCcw, StepMark as StepForward } from "@/lib/icons";
import { useTranslation } from "@/lib/i18n";

type CurveMode = "quadratic" | "nonconvex";

interface StepPoint {
  w: number;
  loss: number;
  grad: number;
}

const SVG_W = 560;
const SVG_H = 260;
const PAD_L = 44;
const PAD_R = 20;
const PAD_T = 20;
const PAD_B = 34;

function evalCurve(mode: CurveMode, w: number): { loss: number; grad: number } {
  if (mode === "quadratic") {
    return {
      loss: (w - 2) * (w - 2) + 1,
      grad: 2 * (w - 2),
    };
  }
  const loss = 0.06 * w ** 4 - 0.15 * w ** 3 - 0.7 * w ** 2 + 0.5 * w + 5;
  const grad = 0.24 * w ** 3 - 0.45 * w ** 2 - 1.4 * w + 0.5;
  return { loss, grad };
}

export const GradientDescentSim: React.FC = () => {
  const { locale } = useTranslation();
  const isId = locale === "id";
  const [curveMode, setCurveMode] = useState<CurveMode>("quadratic");
  const [learningRate, setLearningRate] = useState<number>(0.18);
  const [initialW, setInitialW] = useState<number>(-2.5);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [history, setHistory] = useState<StepPoint[]>(() => {
    const start = evalCurve("quadratic", -2.5);
    return [{ w: -2.5, loss: start.loss, grad: start.grad }];
  });

  const currentPoint = history[history.length - 1];
  const stepCount = history.length - 1;

  const domain = useMemo(() => {
    return curveMode === "quadratic"
      ? { minW: -4, maxW: 8, minL: 0, maxL: 38 }
      : { minW: -3.5, maxW: 5, minL: 0, maxL: 14 };
  }, [curveMode]);

  const toSvgX = (w: number) => {
    const clamped = Math.max(domain.minW - 0.5, Math.min(domain.maxW + 0.5, w));
    const ratio = (clamped - domain.minW) / (domain.maxW - domain.minW);
    return PAD_L + ratio * (SVG_W - PAD_L - PAD_R);
  };

  const toSvgY = (loss: number) => {
    const clamped = Math.max(domain.minL, Math.min(domain.maxL, loss));
    const ratio = (clamped - domain.minL) / (domain.maxL - domain.minL);
    return SVG_H - PAD_B - ratio * (SVG_H - PAD_T - PAD_B);
  };

  const curvePath = useMemo(() => {
    const samples = 120;
    const parts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const w = domain.minW + (i / samples) * (domain.maxW - domain.minW);
      const { loss } = evalCurve(curveMode, w);
      const x = toSvgX(w);
      const y = toSvgY(loss);
      parts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`);
    }
    return parts.join(" ");
  }, [curveMode, domain]);

  const resetSimulation = (nextMode: CurveMode = curveMode, nextW: number = initialW) => {
    setIsPlaying(false);
    const start = evalCurve(nextMode, nextW);
    setHistory([{ w: nextW, loss: start.loss, grad: start.grad }]);
  };

  const stepOnce = () => {
    setHistory((prev) => {
      const last = prev[prev.length - 1];
      if (!Number.isFinite(last.w) || Math.abs(last.w) > 30) {
        setIsPlaying(false);
        return prev;
      }
      const nextW = last.w - learningRate * last.grad;
      const evaluated = evalCurve(curveMode, nextW);
      return [...prev.slice(-40), { w: nextW, loss: evaluated.loss, grad: evaluated.grad }];
    });
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setHistory((prev) => {
        const last = prev[prev.length - 1];
        if (
          !Number.isFinite(last.w) ||
          Math.abs(last.w) > 30 ||
          Math.abs(last.grad) < 0.005 ||
          prev.length > 60
        ) {
          setIsPlaying(false);
          return prev;
        }
        const nextW = last.w - learningRate * last.grad;
        const evaluated = evalCurve(curveMode, nextW);
        return [...prev.slice(-40), { w: nextW, loss: evaluated.loss, grad: evaluated.grad }];
      });
    }, 340);
    return () => window.clearInterval(timer);
  }, [isPlaying, learningRate, curveMode]);

  const statusInfo = useMemo(() => {
    const prevPoint = history.length >= 2 ? history[history.length - 2] : null;
    const isDiverging =
      !Number.isFinite(currentPoint.loss) ||
      Math.abs(currentPoint.w) > 12 ||
      (prevPoint !== null &&
        Math.abs(currentPoint.grad) > Math.abs(prevPoint.grad) * 1.08 &&
        learningRate > 0.75);

    if (isDiverging) {
      return {
        label: isId ? "Overshoot / Divergen" : "Overshoot / Diverging",
        detail: isId
          ? "Langkah terlalu besar sehingga posisi bobot melompat menjauhi lembah minimum."
          : "Step size is too large, causing the weight to overshoot across the valley.",
        tone: "border-accent-border bg-accent/15 text-accent-ink",
      };
    }
    if (Math.abs(currentPoint.grad) < 0.025) {
      return {
        label: isId ? "Konvergen" : "Converged",
        detail: isId
          ? "Gradien mendekati nol, titik bobot sudah berada di dasar lembah."
          : "Gradient is near zero; parameters have settled at a minimum.",
        tone: "border-forest-ink/40 bg-forest/20 text-forest-ink",
      };
    }
    if (learningRate <= 0.04) {
      return {
        label: isId ? "Terlalu Lambat" : "Too Slow",
        detail: isId
          ? "Learning rate sangat kecil sehingga penurunan error membutuhkan banyak iterasi."
          : "Small learning rate slows progress down the loss slope.",
        tone: "border-subtle bg-elevated text-ink",
      };
    }
    if (learningRate >= 0.9) {
      return {
        label: isId ? "Osilasi Tinggi" : "High Oscillation",
        detail: isId
          ? "Titik memantul bolak-balik melewati dasar lembah karena learning rate tinggi."
          : "Parameters bounce across the valley floor due to high step size.",
        tone: "border-subtle bg-elevated text-ink",
      };
    }
    return {
      label: isId ? "Konvergen Halus" : "Smooth Convergence",
      detail: isId
        ? "Ukuran langkah seimbang untuk menuruni kurva kerugian secara stabil."
        : "Balanced step size descending steadily along the loss slope.",
      tone: "border-forest-ink/40 bg-forest/20 text-forest-ink",
    };
  }, [currentPoint, history, learningRate, isId]);

  return (
    <div className="space-y-5">
      {/* Mode selector and status */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label={isId ? "Pilih bentuk kurva kerugian" : "Select loss curve shape"}
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            aria-pressed={curveMode === "quadratic"}
            onClick={() => {
              setCurveMode("quadratic");
              resetSimulation("quadratic", initialW);
            }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors min-h-[36px] ${
              curveMode === "quadratic"
                ? "border-accent-border bg-accent text-white font-semibold"
                : "border-subtle bg-surface text-ink-muted hover:text-ink"
            }`}
          >
            {isId ? "Kurva Kuadratik: L(w) = (w - 2)^2 + 1" : "Quadratic Curve: L(w) = (w - 2)^2 + 1"}
          </button>
          <button
            type="button"
            aria-pressed={curveMode === "nonconvex"}
            onClick={() => {
              setCurveMode("nonconvex");
              resetSimulation("nonconvex", initialW);
            }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors min-h-[36px] ${
              curveMode === "nonconvex"
                ? "border-accent-border bg-accent text-white font-semibold"
                : "border-subtle bg-surface text-ink-muted hover:text-ink"
            }`}
          >
            {isId ? "Kurva Non-Konveks (Local Minimum)" : "Non-Convex Curve (Local Minimum)"}
          </button>
        </div>

        <span
          className={`inline-flex items-center self-start rounded-lg border px-3 py-1 text-xs font-semibold ${statusInfo.tone}`}
        >
          Status: {statusInfo.label}
        </span>
      </div>

      {/* Main grid: SVG Plot + Controls */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-subtle bg-canvas p-4 lg:col-span-8">
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            role="img"
            aria-label="Grafik penurunan kurva kerugian Gradient Descent"
            className="h-auto w-full select-none"
          >
            {/* Axis lines */}
            <line
              x1={PAD_L}
              y1={SVG_H - PAD_B}
              x2={SVG_W - PAD_R}
              y2={SVG_H - PAD_B}
              stroke="var(--border-subtle)"
              strokeWidth={1}
            />
            <line
              x1={PAD_L}
              y1={PAD_T}
              x2={PAD_L}
              y2={SVG_H - PAD_B}
              stroke="var(--border-subtle)"
              strokeWidth={1}
            />

            {/* Axis labels */}
            <text x={SVG_W / 2} y={SVG_H - 8} textAnchor="middle" fill="var(--fg-muted)" fontSize={11}>
              {isId ? "Parameter Bobot (w)" : "Weight Parameter (w)"}
            </text>
            <text
              x={14}
              y={SVG_H / 2}
              textAnchor="middle"
              fill="var(--fg-muted)"
              fontSize={11}
              transform={`rotate(-90 14 ${SVG_H / 2})`}
            >
              Loss L(w)
            </text>

            {/* Loss curve */}
            <path d={curvePath} fill="none" stroke="#6366f1" strokeWidth={2.5} />

            {/* Step trajectory */}
            {history.length > 1 && (
              <polyline
                fill="none"
                stroke="#f59e0b"
                strokeWidth={1.6}
                strokeDasharray="4 3"
                points={history.map((pt) => `${toSvgX(pt.w)},${toSvgY(pt.loss)}`).join(" ")}
              />
            )}

            {history.slice(0, -1).map((pt, idx) => (
              <circle
                key={`${idx}-${pt.w.toFixed(3)}`}
                cx={toSvgX(pt.w)}
                cy={toSvgY(pt.loss)}
                r={3}
                fill="#f59e0b"
                opacity={0.65}
              />
            ))}

            {/* Current active point */}
            <circle
              cx={toSvgX(currentPoint.w)}
              cy={toSvgY(currentPoint.loss)}
              r={6.5}
              fill="var(--accent-primary)"
              stroke="var(--fg-primary)"
              strokeWidth={2}
            />
          </svg>

          <p className="mt-2 text-xs text-ink-secondary">{statusInfo.detail}</p>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl border border-subtle bg-surface p-4 lg:col-span-4">
          <div className="space-y-4">
            {/* Learning Rate Slider */}
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="gd-lr-slider" className="font-medium text-ink-secondary">
                  Learning Rate (eta)
                </label>
                <span className="font-mono font-semibold tabular-nums text-ink">
                  {learningRate.toFixed(2)}
                </span>
              </div>
              <input
                id="gd-lr-slider"
                type="range"
                min={0.01}
                max={1.15}
                step={0.01}
                value={learningRate}
                onChange={(e) => setLearningRate(parseFloat(e.target.value))}
                className="mt-2 w-full accent-accent"
              />
              <div className="mt-1 flex justify-between text-[11px] text-ink-muted">
                <span>{isId ? "0.01 (Pelan)" : "0.01 (Slow)"}</span>
                <span>{isId ? "1.15 (Agresif)" : "1.15 (Aggressive)"}</span>
              </div>
            </div>

            {/* Initial Position Slider */}
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="gd-w0-slider" className="font-medium text-ink-secondary">
                  {isId ? "Posisi Awal (w0)" : "Initial Position (w0)"}
                </label>
                <span className="font-mono font-semibold tabular-nums text-ink">
                  {initialW.toFixed(1)}
                </span>
              </div>
              <input
                id="gd-w0-slider"
                type="range"
                min={-3.5}
                max={4.8}
                step={0.1}
                value={initialW}
                onChange={(e) => {
                  const nextW = parseFloat(e.target.value);
                  setInitialW(nextW);
                  resetSimulation(curveMode, nextW);
                }}
                className="mt-2 w-full accent-accent"
              />
            </div>

            {/* Live Telemetry */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="rounded-lg border border-subtle bg-canvas p-2.5">
                <div className="text-[11px] text-ink-muted">{isId ? "Langkah" : "Steps"}</div>
                <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-ink">
                  {stepCount}
                </div>
              </div>
              <div className="rounded-lg border border-subtle bg-canvas p-2.5">
                <div className="text-[11px] text-ink-muted">{isId ? "Gradien dL/dw" : "Gradient dL/dw"}</div>
                <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-ink">
                  {Number.isFinite(currentPoint.grad) ? currentPoint.grad.toFixed(3) : isId ? "Tak hingga" : "Infinity"}
                </div>
              </div>
              <div className="rounded-lg border border-subtle bg-canvas p-2.5">
                <div className="text-[11px] text-ink-muted">{isId ? "Posisi w" : "Weight w"}</div>
                <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-ink">
                  {Number.isFinite(currentPoint.w) ? currentPoint.w.toFixed(3) : isId ? "Divergen" : "Diverged"}
                </div>
              </div>
              <div className="rounded-lg border border-subtle bg-canvas p-2.5">
                <div className="text-[11px] text-ink-muted">{isId ? "Nilai Loss L(w)" : "Loss L(w)"}</div>
                <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-ink">
                  {Number.isFinite(currentPoint.loss) ? currentPoint.loss.toFixed(3) : isId ? "Divergen" : "Diverged"}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={stepOnce}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-subtle bg-elevated px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-elevated min-h-[40px]"
            >
              <StepForward className="h-3.5 w-3.5" />
              <span>{isId ? "Jalankan 1 Langkah" : "Step 1"}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-white transition-colors hover:opacity-90 min-h-[40px]"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? (isId ? "Jeda" : "Pause") : isId ? "Putar Otomatis" : "Auto Play"}</span>
            </button>
            <button
              type="button"
              onClick={() => resetSimulation()}
              aria-label={isId ? "Reset simulasi" : "Reset simulation"}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-subtle bg-canvas px-3 py-2 text-xs font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink min-h-[40px]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
