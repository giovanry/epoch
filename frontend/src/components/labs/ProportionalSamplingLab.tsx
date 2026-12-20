"use client";

import React, { useMemo, useState } from "react";
import { MarkdownMath } from "@/components/reading/MarkdownMath";

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Compares Simple Random Split vs Stratified Proportional Split on an imbalanced 100-item grid. */
export const ProportionalSamplingLab: React.FC = () => {
  const [minorityPct, setMinorityPct] = useState(15);
  const [testSize, setTestSize] = useState(25);
  const [seed, setSeed] = useState(42);

  const sim = useMemo(() => {
    const rand = mulberry32(seed);
    const total = 100;
    const minCount = minorityPct;
    const labels: number[] = [];
    for (let i = 0; i < total; i++) labels.push(i < minCount ? 1 : 0);

    const shuffledIdx = labels.map((_, i) => i);
    for (let i = shuffledIdx.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [shuffledIdx[i], shuffledIdx[j]] = [shuffledIdx[j], shuffledIdx[i]];
    }
    const randomTest = new Set(shuffledIdx.slice(0, testSize));
    const randomMinInTest = Array.from(randomTest).filter((i) => labels[i] === 1).length;

    const minIdx = labels.map((l, i) => (l === 1 ? i : -1)).filter((i) => i >= 0);
    const majIdx = labels.map((l, i) => (l === 0 ? i : -1)).filter((i) => i >= 0);
    const targetMinTest = Math.round((minCount * testSize) / total);
    const targetMajTest = testSize - targetMinTest;
    const stratTest = new Set([...minIdx.slice(0, targetMinTest), ...majIdx.slice(0, targetMajTest)]);
    const stratMinInTest = Array.from(stratTest).filter((i) => labels[i] === 1).length;

    return {
      labels,
      randomTest,
      stratTest,
      randomRate: (randomMinInTest / testSize) * 100,
      stratRate: (stratMinInTest / testSize) * 100,
      randomMinInTest,
      stratMinInTest,
    };
  }, [minorityPct, testSize, seed]);

  const randGap = Math.abs(sim.randomRate - minorityPct);
  const stratGap = Math.abs(sim.stratRate - minorityPct);

  return (
    <div className="epoch-card space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-subtle pb-4">
        <div>
          <p className="epoch-meta-tag text-forest-ink">Simulator 02 · Validasi & Split Dataset</p>
          <h3 className="font-serif text-[24px] font-normal text-ink">
            Proportional Sampling vs Simple Random Split
          </h3>
        </div>
        <a
          href="https://www.youtube.com/watch?v=Qe8iVIdz95U"
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-[11px] text-ink-muted hover:text-accent-ink"
        >
          Referensi: @InferML (Sampling)
        </a>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <div className="space-y-1.5">
            <label htmlFor="prop-min" className="flex justify-between font-mono text-[12px] text-ink">
              <span>Rasio kelas minoritas</span>
              <span>{minorityPct}%</span>
            </label>
            <input
              id="prop-min"
              type="range"
              min={5}
              max={40}
              value={minorityPct}
              onChange={(e) => setMinorityPct(Number(e.target.value))}
              className="w-full accent-[#C0512F]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prop-test" className="flex justify-between font-mono text-[12px] text-ink">
              <span>Ukuran sampel Test</span>
              <span>{testSize} titik</span>
            </label>
            <input
              id="prop-test"
              type="range"
              min={10}
              max={40}
              value={testSize}
              onChange={(e) => setTestSize(Number(e.target.value))}
              className="w-full accent-[#2F5B4F]"
            />
          </div>

          <button
            type="button"
            onClick={() => setSeed((s) => s + 17)}
            className="epoch-btn-primary w-full text-[13px]"
          >
            Kocok Ulang Sampel
          </button>

          <div className="rounded-[12px] border border-subtle bg-canvas p-3.5 text-[13px]">
            <MarkdownMath
              content={`$$|\\hat{p}_{\\text{rand}} - p| = ${randGap.toFixed(1)}\\% \\quad \\text{vs} \\quad |\\hat{p}_{\\text{strat}} - p| = ${stratGap.toFixed(1)}\\%$$`}
            />
            <p className="mt-2 font-mono text-[11px] text-ink-secondary">
              Random Test: {sim.randomMinInTest}/{testSize} minoritas ({sim.randomRate.toFixed(1)}%)
              <br />
              Stratified Test: {sim.stratMinInTest}/{testSize} minoritas ({sim.stratRate.toFixed(1)}%)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
          {(
            [
              ["Simple Random Split", sim.randomTest, randGap],
              ["Stratified Proportional Split", sim.stratTest, stratGap],
            ] as const
          ).map(([title, testSet, gap]) => (
            <div key={title} className="rounded-[12px] border border-subtle bg-canvas p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-[13px] text-ink">{title}</span>
                <span className="font-mono text-[11px] text-ink-muted">
                  selisih {gap.toFixed(1)}%
                </span>
              </div>
              <div className="grid grid-cols-10 gap-1.5" role="img" aria-label={title}>
                {sim.labels.map((label, idx) => {
                  const isTest = testSet.has(idx);
                  return (
                    <div
                      key={idx}
                      title={
                        `${label === 1 ? "Minoritas" : "Mayoritas"} (${isTest ? "Test" : "Train"})`
                      }
                      className={`aspect-square rounded-[4px] border ${
                        label === 1 ? "bg-[#C0512F] border-[#C0512F]" : "bg-[#2F5B4F] border-[#2F5B4F]"
                      } ${isTest ? "opacity-100 ring-1 ring-ink/60" : "opacity-30"}`}
                    />
                  );
                })}
              </div>
              <p className="font-mono text-[11px] text-ink-muted">
                Terang = Test set ({testSize}) | Redup = Train set ({100 - testSize})
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
