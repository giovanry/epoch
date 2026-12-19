"use client";

import React, { useMemo, useState } from "react";
import { ResetMark as RotateCcw } from "@/lib/icons";

type DatasetPattern = "linear" | "circle" | "xor" | "spiral";
type ModelKind = "knn" | "tree" | "svm_rbf" | "mlp";

interface DataPoint {
  x: number;
  y: number;
  label: 0 | 1;
}

function generatePattern(pattern: DatasetPattern): DataPoint[] {
  const pts: DataPoint[] = [];
  if (pattern === "linear") {
    for (let i = 0; i < 36; i++) {
      const x = -0.85 + ((i % 6) / 5) * 1.7 + Math.sin(i * 1.7) * 0.08;
      const y = -0.85 + (Math.floor(i / 6) / 5) * 1.7 + Math.cos(i * 2.1) * 0.08;
      pts.push({ x, y, label: x + y > 0.08 ? 1 : 0 });
    }
    return pts;
  }
  if (pattern === "circle") {
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const r = 0.25 + (i % 3) * 0.07;
      pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, label: 1 });
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r = 0.68 + (i % 3) * 0.06;
      pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, label: 0 });
    }
    return pts;
  }
  if (pattern === "xor") {
    const quad = [
      { cx: -0.5, cy: -0.5, l: 0 as const },
      { cx: 0.5, cy: 0.5, l: 0 as const },
      { cx: -0.5, cy: 0.5, l: 1 as const },
      { cx: 0.5, cy: -0.5, l: 1 as const },
    ];
    quad.forEach((q, qi) => {
      for (let i = 0; i < 9; i++) {
        pts.push({
          x: q.cx + Math.sin(i * 2.3 + qi) * 0.24,
          y: q.cy + Math.cos(i * 1.9 + qi) * 0.24,
          label: q.l,
        });
      }
    });
    return pts;
  }
  // Spiral
  for (let i = 0; i < 24; i++) {
    const r = (i / 24) * 0.88;
    const t = 1.75 * r * Math.PI * 2;
    pts.push({ x: r * Math.sin(t), y: r * Math.cos(t), label: 0 });
    pts.push({ x: r * Math.sin(t + Math.PI), y: r * Math.cos(t + Math.PI), label: 1 });
  }
  return pts;
}

function predictKnn(points: DataPoint[], x: number, y: number, k: number): number {
  if (points.length === 0) return 0.5;
  const dists = points
    .map((p) => ({ d: (p.x - x) ** 2 + (p.y - y) ** 2, l: p.label }))
    .sort((a, b) => a.d - b.d)
    .slice(0, Math.min(k, points.length));
  const sum = dists.reduce((acc, item) => acc + item.l, 0);
  return sum / dists.length;
}

function predictSvmRbf(points: DataPoint[], x: number, y: number, gamma = 6.5): number {
  if (points.length === 0) return 0.5;
  let w0 = 0;
  let w1 = 0;
  for (const p of points) {
    const kVal = Math.exp(-gamma * ((p.x - x) ** 2 + (p.y - y) ** 2));
    if (p.label === 1) w1 += kVal;
    else w0 += kVal;
  }
  const total = w0 + w1;
  return total > 1e-6 ? w1 / total : 0.5;
}

interface TreeNode {
  axis?: "x" | "y";
  thresh?: number;
  left?: TreeNode;
  right?: TreeNode;
  prob?: number;
}

function buildDecisionTree(points: DataPoint[], depth: number, maxDepth: number): TreeNode {
  if (points.length === 0) return { prob: 0.5 };
  const ones = points.filter((p) => p.label === 1).length;
  const prob = ones / points.length;
  if (depth >= maxDepth || ones === 0 || ones === points.length || points.length < 3) {
    return { prob };
  }

  const gini = (list: DataPoint[]) => {
    if (list.length === 0) return 0;
    const p1 = list.filter((p) => p.label === 1).length / list.length;
    return 2 * p1 * (1 - p1);
  };

  let bestScore = Infinity;
  let bestAxis: "x" | "y" = "x";
  let bestThresh = 0;
  let bestLeft: DataPoint[] = [];
  let bestRight: DataPoint[] = [];

  for (const axis of ["x", "y"] as const) {
    const sorted = [...points].sort((a, b) => a[axis] - b[axis]);
    for (let i = 1; i < sorted.length; i++) {
      const thresh = (sorted[i - 1][axis] + sorted[i][axis]) / 2;
      const left = sorted.slice(0, i);
      const right = sorted.slice(i);
      const score =
        (left.length / points.length) * gini(left) +
        (right.length / points.length) * gini(right);
      if (score < bestScore) {
        bestScore = score;
        bestAxis = axis;
        bestThresh = thresh;
        bestLeft = left;
        bestRight = right;
      }
    }
  }

  if (bestLeft.length === 0 || bestRight.length === 0) return { prob };
  return {
    axis: bestAxis,
    thresh: bestThresh,
    left: buildDecisionTree(bestLeft, depth + 1, maxDepth),
    right: buildDecisionTree(bestRight, depth + 1, maxDepth),
  };
}

function evalTree(node: TreeNode, x: number, y: number): number {
  if (node.prob !== undefined || !node.axis || node.thresh === undefined) {
    return node.prob ?? 0.5;
  }
  const val = node.axis === "x" ? x : y;
  return val <= node.thresh ? evalTree(node.left!, x, y) : evalTree(node.right!, x, y);
}

function trainMiniMlp(points: DataPoint[]) {
  if (points.length === 0) return (_x: number, _y: number) => 0.5;
  const h = 8;
  // Deterministic initialization for reproducible boundaries
  const w1 = Array.from({ length: h }, (_, i) => [
    Math.cos(i * 1.3) * 2.2,
    Math.sin(i * 1.7) * 2.2,
    (i - 3.5) * 0.25,
  ]);
  const w2 = Array.from({ length: h + 1 }, (_, i) => (i % 2 === 0 ? 0.6 : -0.6));
  const tanh = (z: number) => Math.tanh(z);
  const sig = (z: number) => 1 / (1 + Math.exp(-Math.max(-15, Math.min(15, z))));
  const lr = 0.08;

  for (let epoch = 0; epoch < 140; epoch++) {
    for (const pt of points) {
      const hidden = w1.map(([wx, wy, b]) => tanh(wx * pt.x + wy * pt.y + b));
      let outZ = w2[h];
      for (let i = 0; i < h; i++) outZ += w2[i] * hidden[i];
      const pred = sig(outZ);
      const err = pred - pt.label;

      for (let i = 0; i < h; i++) {
        const dH = err * w2[i] * (1 - hidden[i] * hidden[i]);
        w2[i] -= lr * err * hidden[i];
        w1[i][0] -= lr * dH * pt.x;
        w1[i][1] -= lr * dH * pt.y;
        w1[i][2] -= lr * dH;
      }
      w2[h] -= lr * err;
    }
  }

  return (x: number, y: number) => {
    const hidden = w1.map(([wx, wy, b]) => tanh(wx * x + wy * y + b));
    let outZ = w2[h];
    for (let i = 0; i < h; i++) outZ += w2[i] * hidden[i];
    return sig(outZ);
  };
}

export const DecisionBoundarySim: React.FC = () => {
  const [pattern, setPattern] = useState<DatasetPattern>("xor");
  const [points, setPoints] = useState<DataPoint[]>(() => generatePattern("xor"));
  const [activeClass, setActiveClass] = useState<0 | 1>(1);
  const [modelKind, setModelKind] = useState<ModelKind>("knn");
  const [kNeighbors, setKNeighbors] = useState<number>(3);
  const [maxDepth, setMaxDepth] = useState<number>(3);

  const predictor = useMemo(() => {
    if (modelKind === "knn") {
      return (x: number, y: number) => predictKnn(points, x, y, kNeighbors);
    }
    if (modelKind === "tree") {
      const tree = buildDecisionTree(points, 0, maxDepth);
      return (x: number, y: number) => evalTree(tree, x, y);
    }
    if (modelKind === "svm_rbf") {
      return (x: number, y: number) => predictSvmRbf(points, x, y);
    }
    return trainMiniMlp(points);
  }, [points, modelKind, kNeighbors, maxDepth]);

  const { gridCells, trainAcc, testAcc } = useMemo(() => {
    const res = 26;
    const cells: { r: number; c: number; prob: number }[] = [];
    for (let r = 0; r < res; r++) {
      for (let c = 0; c < res; c++) {
        const x = -1 + ((c + 0.5) / res) * 2;
        const y = 1 - ((r + 0.5) / res) * 2;
        cells.push({ r, c, prob: predictor(x, y) });
      }
    }

    let trainCorrect = 0;
    let testCorrect = 0;
    let trainTotal = 0;
    let testTotal = 0;
    points.forEach((pt, idx) => {
      const pred = predictor(pt.x, pt.y) >= 0.5 ? 1 : 0;
      if (idx % 5 === 0) {
        testTotal += 1;
        if (pred === pt.label) testCorrect += 1;
      } else {
        trainTotal += 1;
        if (pred === pt.label) trainCorrect += 1;
      }
    });

    return {
      gridCells: cells,
      trainAcc: trainTotal > 0 ? Math.round((trainCorrect / trainTotal) * 100) : 0,
      testAcc: testTotal > 0 ? Math.round((testCorrect / testTotal) * 100) : 0,
    };
  }, [points, predictor]);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;
    const x = Math.max(-0.98, Math.min(0.98, rx * 2 - 1));
    const y = Math.max(-0.98, Math.min(0.98, 1 - ry * 2));
    setPoints((prev) => [...prev, { x, y, label: activeClass }]);
  };

  const size = 340;
  const cellW = size / 26;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label="Pilih pola dataset" className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "linear", label: "Linear" },
              { id: "circle", label: "Lingkaran" },
              { id: "xor", label: "XOR" },
              { id: "spiral", label: "Spiral" },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={pattern === p.id}
              onClick={() => {
                setPattern(p.id);
                setPoints(generatePattern(p.id));
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium min-h-[34px] ${
                pattern === p.id
                  ? "border-accent-border bg-accent text-white font-semibold"
                  : "border-subtle bg-canvas text-ink-muted hover:text-ink"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setPoints(generatePattern(pattern))}
          className="inline-flex items-center gap-1.5 rounded-lg border border-subtle bg-canvas px-3 py-1.5 text-xs font-medium text-ink-secondary hover:bg-elevated min-h-[34px]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Titik</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col items-center rounded-xl border border-subtle bg-canvas p-4 lg:col-span-6">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            onClick={handleSvgClick}
            role="img"
            aria-label="Kanvas batas keputusan 2D, klik untuk tambah titik"
            className="w-full max-w-[340px] cursor-crosshair rounded-lg border border-subtle select-none"
          >
            {gridCells.map((cell) => {
              const isPos = cell.prob >= 0.5;
              const conf = Math.abs(cell.prob - 0.5) * 2;
              const fill = isPos
                ? `rgba(16, 185, 129, ${(0.12 + conf * 0.25).toFixed(2)})`
                : `rgba(244, 63, 94, ${(0.12 + conf * 0.25).toFixed(2)})`;
              return (
                <rect
                  key={`${cell.r}-${cell.c}`}
                  x={cell.c * cellW}
                  y={cell.r * cellW}
                  width={cellW + 0.5}
                  height={cellW + 0.5}
                  fill={fill}
                />
              );
            })}

            {points.map((pt, idx) => (
              <circle
                key={idx}
                cx={((pt.x + 1) / 2) * size}
                cy={((1 - pt.y) / 2) * size}
                r={4.5}
                fill={pt.label === 1 ? "#10b981" : "#f43f5e"}
                stroke="var(--bg-canvas)"
                strokeWidth={1.5}
              />
            ))}
          </svg>
          <p className="mt-2 text-[11px] text-ink-muted">
            Klik area kanvas untuk menambah titik Kelas{" "}
            <strong className={activeClass === 1 ? "text-forest-ink" : "text-accent-ink"}>
              {activeClass === 1 ? "B (Hijau)" : "A (Merah)"}
            </strong>
            .
          </p>
        </div>

        <div className="space-y-4 rounded-xl border border-subtle bg-surface p-4 lg:col-span-6">
          <div>
            <div className="text-xs font-medium text-ink-secondary">Pilih Kelas Titik Baru</div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={activeClass === 0}
                onClick={() => setActiveClass(0)}
                className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                  activeClass === 0
                    ? "border-accent-border bg-accent/15 text-accent-ink"
                    : "border-subtle bg-canvas text-ink-muted"
                }`}
              >
                Kelas A (Merah)
              </button>
              <button
                type="button"
                aria-pressed={activeClass === 1}
                onClick={() => setActiveClass(1)}
                className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                  activeClass === 1
                    ? "border-forest-ink/40 bg-forest/20 text-forest-ink"
                    : "border-subtle bg-canvas text-ink-muted"
                }`}
              >
                Kelas B (Hijau)
              </button>
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-ink-secondary">Model Klasifikasi</div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(
                [
                  { id: "knn", label: "KNN" },
                  { id: "tree", label: "Decision Tree" },
                  { id: "svm_rbf", label: "RBF Kernel / SVM" },
                  { id: "mlp", label: "Mini-MLP" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={modelKind === m.id}
                  onClick={() => setModelKind(m.id)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                    modelKind === m.id
                      ? "border-accent-border bg-accent/15 text-ink"
                      : "border-subtle bg-canvas text-ink-muted hover:text-ink"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {modelKind === "knn" && (
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="knn-k" className="font-medium text-ink-secondary">
                  Jumlah Tetangga (K)
                </label>
                <span className="font-mono font-semibold text-ink">{kNeighbors}</span>
              </div>
              <input
                id="knn-k"
                type="range"
                min={1}
                max={15}
                step={2}
                value={kNeighbors}
                onChange={(e) => setKNeighbors(parseInt(e.target.value, 10))}
                className="mt-2 w-full accent-accent"
              />
            </div>
          )}

          {modelKind === "tree" && (
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="tree-depth" className="font-medium text-ink-secondary">
                  Kedalaman Maksimum (max_depth)
                </label>
                <span className="font-mono font-semibold text-ink">{maxDepth}</span>
              </div>
              <input
                id="tree-depth"
                type="range"
                min={1}
                max={6}
                step={1}
                value={maxDepth}
                onChange={(e) => setMaxDepth(parseInt(e.target.value, 10))}
                className="mt-2 w-full accent-accent"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-lg border border-subtle bg-canvas p-3">
              <div className="text-[11px] text-ink-muted">Akurasi Latih</div>
              <div className="mt-1 font-mono text-lg font-bold text-ink">{trainAcc}%</div>
            </div>
            <div className="rounded-lg border border-subtle bg-canvas p-3">
              <div className="text-[11px] text-ink-muted">Akurasi Validasi</div>
              <div className="mt-1 font-mono text-lg font-bold text-forest-ink">{testAcc}%</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
