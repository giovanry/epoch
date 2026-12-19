"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { PauseMark as Pause, PlayMark as Play, ResetMark as RotateCcw, StepMark as StepForward } from "@/lib/icons";
import { useTranslation } from "@/lib/i18n";

type SurfaceType = "rosenbrock" | "saddle";

interface OptimizerState {
  id: "sgd" | "momentum" | "rmsprop" | "adamw";
  label: string;
  color: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  sx: number;
  sy: number;
  trail: { x: number; y: number }[];
  convergedAtStep: number | null;
}

function evalSurface(surface: SurfaceType, x: number, y: number) {
  if (surface === "rosenbrock") {
    // Scaled Rosenbrock so typical lr values stay visually smooth
    const a = 1;
    const b = 20;
    const loss = (a - x) ** 2 + b * (y - x * x) ** 2;
    const gx = -2 * (a - x) - 4 * b * x * (y - x * x);
    const gy = 2 * b * (y - x * x);
    return { loss, gx, gy };
  }
  // Anisotropic valley with saddle tendency near origin: f(x,y) = 0.25*x^2 + 3.5*y^2
  const loss = 0.25 * x * x + 3.5 * y * y;
  const gx = 0.5 * x;
  const gy = 7.0 * y;
  return { loss, gx, gy };
}

function createInitialOptimizers(surface: SurfaceType): OptimizerState[] {
  const start = surface === "rosenbrock" ? { x: -1.2, y: 1.4 } : { x: -1.8, y: 1.1 };
  const base = [
    { id: "sgd" as const, label: "SGD", color: "#f43f5e" },
    { id: "momentum" as const, label: "SGD + Momentum", color: "#f59e0b" },
    { id: "rmsprop" as const, label: "RMSProp", color: "#06b6d4" },
    { id: "adamw" as const, label: "AdamW", color: "#10b981" },
  ];
  return base.map((b) => ({
    ...b,
    x: start.x,
    y: start.y,
    vx: 0,
    vy: 0,
    sx: 0,
    sy: 0,
    trail: [{ x: start.x, y: start.y }],
    convergedAtStep: null,
  }));
}

interface RaceState {
  stepNum: number;
  optimizers: OptimizerState[];
}

export const OptimizerRaceSim: React.FC = () => {
  const { locale } = useTranslation();
  const isId = locale === "id";
  const [surface, setSurface] = useState<SurfaceType>("rosenbrock");
  const [lr, setLr] = useState<number>(0.025);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [raceState, setRaceState] = useState<RaceState>(() => ({
    stepNum: 0,
    optimizers: createInitialOptimizers("rosenbrock"),
  }));
  const { stepNum, optimizers } = raceState;

  const bounds = useMemo(
    () =>
      surface === "rosenbrock"
        ? { minX: -1.8, maxX: 1.8, minY: -0.6, maxY: 2.2, targetX: 1, targetY: 1 }
        : { minX: -2.2, maxX: 2.2, minY: -1.5, maxY: 1.5, targetX: 0, targetY: 0 },
    [surface]
  );

  const svgW = 540;
  const svgH = 290;
  const toSvgX = (x: number) =>
    ((Math.max(bounds.minX, Math.min(bounds.maxX, x)) - bounds.minX) /
      (bounds.maxX - bounds.minX)) *
    svgW;
  const toSvgY = (y: number) =>
    svgH -
    ((Math.max(bounds.minY, Math.min(bounds.maxY, y)) - bounds.minY) /
      (bounds.maxY - bounds.minY)) *
      svgH;

  const contourGrid = useMemo(() => {
    const rects: { x: number; y: number; w: number; h: number; fill: string }[] = [];
    const cols = 32;
    const rows = 20;
    const cw = svgW / cols;
    const ch = svgH / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wx = bounds.minX + ((c + 0.5) / cols) * (bounds.maxX - bounds.minX);
        const wy = bounds.maxY - ((r + 0.5) / rows) * (bounds.maxY - bounds.minY);
        const { loss } = evalSurface(surface, wx, wy);
        const norm = Math.min(1, Math.log1p(loss) / 4.2);
        const alpha = (0.08 + (1 - norm) * 0.22).toFixed(2);
        rects.push({
          x: c * cw,
          y: r * ch,
          w: cw + 0.6,
          h: ch + 0.6,
          fill: `rgba(99, 102, 241, ${alpha})`,
        });
      }
    }
    return rects;
  }, [bounds, surface]);

  const advanceStep = useCallback(() => {
    setRaceState((prev) => {
      const nextStep = prev.stepNum + 1;
      const nextOptimizers = prev.optimizers.map((opt) => {
        if (opt.convergedAtStep !== null) return opt;
        const { gx, gy } = evalSurface(surface, opt.x, opt.y);
        const clip = (g: number) => Math.max(-15, Math.min(15, g));
        const cx = clip(gx);
        const cy = clip(gy);

        let nx = opt.x;
        let ny = opt.y;
        let nvx = opt.vx;
        let nvy = opt.vy;
        let nsx = opt.sx;
        let nsy = opt.sy;
        const eps = 1e-8;

        if (opt.id === "sgd") {
          nx = opt.x - lr * cx;
          ny = opt.y - lr * cy;
        } else if (opt.id === "momentum") {
          nvx = 0.85 * opt.vx + lr * cx;
          nvy = 0.85 * opt.vy + lr * cy;
          nx = opt.x - nvx;
          ny = opt.y - nvy;
        } else if (opt.id === "rmsprop") {
          const effLr = lr * 2.2;
          nsx = 0.9 * opt.sx + 0.1 * cx * cx;
          nsy = 0.9 * opt.sy + 0.1 * cy * cy;
          nx = opt.x - (effLr / (Math.sqrt(nsx) + eps)) * cx;
          ny = opt.y - (effLr / (Math.sqrt(nsy) + eps)) * cy;
        } else {
          const effLr = lr * 2.6;
          const b1 = 0.9;
          const b2 = 0.999;
          nvx = b1 * opt.vx + (1 - b1) * cx;
          nvy = b1 * opt.vy + (1 - b1) * cy;
          nsx = b2 * opt.sx + (1 - b2) * cx * cx;
          nsy = b2 * opt.sy + (1 - b2) * cy * cy;
          const mHatX = nvx / (1 - Math.pow(b1, nextStep));
          const mHatY = nvy / (1 - Math.pow(b1, nextStep));
          const vHatX = nsx / (1 - Math.pow(b2, nextStep));
          const vHatY = nsy / (1 - Math.pow(b2, nextStep));
          nx = opt.x * (1 - effLr * 0.01) - (effLr * mHatX) / (Math.sqrt(vHatX) + eps);
          ny = opt.y * (1 - effLr * 0.01) - (effLr * mHatY) / (Math.sqrt(vHatY) + eps);
        }

        const dist = Math.hypot(nx - bounds.targetX, ny - bounds.targetY);
        const converged = dist < 0.08 ? nextStep : null;

        return {
          ...opt,
          x: nx,
          y: ny,
          vx: nvx,
          vy: nvy,
          sx: nsx,
          sy: nsy,
          trail: [...opt.trail.slice(-120), { x: nx, y: ny }],
          convergedAtStep: converged,
        };
      });
      return { stepNum: nextStep, optimizers: nextOptimizers };
    });
  }, [surface, lr, bounds.targetX, bounds.targetY]);

  useEffect(() => {
    if (!isPlaying) return;
    const allDone = optimizers.every((o) => o.convergedAtStep !== null);
    if (allDone || stepNum >= 200) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(advanceStep, 90);
    return () => window.clearInterval(timer);
  }, [isPlaying, optimizers, stepNum, advanceStep]);

  const handleReset = (nextSurface: SurfaceType = surface) => {
    setIsPlaying(false);
    setRaceState({
      stepNum: 0,
      optimizers: createInitialOptimizers(nextSurface),
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label={isId ? "Pilih lanskap loss 2D" : "Select 2D loss landscape"}
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            aria-pressed={surface === "rosenbrock"}
            onClick={() => {
              setSurface("rosenbrock");
              handleReset("rosenbrock");
            }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium min-h-[36px] ${
              surface === "rosenbrock"
                ? "border-accent-border bg-accent text-white font-semibold"
                : "border-subtle bg-canvas text-ink-muted hover:text-ink"
            }`}
          >
            {isId ? "Lembah Rosenbrock (Melengkung)" : "Rosenbrock Valley (Curved)"}
          </button>
          <button
            type="button"
            aria-pressed={surface === "saddle"}
            onClick={() => {
              setSurface("saddle");
              handleReset("saddle");
            }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium min-h-[36px] ${
              surface === "saddle"
                ? "border-accent-border bg-accent text-white font-semibold"
                : "border-subtle bg-canvas text-ink-muted hover:text-ink"
            }`}
          >
            {isId ? "Lembah Curam Anisotropik" : "Anisotropic Steep Valley"}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={advanceStep}
            className="inline-flex items-center gap-1.5 rounded-lg border border-subtle bg-elevated px-3 py-1.5 text-xs font-medium text-ink hover:bg-elevated min-h-[36px]"
          >
            <StepForward className="h-3.5 w-3.5" />
            <span>{isId ? "1 Langkah" : "Step 1"}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 min-h-[36px]"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? (isId ? "Jeda" : "Pause") : isId ? "Mulai Balapan" : "Start Race"}</span>
          </button>
          <button
            type="button"
            onClick={() => handleReset()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-subtle bg-canvas px-3 py-1.5 text-xs font-medium text-ink-secondary hover:bg-elevated min-h-[36px]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-subtle bg-canvas p-3 lg:col-span-8">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            role="img"
            aria-label="Peta kontur balapan optimizer 2D"
            className="h-auto w-full rounded-lg bg-canvas select-none"
          >
            {contourGrid.map((cell, i) => (
              <rect
                key={i}
                x={cell.x}
                y={cell.y}
                width={cell.w}
                height={cell.h}
                fill={cell.fill}
              />
            ))}

            {/* Target minimum star */}
            <circle
              cx={toSvgX(bounds.targetX)}
              cy={toSvgY(bounds.targetY)}
              r={7}
              fill="none"
              stroke="var(--fg-primary)"
              strokeWidth={1.5}
              strokeDasharray="2 2"
            />
            <circle
              cx={toSvgX(bounds.targetX)}
              cy={toSvgY(bounds.targetY)}
              r={2.5}
              fill="var(--fg-primary)"
            />

            {optimizers.map((opt) => (
              <g key={opt.id}>
                {opt.trail.length > 1 && (
                  <polyline
                    fill="none"
                    stroke={opt.color}
                    strokeWidth={2}
                    opacity={0.85}
                    points={opt.trail
                      .map((p) => `${toSvgX(p.x).toFixed(1)},${toSvgY(p.y).toFixed(1)}`)
                      .join(" ")}
                  />
                )}
                <circle
                  cx={toSvgX(opt.x)}
                  cy={toSvgY(opt.y)}
                  r={5.5}
                  fill={opt.color}
                  stroke="var(--bg-canvas)"
                  strokeWidth={1.5}
                />
              </g>
            ))}
          </svg>
        </div>

        <div className="space-y-4 rounded-xl border border-subtle bg-surface p-4 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="opt-lr-slider" className="font-medium text-ink-secondary">
                {isId ? "Learning Rate Dasar" : "Base Learning Rate"}
              </label>
              <span className="font-mono font-semibold tabular-nums text-ink">
                {lr.toFixed(3)}
              </span>
            </div>
            <input
              id="opt-lr-slider"
              type="range"
              min={0.005}
              max={0.08}
              step={0.005}
              value={lr}
              onChange={(e) => setLr(parseFloat(e.target.value))}
              className="mt-2 w-full accent-accent"
            />
          </div>

          <div className="text-xs text-ink-muted">
            {isId ? "Iterasi saat ini:" : "Current step:"}{" "}
            <strong className="font-mono text-ink">{stepNum}</strong>
          </div>

          <div className="space-y-2">
            {optimizers.map((opt) => {
              const dist = Math.hypot(opt.x - bounds.targetX, opt.y - bounds.targetY);
              return (
                <div
                  key={opt.id}
                  className="flex items-center justify-between rounded-lg border border-subtle bg-canvas px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: opt.color }}
                    />
                    <span className="font-medium text-ink-secondary">{opt.label}</span>
                  </div>
                  <span className="font-mono text-[11px] text-ink-secondary">
                    {opt.convergedAtStep !== null
                      ? isId
                        ? `Tiba di langkah ${opt.convergedAtStep}`
                        : `Converged at step ${opt.convergedAtStep}`
                      : isId
                      ? `Jarak ${dist.toFixed(2)}`
                      : `Dist ${dist.toFixed(2)}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
