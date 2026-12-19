"use client";

import React, { useMemo, useState } from "react";
import { ShuffleMark as Shuffle } from "@/lib/icons";
import { useTranslation } from "@/lib/i18n";

interface Sample1D {
  x: number;
  y: number;
}

function trueFn(x: number): number {
  return Math.sin(Math.PI * x);
}

function makeSamples(seed: number): { train: Sample1D[]; test: Sample1D[] } {
  const pseudo = (i: number) => {
    const val = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
    return val - Math.floor(val);
  };

  const train: Sample1D[] = [];
  for (let i = 0; i < 14; i++) {
    const x = -0.95 + (i / 13) * 1.9;
    const noise = (pseudo(i) - 0.5) * 0.65;
    train.push({ x, y: trueFn(x) + noise });
  }

  const test: Sample1D[] = [];
  for (let i = 0; i < 12; i++) {
    const x = -0.88 + (i / 11) * 1.76;
    const noise = (pseudo(i + 50) - 0.5) * 0.65;
    test.push({ x, y: trueFn(x) + noise });
  }
  return { train, test };
}

function fitPolynomial(train: Sample1D[], degree: number, l1: number, l2: number): number[] {
  const weights = Array(degree + 1).fill(0) as number[];
  const lr = 0.04;

  const evalPoly = (w: number[], x: number) => {
    let sum = 0;
    let xp = 1;
    for (let j = 0; j < w.length; j++) {
      sum += w[j] * xp;
      xp *= x;
    }
    return sum;
  };

  for (let iter = 0; iter < 550; iter++) {
    const grads = Array(degree + 1).fill(0) as number[];
    for (const pt of train) {
      const err = evalPoly(weights, pt.x) - pt.y;
      let xp = 1;
      for (let j = 0; j < grads.length; j++) {
        grads[j] += (2 / train.length) * err * xp;
        xp *= pt.x;
      }
    }
    for (let j = 0; j < weights.length; j++) {
      if (j > 0) {
        grads[j] += 2 * l2 * weights[j] + l1 * Math.sign(weights[j]);
      }
      weights[j] -= lr * grads[j];
    }
  }
  return weights;
}

export const BiasVarianceSim: React.FC = () => {
  const { locale } = useTranslation();
  const isId = locale === "id";
  const [seed, setSeed] = useState<number>(1);
  const [degree, setDegree] = useState<number>(3);
  const [l1Penalty, setL1Penalty] = useState<number>(0);
  const [l2Penalty, setL2Penalty] = useState<number>(0);

  const { train, test } = useMemo(() => makeSamples(seed), [seed]);
  const weights = useMemo(
    () => fitPolynomial(train, degree, l1Penalty, l2Penalty),
    [train, degree, l1Penalty, l2Penalty]
  );

  const evalPoly = (x: number) => {
    let sum = 0;
    let xp = 1;
    for (let j = 0; j < weights.length; j++) {
      sum += weights[j] * xp;
      xp *= x;
    }
    return sum;
  };

  const { trainMse, testMse } = useMemo(() => {
    const mse = (list: Sample1D[]) =>
      list.reduce((acc, pt) => acc + (evalPoly(pt.x) - pt.y) ** 2, 0) / list.length;
    return { trainMse: mse(train), testMse: mse(test) };
  }, [train, test, weights]);

  const svgW = 540;
  const svgH = 260;
  const toX = (x: number) => 36 + ((x + 1.05) / 2.1) * (svgW - 56);
  const toY = (y: number) => svgH - 28 - ((y + 1.8) / 3.6) * (svgH - 48);

  const truePath = Array.from({ length: 80 }, (_, i) => {
    const x = -1 + (i / 79) * 2;
    return `${i === 0 ? "M" : "L"} ${toX(x).toFixed(1)} ${toY(trueFn(x)).toFixed(1)}`;
  }).join(" ");

  const fitPath = Array.from({ length: 80 }, (_, i) => {
    const x = -1 + (i / 79) * 2;
    const y = Math.max(-2.1, Math.min(2.1, evalPoly(x)));
    return `${i === 0 ? "M" : "L"} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`;
  }).join(" ");

  const diagnosis =
    degree <= 2 && trainMse > 0.14
      ? {
          label: isId ? "Underfitting (Bias Tinggi)" : "Underfitting (High Bias)",
          tone: "border-subtle bg-elevated text-ink",
        }
      : testMse > trainMse * 1.9 && degree >= 7 && l1Penalty < 0.05 && l2Penalty < 0.05
        ? {
            label: isId ? "Overfitting (Variance Tinggi)" : "Overfitting (High Variance)",
            tone: "border-accent-border bg-accent/15 text-accent-ink",
          }
        : {
            label: isId ? "Keseimbangan Baik" : "Balanced Fit",
            tone: "border-forest-ink/40 bg-forest/20 text-forest-ink",
          };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`rounded-lg border px-3 py-1 text-xs font-semibold ${diagnosis.tone}`}>
          {isId ? "Kondisi Model:" : "Model Fit:"} {diagnosis.label}
        </span>

        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-subtle bg-elevated px-3 py-1.5 text-xs font-medium text-ink hover:bg-elevated min-h-[36px]"
        >
          <Shuffle className="h-3.5 w-3.5" />
          <span>{isId ? "Acak Sampel Baru" : "Resample Data"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-subtle bg-canvas p-4 lg:col-span-8">
          <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-auto w-full select-none">
            <line x1={36} y1={toY(0)} x2={svgW - 20} y2={toY(0)} stroke="var(--border-subtle)" strokeWidth={1} />
            <path d={truePath} fill="none" stroke="var(--fg-muted)" strokeWidth={1.8} strokeDasharray="5 4" />
            <path d={fitPath} fill="none" stroke="var(--accent-primary)" strokeWidth={2.5} />

            {train.map((pt, i) => (
              <circle
                key={`tr-${i}`}
                cx={toX(pt.x)}
                cy={toY(pt.y)}
                r={4.2}
                fill="#38bdf8"
                stroke="var(--bg-canvas)"
                strokeWidth={1.2}
              />
            ))}
            {test.map((pt, i) => (
              <circle
                key={`te-${i}`}
                cx={toX(pt.x)}
                cy={toY(pt.y)}
                r={3.8}
                fill="#10b981"
                stroke="var(--bg-canvas)"
                strokeWidth={1.2}
              />
            ))}
          </svg>
          <div className="mt-2 flex flex-wrap gap-4 text-[11px] text-ink-secondary">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-400" /> {isId ? "Data Latih" : "Train Points"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> {isId ? "Data Uji" : "Test Points"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-accent" /> {isId ? "Kurva Model Polinomial" : "Polynomial Fit"}
            </span>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-subtle bg-surface p-4 lg:col-span-4">
          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="bv-degree" className="font-medium text-ink-secondary">
                {isId ? "Derajat Polinomial" : "Polynomial Degree"}
              </label>
              <span className="font-mono font-semibold text-ink">{degree}</span>
            </div>
            <input
              id="bv-degree"
              type="range"
              min={1}
              max={15}
              step={1}
              value={degree}
              onChange={(e) => setDegree(parseInt(e.target.value, 10))}
              className="mt-1.5 w-full accent-accent"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="bv-l1" className="font-medium text-ink-secondary">
                {isId ? "Penalti L1 (Lasso)" : "L1 Penalty (Lasso)"}
              </label>
              <span className="font-mono font-semibold text-ink">{l1Penalty.toFixed(2)}</span>
            </div>
            <input
              id="bv-l1"
              type="range"
              min={0}
              max={0.25}
              step={0.01}
              value={l1Penalty}
              onChange={(e) => setL1Penalty(parseFloat(e.target.value))}
              className="mt-1.5 w-full accent-accent"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="bv-l2" className="font-medium text-ink-secondary">
                {isId ? "Penalti L2 (Ridge)" : "L2 Penalty (Ridge)"}
              </label>
              <span className="font-mono font-semibold text-ink">{l2Penalty.toFixed(2)}</span>
            </div>
            <input
              id="bv-l2"
              type="range"
              min={0}
              max={0.25}
              step={0.01}
              value={l2Penalty}
              onChange={(e) => setL2Penalty(parseFloat(e.target.value))}
              className="mt-1.5 w-full accent-forest"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div className="rounded-lg border border-subtle bg-canvas p-3">
              <div className="text-[11px] text-ink-muted">{isId ? "MSE Latih" : "Train MSE"}</div>
              <div className="mt-0.5 font-mono text-sm font-bold text-ink">
                {trainMse.toFixed(3)}
              </div>
            </div>
            <div className="rounded-lg border border-subtle bg-canvas p-3">
              <div className="text-[11px] text-ink-muted">{isId ? "MSE Uji" : "Test MSE"}</div>
              <div className="mt-0.5 font-mono text-sm font-bold text-forest-ink">
                {testMse.toFixed(3)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
