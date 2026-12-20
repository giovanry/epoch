"use client";

import React, { useMemo, useState } from "react";
import { MarkdownMath } from "@/components/reading/MarkdownMath";

const SAMPLE_POINTS_2D: [number, number][] = [
  [-2.6, -1.5], [-2.1, -1.2], [-1.7, -0.9], [-1.5, -1.3], [-1.1, -0.5],
  [-0.8, -0.9], [-0.4, -0.2], [0.0, 0.3], [0.3, -0.1], [0.7, 0.6],
  [1.0, 0.4], [1.4, 1.0], [1.7, 0.7], [2.1, 1.4], [2.5, 1.1],
  [-1.9, -0.6], [-0.5, 0.2], [0.9, 0.9], [1.8, 1.5], [-0.2, -0.6],
];

function deterministicDistanceStats(dim: number) {
  let seed = dim * 997 + 13;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const nPts = 28;
  const pts: number[][] = Array.from({ length: nPts }, () =>
    Array.from({ length: dim }, () => next())
  );
  let minD = Infinity;
  let maxD = 0;
  for (let i = 0; i < nPts; i++) {
    for (let j = i + 1; j < nPts; j++) {
      let sq = 0;
      for (let k = 0; k < dim; k++) {
        const diff = pts[i][k] - pts[j][k];
        sq += diff * diff;
      }
      const d = Math.sqrt(sq);
      if (d < minD) minD = d;
      if (d > maxD) maxD = d;
    }
  }
  const contrast = minD > 0 ? (maxD - minD) / minD : 0;
  return { minD, maxD, contrast };
}

/** Dual-tab lab exploring Curse of Dimensionality distance concentration and 2D PCA axis variance. */
export const DimensionalityPcaLab: React.FC = () => {
  const [tab, setTab] = useState<"curse" | "pca">("pca");
  const [dim, setDim] = useState(10);
  const [angleDeg, setAngleDeg] = useState(28);

  const curseCurve = useMemo(
    () => [1, 2, 5, 10, 20, 40, 60, 80, 100].map((d) => ({ d, ...deterministicDistanceStats(d) })),
    []
  );
  const activeStats = useMemo(() => deterministicDistanceStats(dim), [dim]);

  const pcaInfo = useMemo(() => {
    const rad = (angleDeg * Math.PI) / 180;
    const ux = Math.cos(rad);
    const uy = Math.sin(rad);
    const meanX = SAMPLE_POINTS_2D.reduce((s, p) => s + p[0], 0) / SAMPLE_POINTS_2D.length;
    const meanY = SAMPLE_POINTS_2D.reduce((s, p) => s + p[1], 0) / SAMPLE_POINTS_2D.length;
    const centered = SAMPLE_POINTS_2D.map(([x, y]) => [x - meanX, y - meanY] as [number, number]);

    const totalVar = centered.reduce((s, [x, y]) => s + x * x + y * y, 0) / centered.length;
    const proj = centered.map(([x, y]) => {
      const t = x * ux + y * uy;
      return { x, y, px: t * ux, py: t * uy, t };
    });
    const explainedVar = proj.reduce((s, p) => s + p.t * p.t, 0) / proj.length;

    const covXX = centered.reduce((s, [x]) => s + x * x, 0) / centered.length;
    const covYY = centered.reduce((s, [, y]) => s + y * y, 0) / centered.length;
    const covXY = centered.reduce((s, [x, y]) => s + x * y, 0) / centered.length;
    const optDeg = Math.round(((0.5 * Math.atan2(2 * covXY, covXX - covYY)) * 180) / Math.PI);

    return {
      ux,
      uy,
      proj,
      ratio: totalVar > 0 ? (explainedVar / totalVar) * 100 : 0,
      optDeg: optDeg < 0 ? optDeg + 180 : optDeg,
    };
  }, [angleDeg]);

  return (
    <div className="epoch-card space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-subtle pb-4">
        <div>
          <p className="epoch-meta-tag text-forest-ink">Simulator 03 · Aljabar Linear & Reduksi Dimensi</p>
          <h3 className="font-serif text-[24px] font-normal text-ink">
            Curse of Dimensionality &amp; PCA Projection
          </h3>
        </div>
        <div className="flex gap-1.5">
          {(
            [
              ["curse", "Curse of Dimensionality"],
              ["pca", "PCA Interaktif"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`min-h-[38px] rounded-[8px] border px-3 text-[12px] font-medium ${
                tab === id
                  ? "border-accent-border bg-accent text-white"
                  : "border-subtle bg-canvas text-ink-secondary hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "curse" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <label htmlFor="cod-dim" className="flex justify-between font-mono text-[12px] text-ink">
              <span>Dimensi ruang (d)</span>
              <span>{dim}</span>
            </label>
            <input
              id="cod-dim"
              type="range"
              min={1}
              max={100}
              value={dim}
              onChange={(e) => setDim(Number(e.target.value))}
              className="w-full accent-[#C0512F]"
            />
            <div className="rounded-[12px] border border-subtle bg-canvas p-3.5 text-[13px]">
              <MarkdownMath
                content={`$$\\frac{d_{\\max} - d_{\\min}}{d_{\\min}} = \\frac{${activeStats.maxD.toFixed(
                  2
                )} - ${activeStats.minD.toFixed(2)}}{${activeStats.minD.toFixed(
                  2
                )}} = ${activeStats.contrast.toFixed(2)}$$`}
              />
              <p className="mt-2 text-[12px] text-ink-secondary">
                Saat dimensi naik, rasio jarak terjauh terhadap terdekat menyusut mendekati 0 sehingga tetangga terdekat menjadi sulit dibedakan.
              </p>
            </div>
          </div>
          <div className="rounded-[12px] border border-subtle bg-canvas p-4 lg:col-span-8">
            <svg viewBox="0 0 460 190" className="w-full h-48" role="img" aria-label="Kurva konsentrasi jarak">
              {(() => {
                const maxC = Math.max(...curseCurve.map((c) => c.contrast), 1);
                const pts = curseCurve
                  .map((c) => `${24 + (c.d / 100) * 412},${162 - (c.contrast / maxC) * 136}`)
                  .join(" ");
                const curX = 24 + (dim / 100) * 412;
                const curY = 162 - (Math.min(activeStats.contrast, maxC) / maxC) * 136;
                return (
                  <>
                    <line x1={24} y1={162} x2={436} y2={162} stroke="currentColor" opacity={0.25} />
                    <line x1={24} y1={24} x2={24} y2={162} stroke="currentColor" opacity={0.25} />
                    <polyline fill="none" stroke="#2F5B4F" strokeWidth="2.5" points={pts} />
                    <circle cx={curX} cy={curY} r={5} fill="#C0512F" />
                    <text x={curX} y={Math.max(18, curY - 10)} textAnchor="middle" fontSize="11" fill="#C0512F">
                      d={dim}
                    </text>
                  </>
                );
              })()}
            </svg>
            <p className="font-mono text-[11px] text-ink-muted">
              Sumbu X: dimensi d (1 sampai 100) | Sumbu Y: kontras jarak relatif
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <label htmlFor="pca-angle" className="flex justify-between font-mono text-[12px] text-ink">
              <span>Sudut sumbu proyeksi</span>
              <span>{angleDeg} deg</span>
            </label>
            <input
              id="pca-angle"
              type="range"
              min={0}
              max={180}
              value={angleDeg}
              onChange={(e) => setAngleDeg(Number(e.target.value))}
              className="w-full accent-[#C0512F]"
            />
            <button
              type="button"
              onClick={() => setAngleDeg(pcaInfo.optDeg)}
              className="epoch-btn-primary w-full text-[13px]"
            >
              Cari Sumbu PCA Optimal ({pcaInfo.optDeg} deg)
            </button>
            <div className="rounded-[12px] border border-subtle bg-canvas p-3.5 text-[13px]">
              <MarkdownMath
                content={`$$\\text{Explained Variance} = ${pcaInfo.ratio.toFixed(1)}\\%$$`}
              />
              <a
                href="https://www.youtube.com/watch?v=nvJquB3Wtd0"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block font-mono text-[11px] text-ink-muted hover:text-accent-ink"
              >
                Referensi: @InferML (PCA)
              </a>
            </div>
          </div>
          <div className="rounded-[12px] border border-subtle bg-canvas p-4 lg:col-span-8">
            <svg viewBox="-3.2 -2.2 6.4 4.4" className="w-full h-56" role="img" aria-label="Proyeksi PCA 2D">
              <line
                x1={-3 * pcaInfo.ux}
                y1={3 * pcaInfo.uy}
                x2={3 * pcaInfo.ux}
                y2={-3 * pcaInfo.uy}
                stroke="#C0512F"
                strokeWidth="0.06"
              />
              {pcaInfo.proj.map((p, idx) => (
                <g key={idx}>
                  <line
                    x1={p.x}
                    y1={-p.y}
                    x2={p.px}
                    y2={-p.py}
                    stroke="#8A817A"
                    strokeWidth="0.025"
                    strokeDasharray="0.08 0.06"
                  />
                  <circle cx={p.px} cy={-p.py} r={0.075} fill="#C0512F" />
                  <circle cx={p.x} cy={-p.y} r={0.095} fill="#2F5B4F" />
                </g>
              ))}
            </svg>
          </div>
        </div>
      )}
    </div>
  );
};
