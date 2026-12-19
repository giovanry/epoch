"use client";

import React, { useMemo, useState } from "react";
import { AxisFitMark, ResetMark as RotateCcw } from "@/lib/icons";

interface Point2D {
  x: number;
  y: number;
}

const INITIAL_POINTS: Point2D[] = [
  { x: 1.0, y: 2.1 },
  { x: 2.2, y: 3.3 },
  { x: 3.4, y: 4.1 },
  { x: 4.5, y: 5.8 },
  { x: 5.8, y: 6.4 },
  { x: 6.9, y: 7.9 },
];

export const ManualLineFitSim: React.FC = () => {
  const [points, setPoints] = useState<Point2D[]>(INITIAL_POINTS);
  const [slopeM, setSlopeM] = useState<number>(0.6);
  const [interceptB, setInterceptB] = useState<number>(2.0);

  const mse = useMemo(() => {
    if (points.length === 0) return 0;
    const sumSq = points.reduce((acc, p) => {
      const pred = slopeM * p.x + interceptB;
      const err = p.y - pred;
      return acc + err * err;
    }, 0);
    return sumSq / points.length;
  }, [points, slopeM, interceptB]);

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (points.length >= 12) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Number((((e.clientX - rect.left) / rect.width) * 8).toFixed(2));
    const y = Number(((1 - (e.clientY - rect.top) / rect.height) * 10).toFixed(2));
    setPoints((prev) => [...prev, { x, y }]);
  };

  const handleFitBestLine = () => {
    if (points.length < 2) return;
    const n = points.length;
    const meanX = points.reduce((s, p) => s + p.x, 0) / n;
    const meanY = points.reduce((s, p) => s + p.y, 0) / n;
    let num = 0;
    let den = 0;
    for (const p of points) {
      num += (p.x - meanX) * (p.y - meanY);
      den += (p.x - meanX) * (p.x - meanX);
    }
    const bestM = den > 1e-6 ? num / den : 0;
    const bestB = meanY - bestM * meanX;
    setSlopeM(Number(Math.min(2.5, Math.max(-2.5, bestM)).toFixed(2)));
    setInterceptB(Number(Math.min(8, Math.max(-2, bestB)).toFixed(2)));
  };

  const toSvgX = (x: number) => (x / 8) * 380;
  const toSvgY = (y: number) => 240 - (y / 10) * 240;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-ink-secondary">
          Klik kanvas untuk menambah titik ({points.length}/12), lalu geser kemiringan dan titik potong garis supaya jarak kesalahan sekecil mungkin.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleFitBestLine}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
          >
            <AxisFitMark className="h-3.5 w-3.5" /> Cari Garis Terbaik Otomatis
          </button>
          <button
            type="button"
            onClick={() => {
              setPoints(INITIAL_POINTS);
              setSlopeM(0.6);
              setInterceptB(2.0);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-subtle bg-surface px-3 py-1.5 text-xs text-ink-secondary"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-subtle bg-canvas p-3 lg:col-span-7">
          <svg
            viewBox="0 0 380 240"
            onClick={handleCanvasClick}
            className="w-full cursor-crosshair rounded-lg border border-subtle bg-surface"
            role="img"
            aria-label="Kanvas interaktif regresi linear manual"
          >
            {/* Residual vertical dotted lines */}
            {points.map((p, idx) => {
              const predY = slopeM * p.x + interceptB;
              return (
                <line
                  key={`res_${idx}`}
                  x1={toSvgX(p.x)}
                  y1={toSvgY(p.y)}
                  x2={toSvgX(p.x)}
                  y2={toSvgY(predY)}
                  stroke="#f59e0b"
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                />
              );
            })}

            {/* Regression line */}
            <line
              x1={toSvgX(0)}
              y1={toSvgY(interceptB)}
              x2={toSvgX(8)}
              y2={toSvgY(slopeM * 8 + interceptB)}
              stroke="var(--accent-primary)"
              strokeWidth={3}
            />

            {/* Data points */}
            {points.map((p, idx) => (
              <circle
                key={`pt_${idx}`}
                cx={toSvgX(p.x)}
                cy={toSvgY(p.y)}
                r={5}
                fill="#38bdf8"
                stroke="var(--bg-canvas)"
                strokeWidth={1.5}
              />
            ))}
          </svg>
        </div>

        <div className="space-y-4 rounded-xl border border-subtle bg-canvas p-4 lg:col-span-5">
          <div className="rounded-lg border border-subtle bg-surface p-3">
            <div className="text-[11px] text-ink-muted">Persamaan Garis Saat Ini</div>
            <div className="mt-1 font-mono text-sm font-bold text-accent-ink">
              y = {slopeM.toFixed(2)}x {interceptB >= 0 ? "+" : "-"} {Math.abs(interceptB).toFixed(2)}
            </div>
          </div>

          <label className="block space-y-1 text-xs text-ink-secondary">
            <span className="flex justify-between">
              <span>Kemiringan Garis (m)</span>
              <span className="font-mono font-semibold">{slopeM.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={-1.5}
              max={2.2}
              step={0.05}
              value={slopeM}
              onChange={(e) => setSlopeM(Number(e.target.value))}
              className="w-full accent-accent"
            />
          </label>

          <label className="block space-y-1 text-xs text-ink-secondary">
            <span className="flex justify-between">
              <span>Titik Potong (b)</span>
              <span className="font-mono font-semibold">{interceptB.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={-1}
              max={7}
              step={0.1}
              value={interceptB}
              onChange={(e) => setInterceptB(Number(e.target.value))}
              className="w-full accent-accent"
            />
          </label>

          <div className="rounded-lg border border-subtle bg-surface p-3">
            <div className="text-[11px] text-ink-muted">
              Rata-rata Kesalahan Kuadrat (MSE Loss)
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-forest-ink">
              {mse.toFixed(3)}
            </div>
            <p className="mt-1 text-[11px] text-ink-muted">
              Garis putus-putus kuning adalah jarak kesalahan setiap titik. Makin kecil angkanya, makin akurat prediksi garisnya.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
