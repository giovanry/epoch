"use client";

import React, { useMemo, useState } from "react";
import { MarkdownMath } from "@/components/reading/MarkdownMath";

const POSITIVE_PROBS = [0.94, 0.91, 0.86, 0.82, 0.78, 0.72, 0.68, 0.61, 0.54, 0.49, 0.44, 0.36];
const NEGATIVE_PROBS = [0.08, 0.11, 0.14, 0.18, 0.22, 0.26, 0.31, 0.38, 0.43, 0.48, 0.58, 0.66];

function evalAtThreshold(tau: number, costFp: number, costFn: number) {
  let tp = 0;
  let fn = 0;
  let fp = 0;
  let tn = 0;
  for (const p of POSITIVE_PROBS) {
    if (p >= tau) tp++;
    else fn++;
  }
  for (const p of NEGATIVE_PROBS) {
    if (p >= tau) fp++;
    else tn++;
  }
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  const totalCost = fp * costFp + fn * costFn;
  return { tp, fn, fp, tn, precision, recall, f1, totalCost };
}

/** Interactive classification threshold tuner optimizing expected FP/FN decision cost. */
export const CostCalibrationLab: React.FC = () => {
  const [tau, setTau] = useState(0.5);
  const [costFp, setCostFp] = useState(10);
  const [costFn, setCostFn] = useState(40);

  const cur = useMemo(() => evalAtThreshold(tau, costFp, costFn), [tau, costFp, costFn]);

  const optimal = useMemo(() => {
    let best = { tau: 0.5, cost: Infinity };
    for (let t = 5; t <= 95; t += 2) {
      const candidate = t / 100;
      const res = evalAtThreshold(candidate, costFp, costFn);
      if (res.totalCost < best.cost) best = { tau: candidate, cost: res.totalCost };
    }
    return best;
  }, [costFp, costFn]);

  return (
    <div className="epoch-card space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-subtle pb-4">
        <div>
          <p className="epoch-meta-tag text-forest-ink">Simulator 05 · Evaluasi & Cost Matrix</p>
          <h3 className="font-serif text-[24px] font-normal text-ink">
            Threshold, Calibration &amp; Cost Matrix
          </h3>
        </div>
        <a
          href="https://www.youtube.com/watch?v=v2GuM8opWQY"
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-[11px] text-ink-muted hover:text-accent-ink"
        >
          Referensi: @InferML (Metrics)
        </a>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div>
            <label htmlFor="cost-tau" className="flex justify-between font-mono text-[12px] text-ink">
              <span>Threshold (tau)</span>
              <span>{tau.toFixed(2)}</span>
            </label>
            <input
              id="cost-tau"
              type="range"
              min={0.05}
              max={0.95}
              step={0.01}
              value={tau}
              onChange={(e) => setTau(Number(e.target.value))}
              className="w-full accent-[#C0512F]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="font-mono text-[11px] text-ink-muted">Biaya FP (C_FP)</span>
              <input
                type="number"
                min={0}
                value={costFp}
                onChange={(e) => setCostFp(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-[8px] border border-subtle bg-canvas px-3 py-2 font-mono text-[13px] text-ink"
              />
            </label>
            <label className="block space-y-1">
              <span className="font-mono text-[11px] text-ink-muted">Biaya FN (C_FN)</span>
              <input
                type="number"
                min={0}
                value={costFn}
                onChange={(e) => setCostFn(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-[8px] border border-subtle bg-canvas px-3 py-2 font-mono text-[13px] text-ink"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={() => setTau(optimal.tau)}
            className="epoch-btn-primary w-full text-[13px]"
          >
            Pakai Threshold Biaya Minimum (tau = {optimal.tau.toFixed(2)})
          </button>

          <div className="rounded-[12px] border border-subtle bg-canvas p-3.5 text-[12px]">
            <MarkdownMath
              content={`$$\\text{Total Cost} = (${cur.fp}\\cdot ${costFp}) + (${cur.fn}\\cdot ${costFn}) = ${cur.totalCost}$$`}
            />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-[12px] border border-subtle bg-canvas p-4 space-y-2">
            <p className="font-mono text-[11px] text-ink-muted">
              Distribusi Skor Probabilitas (Forest = Negatif, Terracotta = Positif)
            </p>
            <svg viewBox="0 0 400 90" className="w-full h-24" role="img" aria-label="Sebaran probabilitas terhadap threshold">
              <line x1={12} y1={45} x2={388} y2={45} stroke="currentColor" opacity={0.2} />
              {NEGATIVE_PROBS.map((p, i) => (
                <circle key={`n-${i}`} cx={12 + p * 376} cy={28} r={5} fill="#2F5B4F" opacity={0.85} />
              ))}
              {POSITIVE_PROBS.map((p, i) => (
                <circle key={`p-${i}`} cx={12 + p * 376} cy={62} r={5} fill="#C0512F" opacity={0.9} />
              ))}
              <line
                x1={12 + tau * 376}
                y1={8}
                x2={12 + tau * 376}
                y2={82}
                stroke="#1C1A17"
                strokeWidth="2"
              />
              <line
                x1={12 + optimal.tau * 376}
                y1={8}
                x2={12 + optimal.tau * 376}
                y2={82}
                stroke="#C0512F"
                strokeDasharray="3 3"
              />
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-[10px] border border-subtle bg-canvas p-3">
              <p className="font-mono text-[10px] text-ink-muted">Precision</p>
              <p className="font-serif-num text-[24px] text-ink">{(cur.precision * 100).toFixed(0)}%</p>
            </div>
            <div className="rounded-[10px] border border-subtle bg-canvas p-3">
              <p className="font-mono text-[10px] text-ink-muted">Recall</p>
              <p className="font-serif-num text-[24px] text-ink">{(cur.recall * 100).toFixed(0)}%</p>
            </div>
            <div className="rounded-[10px] border border-subtle bg-canvas p-3">
              <p className="font-mono text-[10px] text-ink-muted">F1 Score</p>
              <p className="font-serif-num text-[24px] text-ink">{cur.f1.toFixed(2)}</p>
            </div>
            <div className="rounded-[10px] border border-accent-border bg-canvas p-3">
              <p className="font-mono text-[10px] text-accent-ink">Total Cost</p>
              <p className="font-serif-num text-[24px] text-ink">{cur.totalCost}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 font-mono text-[12px]">
            <div className="rounded-[10px] border border-subtle bg-canvas p-3">TP: {cur.tp}</div>
            <div className="rounded-[10px] border border-accent-border bg-canvas p-3">FP: {cur.fp}</div>
            <div className="rounded-[10px] border border-accent-border bg-canvas p-3">FN: {cur.fn}</div>
            <div className="rounded-[10px] border border-subtle bg-canvas p-3">TN: {cur.tn}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
