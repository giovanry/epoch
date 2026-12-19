"use client";

import React, { useMemo, useState } from "react";

type DatasetScenario = "balanced" | "imbalanced";

interface SampleItem {
  prob: number;
  actual: 0 | 1;
}

// Deterministic synthetic samples keep visualizations stable across renders
function generateSamples(scenario: DatasetScenario): SampleItem[] {
  const samples: SampleItem[] = [];
  const totalPos = scenario === "balanced" ? 50 : 10;
  const totalNeg = scenario === "balanced" ? 50 : 90;

  for (let i = 0; i < totalNeg; i++) {
    const t = (i + 0.5) / totalNeg;
    const jitter = Math.sin(i * 1.9) * 0.06;
    const prob = Math.max(0.02, Math.min(0.86, 0.08 + t * 0.52 + jitter));
    samples.push({ prob, actual: 0 });
  }

  for (let i = 0; i < totalPos; i++) {
    const t = (i + 0.5) / totalPos;
    const jitter = Math.cos(i * 2.3) * 0.06;
    const prob = Math.max(0.18, Math.min(0.98, 0.40 + t * 0.54 + jitter));
    samples.push({ prob, actual: 1 });
  }

  return samples;
}

function computeConfusion(samples: SampleItem[], threshold: number) {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;

  for (const s of samples) {
    const pred = s.prob >= threshold ? 1 : 0;
    if (s.actual === 1 && pred === 1) tp += 1;
    else if (s.actual === 0 && pred === 1) fp += 1;
    else if (s.actual === 0 && pred === 0) tn += 1;
    else fn += 1;
  }

  const total = tp + fp + tn + fn;
  const accuracy = total > 0 ? (tp + tn) / total : 0;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const fpr = fp + tn > 0 ? fp / (fp + tn) : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

  return { tp, fp, tn, fn, accuracy, precision, recall, fpr, f1 };
}

export const ThresholdRocSim: React.FC = () => {
  const [scenario, setScenario] = useState<DatasetScenario>("balanced");
  const [threshold, setThreshold] = useState<number>(0.5);

  const samples = useMemo(() => generateSamples(scenario), [scenario]);
  const metrics = useMemo(() => computeConfusion(samples, threshold), [samples, threshold]);

  const bins = useMemo(() => {
    const negBins = Array(10).fill(0) as number[];
    const posBins = Array(10).fill(0) as number[];
    for (const s of samples) {
      const idx = Math.min(9, Math.floor(s.prob * 10));
      if (s.actual === 1) posBins[idx] += 1;
      else negBins[idx] += 1;
    }
    const maxCount = Math.max(1, ...negBins, ...posBins);
    return { negBins, posBins, maxCount };
  }, [samples]);

  const rocData = useMemo(() => {
    const points: { fpr: number; tpr: number }[] = [{ fpr: 0, tpr: 0 }];
    for (let t = 0.99; t >= 0.01; t -= 0.02) {
      const res = computeConfusion(samples, t);
      points.push({ fpr: res.fpr, tpr: res.recall });
    }
    points.push({ fpr: 1, tpr: 1 });

    points.sort((a, b) => a.fpr - b.fpr || a.tpr - b.tpr);
    let auc = 0;
    for (let i = 1; i < points.length; i++) {
      const dx = points[i].fpr - points[i - 1].fpr;
      const avgY = (points[i].tpr + points[i - 1].tpr) / 2;
      auc += dx * avgY;
    }
    return { points, auc };
  }, [samples]);

  const tradeOffSentence = useMemo(() => {
    if (threshold >= 0.7) {
      return "Ambang batas tinggi menekan jumlah Positif Palsu sehingga Precision naik, tetapi banyak kasus positif terlewat sehingga Recall turun.";
    }
    if (threshold <= 0.3) {
      return "Ambang batas rendah menangkap hampir seluruh kasus positif (Recall tinggi), tetapi menambah kesalahan alarm positif (Precision turun).";
    }
    return "Ambang batas di area tengah menyeimbangkan tingkat tangkapan kasus positif (Recall) dan ketepatan prediksi positif (Precision).";
  }, [threshold]);

  const rocW = 260;
  const rocH = 220;
  const rocPad = 32;
  const toRocX = (fpr: number) => rocPad + fpr * (rocW - rocPad * 2);
  const toRocY = (tpr: number) => rocH - rocPad - tpr * (rocH - rocPad * 2);

  const rocPath = rocData.points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${toRocX(p.fpr).toFixed(1)} ${toRocY(p.tpr).toFixed(1)}`)
    .join(" ");

  return (
    <div className="space-y-5">
      {/* Scenario and Slider Controls */}
      <div className="flex flex-col gap-4 rounded-xl border border-subtle bg-surface p-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Pilih distribusi dataset" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={scenario === "balanced"}
            onClick={() => setScenario("balanced")}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors min-h-[36px] ${
              scenario === "balanced"
                ? "border-accent-border bg-accent text-white font-semibold"
                : "border-subtle bg-canvas text-ink-muted hover:text-ink"
            }`}
          >
            Seimbang (50:50)
          </button>
          <button
            type="button"
            aria-pressed={scenario === "imbalanced"}
            onClick={() => setScenario("imbalanced")}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors min-h-[36px] ${
              scenario === "imbalanced"
                ? "border-accent-border bg-accent text-white font-semibold"
                : "border-subtle bg-canvas text-ink-muted hover:text-ink"
            }`}
          >
            Tidak Seimbang / Imbalanced (90:10)
          </button>
        </div>

        <div className="min-w-[240px] flex-1 lg:max-w-sm">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="roc-threshold-slider" className="font-medium text-ink-secondary">
              Threshold Klasifikasi (tau)
            </label>
            <span className="font-mono text-sm font-semibold tabular-nums text-accent-ink">
              {threshold.toFixed(2)}
            </span>
          </div>
          <input
            id="roc-threshold-slider"
            type="range"
            min={0.05}
            max={0.95}
            step={0.01}
            value={threshold}
            onChange={(e) => setThreshold(parseFloat(e.target.value))}
            className="mt-1.5 w-full accent-accent"
          />
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Accuracy", value: `${(metrics.accuracy * 100).toFixed(1)}%` },
          { label: "Precision", value: `${(metrics.precision * 100).toFixed(1)}%` },
          { label: "Recall", value: `${(metrics.recall * 100).toFixed(1)}%` },
          { label: "F1-Score", value: `${(metrics.f1 * 100).toFixed(1)}%` },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-subtle bg-canvas p-3.5"
          >
            <div className="text-xs text-ink-muted">{item.label}</div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-ink">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      <p className="rounded-lg border border-subtle bg-surface px-3.5 py-2.5 text-xs text-ink-secondary">
        {tradeOffSentence}
      </p>

      {/* Visuals Grid: Probability Distribution + Confusion Matrix + ROC Curve */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Probability Distribution Histogram */}
        <div className="rounded-xl border border-subtle bg-canvas p-4 lg:col-span-5">
          <div className="flex items-center justify-between text-xs">
            <h3 className="font-semibold text-ink-secondary">Distribusi Probabilitas</h3>
            <div className="flex items-center gap-3 text-[11px] text-ink-secondary">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-rose-500/80" /> Negatif
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/80" /> Positif
              </span>
            </div>
          </div>

          <svg viewBox="0 0 320 190" className="mt-3 h-auto w-full select-none">
            <line x1={20} y1={160} x2={305} y2={160} stroke="var(--border-subtle)" strokeWidth={1} />
            {bins.negBins.map((negCount, idx) => {
              const posCount = bins.posBins[idx];
              const groupX = 24 + idx * 28;
              const negH = (negCount / bins.maxCount) * 125;
              const posH = (posCount / bins.maxCount) * 125;
              return (
                <g key={idx}>
                  <rect
                    x={groupX}
                    y={160 - negH}
                    width={11}
                    height={negH}
                    rx={2}
                    fill="#f43f5e"
                    opacity={0.75}
                  />
                  <rect
                    x={groupX + 12}
                    y={160 - posH}
                    width={11}
                    height={posH}
                    rx={2}
                    fill="#10b981"
                    opacity={0.85}
                  />
                </g>
              );
            })}

            {/* Threshold marker line */}
            <line
              x1={24 + threshold * 276}
              y1={16}
              x2={24 + threshold * 276}
              y2={165}
              stroke="var(--accent-primary)"
              strokeWidth={2}
              strokeDasharray="4 3"
            />
            <text
              x={Math.min(265, Math.max(42, 24 + threshold * 276))}
              y={12}
              textAnchor="middle"
              fill="var(--accent-primary)"
              fontSize={10}
              fontWeight={600}
            >
              tau = {threshold.toFixed(2)}
            </text>
            <text x={24} y={178} fill="var(--fg-muted)" fontSize={10}>
              0.0
            </text>
            <text x={162} y={178} textAnchor="middle" fill="var(--fg-muted)" fontSize={10}>
              Probabilitas Model
            </text>
            <text x={296} y={178} textAnchor="end" fill="var(--fg-muted)" fontSize={10}>
              1.0
            </text>
          </svg>
        </div>

        {/* Confusion Matrix */}
        <div className="rounded-xl border border-subtle bg-canvas p-4 lg:col-span-4">
          <h3 className="text-xs font-semibold text-ink-secondary">Confusion Matrix</h3>
          <div className="mt-3 grid grid-cols-2 gap-2.5 text-center">
            <div className="rounded-lg border border-forest-ink/40 bg-forest/15 p-3">
              <div className="text-[11px] font-medium text-forest-ink">True Positive (TP)</div>
              <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-ink">
                {metrics.tp}
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted">Aktual 1, Prediksi 1</div>
            </div>
            <div className="rounded-lg border border-accent-border bg-accent/15 p-3">
              <div className="text-[11px] font-medium text-accent-ink">False Negative (FN)</div>
              <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-ink">
                {metrics.fn}
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted">Aktual 1, Prediksi 0</div>
            </div>
            <div className="rounded-lg border border-subtle bg-elevated p-3">
              <div className="text-[11px] font-medium text-accent-ink">False Positive (FP)</div>
              <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-ink">
                {metrics.fp}
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted">Aktual 0, Prediksi 1</div>
            </div>
            <div className="rounded-lg border border-cyan-500/35 bg-cyan-500/10 p-3">
              <div className="text-[11px] font-medium text-forest-ink">True Negative (TN)</div>
              <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-ink">
                {metrics.tn}
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted">Aktual 0, Prediksi 0</div>
            </div>
          </div>
        </div>

        {/* ROC Curve */}
        <div className="rounded-xl border border-subtle bg-canvas p-4 lg:col-span-3">
          <div className="flex items-center justify-between text-xs">
            <h3 className="font-semibold text-ink-secondary">Kurva ROC</h3>
            <span className="font-mono text-[11px] font-semibold text-forest-ink">
              AUC {rocData.auc.toFixed(2)}
            </span>
          </div>
          <svg viewBox={`0 0 ${rocW} ${rocH}`} className="mt-2 h-auto w-full select-none">
            <line
              x1={rocPad}
              y1={rocH - rocPad}
              x2={rocW - rocPad}
              y2={rocH - rocPad}
              stroke="var(--border-subtle)"
              strokeWidth={1}
            />
            <line
              x1={rocPad}
              y1={rocPad}
              x2={rocPad}
              y2={rocH - rocPad}
              stroke="var(--border-subtle)"
              strokeWidth={1}
            />
            <line
              x1={toRocX(0)}
              y1={toRocY(0)}
              x2={toRocX(1)}
              y2={toRocY(1)}
              stroke="var(--fg-muted)"
              strokeWidth={1.2}
              strokeDasharray="4 4"
            />
            <path d={rocPath} fill="none" stroke="#10b981" strokeWidth={2.2} />
            <circle
              cx={toRocX(metrics.fpr)}
              cy={toRocY(metrics.recall)}
              r={5.5}
              fill="var(--accent-primary)"
              stroke="var(--fg-primary)"
              strokeWidth={1.8}
            />
            <text x={rocW / 2} y={rocH - 8} textAnchor="middle" fill="var(--fg-muted)" fontSize={10}>
              FPR ({metrics.fpr.toFixed(2)})
            </text>
            <text
              x={11}
              y={rocH / 2}
              textAnchor="middle"
              fill="var(--fg-muted)"
              fontSize={10}
              transform={`rotate(-90 11 ${rocH / 2})`}
            >
              TPR ({metrics.recall.toFixed(2)})
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
};
