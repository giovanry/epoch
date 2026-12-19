"use client";

import React, { useMemo, useState } from "react";
import { AxisFitMark } from "@/lib/icons";

interface Pt2D {
  x: number;
  y: number;
}

function generateCorrelatedPoints(): Pt2D[] {
  const pts: Pt2D[] = [];
  for (let i = 0; i < 34; i++) {
    const t = -0.82 + (i / 33) * 1.64;
    const spread = Math.sin(i * 3.7) * 0.18;
    // Rotate roughly 33 degrees
    const x = t * 0.84 - spread * 0.54;
    const y = t * 0.54 + spread * 0.84;
    pts.push({ x, y });
  }
  return pts;
}

export const PcaProjectionSim: React.FC = () => {
  const [angleDeg, setAngleDeg] = useState<number>(15);
  const points = useMemo(() => generateCorrelatedPoints(), []);

  const { optimalAngleDeg, totalVariance } = useMemo(() => {
    const mx = points.reduce((s, p) => s + p.x, 0) / points.length;
    const my = points.reduce((s, p) => s + p.y, 0) / points.length;
    let sxx = 0;
    let syy = 0;
    let sxy = 0;
    for (const p of points) {
      const dx = p.x - mx;
      const dy = p.y - my;
      sxx += dx * dx;
      syy += dy * dy;
      sxy += dx * dy;
    }
    const rad = 0.5 * Math.atan2(2 * sxy, sxx - syy);
    let deg = (rad * 180) / Math.PI;
    if (deg < 0) deg += 180;
    return { optimalAngleDeg: deg, totalVariance: (sxx + syy) / points.length };
  }, [points]);

  const { projections, varianceRetainedPct, reconstructionMse } = useMemo(() => {
    const theta = (angleDeg * Math.PI) / 180;
    const ux = Math.cos(theta);
    const uy = Math.sin(theta);

    const mx = points.reduce((s, p) => s + p.x, 0) / points.length;
    const my = points.reduce((s, p) => s + p.y, 0) / points.length;

    let projVar = 0;
    let reconErr = 0;
    const projs = points.map((p) => {
      const dx = p.x - mx;
      const dy = p.y - my;
      const scalar = dx * ux + dy * uy;
      const px = mx + scalar * ux;
      const py = my + scalar * uy;
      projVar += scalar * scalar;
      reconErr += (p.x - px) ** 2 + (p.y - py) ** 2;
      return { x: p.x, y: p.y, px, py };
    });

    const retained = totalVariance > 0 ? (projVar / points.length / totalVariance) * 100 : 0;
    return {
      projections: projs,
      varianceRetainedPct: Math.min(100, Math.max(0, retained)),
      reconstructionMse: reconErr / points.length,
    };
  }, [angleDeg, points, totalVariance]);

  const size = 340;
  const toX = (x: number) => ((x + 1.1) / 2.2) * size;
  const toY = (y: number) => ((1.1 - y) / 2.2) * size;

  const theta = (angleDeg * Math.PI) / 180;
  const ux = Math.cos(theta);
  const uy = Math.sin(theta);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="flex justify-center rounded-xl border border-subtle bg-canvas p-4 lg:col-span-6">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full max-w-[340px] rounded-lg border border-subtle bg-canvas select-none"
        >
          <line x1={toX(-1)} y1={toY(0)} x2={toX(1)} y2={toY(0)} stroke="var(--border-subtle)" strokeWidth={1} />
          <line x1={toX(0)} y1={toY(-1)} x2={toX(0)} y2={toY(1)} stroke="var(--border-subtle)" strokeWidth={1} />

          {/* Orthogonal drop lines */}
          {projections.map((p, idx) => (
            <line
              key={`drop-${idx}`}
              x1={toX(p.x)}
              y1={toY(p.y)}
              x2={toX(p.px)}
              y2={toY(p.py)}
              stroke="var(--fg-muted)"
              strokeWidth={1}
              strokeDasharray="3 2"
            />
          ))}

          {/* Projection axis */}
          <line
            x1={toX(-1.05 * ux)}
            y1={toY(-1.05 * uy)}
            x2={toX(1.05 * ux)}
            y2={toY(1.05 * uy)}
            stroke="var(--accent-primary)"
            strokeWidth={2.2}
          />

          {/* Original points */}
          {projections.map((p, idx) => (
            <g key={`pt-${idx}`}>
              <circle cx={toX(p.x)} cy={toY(p.y)} r={4} fill="#38bdf8" />
              <circle cx={toX(p.px)} cy={toY(p.py)} r={3} fill="var(--accent-primary)" />
            </g>
          ))}
        </svg>
      </div>

      <div className="space-y-4 rounded-xl border border-subtle bg-surface p-4 lg:col-span-6">
        <div>
          <div className="flex justify-between text-xs">
            <label htmlFor="pca-angle" className="font-medium text-ink-secondary">
              Sudut Garis Proyeksi (theta)
            </label>
            <span className="font-mono font-semibold text-ink">{angleDeg.toFixed(1)} deg</span>
          </div>
          <input
            id="pca-angle"
            type="range"
            min={0}
            max={180}
            step={0.5}
            value={angleDeg}
            onChange={(e) => setAngleDeg(parseFloat(e.target.value))}
            className="mt-2 w-full accent-accent"
          />
        </div>

        <button
          type="button"
          onClick={() => setAngleDeg(Number(optimalAngleDeg.toFixed(1)))}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:opacity-90 min-h-[40px]"
        >
          <AxisFitMark className="h-3.5 w-3.5" />
          <span>Temukan PC1 Otomatis ({optimalAngleDeg.toFixed(1)} deg)</span>
        </button>

        <div className="space-y-3 pt-1">
          <div className="rounded-lg border border-subtle bg-canvas p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-ink-muted">Variansi Dipertahankan (Variance Retained)</span>
              <span className="font-mono font-bold text-forest-ink">
                {varianceRetainedPct.toFixed(1)}%
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-150"
                style={{ width: `${varianceRetainedPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-lg border border-subtle bg-canvas p-3">
            <div className="text-[11px] text-ink-muted">Galat Rekonstruksi (MSE Tegak Lurus)</div>
            <div className="mt-0.5 font-mono text-base font-bold text-ink">
              {reconstructionMse.toFixed(4)}
            </div>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-ink-secondary">
          Komponen Utama Pertama (PC1) adalah arah garis yang memaksimalkan sebaran proyeksi sekaligus meminimalkan jarak proyeksi tegak lurus titik ke garis.
        </p>
      </div>
    </div>
  );
};
