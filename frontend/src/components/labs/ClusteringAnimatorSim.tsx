"use client";

import React, { useMemo, useState } from "react";
import { ResetMark as RotateCcw, StepMark as StepForward } from "@/lib/icons";

type ClusterShape = "blobs" | "moons" | "circles";
type ClusterAlgo = "kmeans" | "dbscan";

interface Point2D {
  x: number;
  y: number;
}

const CLUSTER_COLORS = ["#10b981", "#f59e0b", "#6366f1", "#ec4899", "#06b6d4"];

function generateClusterDataset(shape: ClusterShape): Point2D[] {
  const pts: Point2D[] = [];
  if (shape === "blobs") {
    const centers = [
      { cx: -0.5, cy: 0.45 },
      { cx: 0.55, cy: 0.4 },
      { cx: 0.0, cy: -0.55 },
    ];
    centers.forEach((c, ci) => {
      for (let i = 0; i < 14; i++) {
        pts.push({
          x: c.cx + Math.sin(i * 2.1 + ci) * 0.22,
          y: c.cy + Math.cos(i * 1.7 + ci) * 0.22,
        });
      }
    });
    return pts;
  }
  if (shape === "moons") {
    for (let i = 0; i < 20; i++) {
      const a = (i / 19) * Math.PI;
      pts.push({
        x: Math.cos(a) * 0.55 - 0.25,
        y: Math.sin(a) * 0.55 - 0.1,
      });
      pts.push({
        x: 0.35 - Math.cos(a) * 0.55,
        y: 0.2 - Math.sin(a) * 0.55,
      });
    }
    return pts;
  }
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    pts.push({ x: Math.cos(a) * 0.3, y: Math.sin(a) * 0.3 });
  }
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    pts.push({ x: Math.cos(a) * 0.78, y: Math.sin(a) * 0.78 });
  }
  return pts;
}

function initCentroids(k: number): Point2D[] {
  return Array.from({ length: k }, (_, i) => {
    const angle = (i / k) * Math.PI * 2 + 0.4;
    return { x: Math.cos(angle) * 0.5, y: Math.sin(angle) * 0.5 };
  });
}

function runDbscan(points: Point2D[], eps: number, minSamples: number): number[] {
  const labels = Array(points.length).fill(-2) as number[]; // -2 unvisited, -1 noise
  let clusterId = 0;

  const regionQuery = (idx: number) => {
    const res: number[] = [];
    for (let j = 0; j < points.length; j++) {
      const d = Math.hypot(points[idx].x - points[j].x, points[idx].y - points[j].y);
      if (d <= eps) res.push(j);
    }
    return res;
  };

  for (let i = 0; i < points.length; i++) {
    if (labels[i] !== -2) continue;
    const neighbors = regionQuery(i);
    if (neighbors.length < minSamples) {
      labels[i] = -1;
      continue;
    }
    labels[i] = clusterId;
    const queue = [...neighbors];
    while (queue.length > 0) {
      const q = queue.shift()!;
      if (labels[q] === -1) labels[q] = clusterId;
      if (labels[q] !== -2) continue;
      labels[q] = clusterId;
      const qNeighbors = regionQuery(q);
      if (qNeighbors.length >= minSamples) {
        queue.push(...qNeighbors);
      }
    }
    clusterId += 1;
  }
  return labels;
}

export const ClusteringAnimatorSim: React.FC = () => {
  const [shape, setShape] = useState<ClusterShape>("moons");
  const [algo, setAlgo] = useState<ClusterAlgo>("kmeans");
  const [kCount, setKCount] = useState<number>(2);
  const [centroids, setCentroids] = useState<Point2D[]>(() => initCentroids(2));
  const [kmeansStep, setKmeansStep] = useState<number>(0);

  const [eps, setEps] = useState<number>(0.26);
  const [minSamples, setMinSamples] = useState<number>(3);

  const points = useMemo(() => generateClusterDataset(shape), [shape]);

  const kmeansAssignments = useMemo(() => {
    return points.map((p) => {
      let best = 0;
      let bestDist = Infinity;
      centroids.forEach((c, ci) => {
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        if (d < bestDist) {
          bestDist = d;
          best = ci;
        }
      });
      return best;
    });
  }, [points, centroids]);

  const dbscanLabels = useMemo(
    () => runDbscan(points, eps, minSamples),
    [points, eps, minSamples]
  );

  const stepKmeans = () => {
    const nextCentroids = centroids.map((c, ci) => {
      const members = points.filter((_, pi) => kmeansAssignments[pi] === ci);
      if (members.length === 0) return c;
      const mx = members.reduce((s, m) => s + m.x, 0) / members.length;
      const my = members.reduce((s, m) => s + m.y, 0) / members.length;
      return { x: mx, y: my };
    });
    setCentroids(nextCentroids);
    setKmeansStep((s) => s + 1);
  };

  const resetKmeans = (nextK: number = kCount) => {
    setCentroids(initCentroids(nextK));
    setKmeansStep(0);
  };

  const activeLabels = algo === "kmeans" ? kmeansAssignments : dbscanLabels;
  const dbscanClusterCount = useMemo(
    () => new Set(dbscanLabels.filter((l) => l >= 0)).size,
    [dbscanLabels]
  );
  const noiseCount = useMemo(
    () => dbscanLabels.filter((l) => l === -1).length,
    [dbscanLabels]
  );

  const svgSize = 330;
  const toCoord = (v: number, invert = false) =>
    ((invert ? 1 - v : v + 1) / 2) * svgSize;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label="Pilih bentuk data klaster" className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "blobs", label: "Blobs" },
              { id: "moons", label: "Two Moons" },
              { id: "circles", label: "Concentric Circles" },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={shape === s.id}
              onClick={() => {
                setShape(s.id);
                resetKmeans(kCount);
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium min-h-[34px] ${
                shape === s.id
                  ? "border-accent-border bg-accent text-white font-semibold"
                  : "border-subtle bg-canvas text-ink-muted hover:text-ink"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div role="group" aria-label="Pilih algoritma clustering" className="flex gap-1.5">
          <button
            type="button"
            aria-pressed={algo === "kmeans"}
            onClick={() => setAlgo("kmeans")}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium min-h-[34px] ${
              algo === "kmeans"
                ? "border-accent-border bg-accent/15 text-ink"
                : "border-subtle bg-canvas text-ink-muted"
            }`}
          >
            K-Means (Centroid)
          </button>
          <button
            type="button"
            aria-pressed={algo === "dbscan"}
            onClick={() => setAlgo("dbscan")}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium min-h-[34px] ${
              algo === "dbscan"
                ? "border-accent-border bg-accent/15 text-ink"
                : "border-subtle bg-canvas text-ink-muted"
            }`}
          >
            DBSCAN (Kepadatan)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex justify-center rounded-xl border border-subtle bg-canvas p-4 lg:col-span-6">
          <svg
            viewBox={`0 0 ${svgSize} ${svgSize}`}
            className="w-full max-w-[330px] rounded-lg border border-subtle bg-canvas select-none"
          >
            {points.map((pt, idx) => {
              const lbl = activeLabels[idx];
              const color =
                lbl === -1
                  ? "#71717a"
                  : CLUSTER_COLORS[lbl % CLUSTER_COLORS.length];
              return (
                <circle
                  key={idx}
                  cx={toCoord(pt.x)}
                  cy={toCoord(pt.y, true)}
                  r={4.8}
                  fill={color}
                  stroke="var(--bg-canvas)"
                  strokeWidth={1.3}
                />
              );
            })}

            {algo === "kmeans" &&
              centroids.map((c, ci) => (
                <g key={`cent-${ci}`}>
                  <circle
                    cx={toCoord(c.x)}
                    cy={toCoord(c.y, true)}
                    r={9}
                    fill="none"
                    stroke={CLUSTER_COLORS[ci % CLUSTER_COLORS.length]}
                    strokeWidth={2.2}
                  />
                  <circle
                    cx={toCoord(c.x)}
                    cy={toCoord(c.y, true)}
                    r={3.5}
                    fill="var(--fg-primary)"
                  />
                </g>
              ))}
          </svg>
        </div>

        <div className="space-y-4 rounded-xl border border-subtle bg-surface p-4 lg:col-span-6">
          {algo === "kmeans" ? (
            <>
              <div>
                <div className="flex justify-between text-xs">
                  <label htmlFor="km-k" className="font-medium text-ink-secondary">
                    Jumlah Klaster (K)
                  </label>
                  <span className="font-mono font-semibold text-ink">{kCount}</span>
                </div>
                <input
                  id="km-k"
                  type="range"
                  min={2}
                  max={5}
                  step={1}
                  value={kCount}
                  onChange={(e) => {
                    const nextK = parseInt(e.target.value, 10);
                    setKCount(nextK);
                    resetKmeans(nextK);
                  }}
                  className="mt-2 w-full accent-accent"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={stepKmeans}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 min-h-[38px]"
                >
                  <StepForward className="h-3.5 w-3.5" />
                  <span>Geser Centroid 1 Langkah ({kmeansStep})</span>
                </button>
                <button
                  type="button"
                  onClick={() => resetKmeans()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-subtle bg-canvas px-3 py-2 text-xs font-medium text-ink-secondary hover:bg-elevated min-h-[38px]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>

              <p className="text-xs leading-relaxed text-ink-secondary">
                K-Means mempartisi ruang dengan batas linear terhadap pusat centroid, sehingga kesulitan memisahkan bentuk bulan sabit atau lingkaran konsentris.
              </p>
            </>
          ) : (
            <>
              <div>
                <div className="flex justify-between text-xs">
                  <label htmlFor="db-eps" className="font-medium text-ink-secondary">
                    Radius Tetangga (eps)
                  </label>
                  <span className="font-mono font-semibold text-ink">{eps.toFixed(2)}</span>
                </div>
                <input
                  id="db-eps"
                  type="range"
                  min={0.1}
                  max={0.6}
                  step={0.02}
                  value={eps}
                  onChange={(e) => setEps(parseFloat(e.target.value))}
                  className="mt-2 w-full accent-accent"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <label htmlFor="db-min" className="font-medium text-ink-secondary">
                    Minimum Titik (min_samples)
                  </label>
                  <span className="font-mono font-semibold text-ink">{minSamples}</span>
                </div>
                <input
                  id="db-min"
                  type="range"
                  min={2}
                  max={8}
                  step={1}
                  value={minSamples}
                  onChange={(e) => setMinSamples(parseInt(e.target.value, 10))}
                  className="mt-2 w-full accent-accent"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-lg border border-subtle bg-canvas p-3">
                  <div className="text-[11px] text-ink-muted">Klaster Ditemukan</div>
                  <div className="mt-0.5 font-mono text-base font-bold text-forest-ink">
                    {dbscanClusterCount}
                  </div>
                </div>
                <div className="rounded-lg border border-subtle bg-canvas p-3">
                  <div className="text-[11px] text-ink-muted">Titik Noise (-1)</div>
                  <div className="mt-0.5 font-mono text-base font-bold text-ink-secondary">
                    {noiseCount}
                  </div>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-ink-secondary">
                DBSCAN mengikuti kepadatan titik bertetangga sehingga mampu menemukan klaster melengkung tanpa harus menentukan jumlah klaster di awal.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
