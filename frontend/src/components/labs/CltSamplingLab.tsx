"use client";

import React, { useMemo, useState } from "react";
import { MarkdownMath } from "@/components/reading/MarkdownMath";

type PopDist = "uniform" | "exponential" | "bimodal";

function drawOne(dist: PopDist): number {
  if (dist === "uniform") return Math.random();
  if (dist === "exponential") {
    return Math.min(1, -Math.log(Math.max(1e-6, 1 - Math.random())) / 3.2);
  }
  const left = Math.random() < 0.5;
  const u1 = Math.max(1e-6, Math.random());
  const u2 = Math.random();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return Math.max(0, Math.min(1, (left ? 0.24 : 0.76) + z * 0.08));
}

function buildPopulationBins(dist: PopDist, bins = 24): number[] {
  const arr = new Array<number>(bins).fill(0);
  for (let i = 0; i < bins; i++) {
    const x = (i + 0.5) / bins;
    if (dist === "uniform") arr[i] = 1;
    else if (dist === "exponential") arr[i] = Math.exp(-3.2 * x);
    else {
      arr[i] =
        Math.exp(-((x - 0.24) ** 2) / (2 * 0.08 ** 2)) +
        Math.exp(-((x - 0.76) ** 2) / (2 * 0.08 ** 2));
    }
  }
  const maxVal = Math.max(...arr, 1e-6);
  return arr.map((v) => v / maxVal);
}

/** Interactive Central Limit Theorem simulator comparing population shape vs sample mean histogram. */
export const CltSamplingLab: React.FC = () => {
  const [dist, setDist] = useState<PopDist>("exponential");
  const [sampleSize, setSampleSize] = useState(12);
  const [sampleMeans, setSampleMeans] = useState<number[]>([]);

  const popBins = useMemo(() => buildPopulationBins(dist, 24), [dist]);

  const meanBins = useMemo(() => {
    const bins = new Array<number>(24).fill(0);
    for (const m of sampleMeans) {
      const idx = Math.min(23, Math.max(0, Math.floor(m * 24)));
      bins[idx] += 1;
    }
    return bins;
  }, [sampleMeans]);

  const popStats = useMemo(() => {
    if (dist === "uniform") return { mu: 0.5, sigma: 0.289 };
    if (dist === "exponential") return { mu: 0.295, sigma: 0.245 };
    return { mu: 0.5, sigma: 0.272 };
  }, [dist]);

  const empStats = useMemo(() => {
    if (sampleMeans.length === 0) return { mean: 0, std: 0 };
    const mean = sampleMeans.reduce((a, b) => a + b, 0) / sampleMeans.length;
    const variance =
      sampleMeans.reduce((a, b) => a + (b - mean) ** 2, 0) / sampleMeans.length;
    return { mean, std: Math.sqrt(variance) };
  }, [sampleMeans]);

  const theoreticalSe = popStats.sigma / Math.sqrt(sampleSize);
  const maxCount = Math.max(...meanBins, 1);

  const runBatch = (count: number) => {
    const next: number[] = [];
    for (let k = 0; k < count; k++) {
      let sum = 0;
      for (let i = 0; i < sampleSize; i++) sum += drawOne(dist);
      next.push(sum / sampleSize);
    }
    setSampleMeans((prev) => [...prev, ...next]);
  };

  return (
    <div className="epoch-card space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-subtle pb-4">
        <div>
          <p className="epoch-meta-tag text-forest-ink">Simulator 01 · Probabilitas & Statistika</p>
          <h3 className="font-serif text-[24px] font-normal text-ink">
            Central Limit Theorem &amp; Sampling Distribution
          </h3>
        </div>
        <a
          href="https://www.youtube.com/watch?v=plLAaPyWU6k"
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-[11px] text-ink-muted hover:text-accent-ink"
        >
          Referensi: @InferML (CLT)
        </a>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <div className="space-y-2">
            <label className="block font-mono text-[11px] uppercase text-ink-muted">
              Bentuk Populasi Asal
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["uniform", "Uniform"],
                  ["exponential", "Skewed"],
                  ["bimodal", "Bimodal"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setDist(id);
                    setSampleMeans([]);
                  }}
                  className={`min-h-[38px] rounded-[8px] border px-3 text-[12px] font-medium ${
                    dist === id
                      ? "border-accent-border bg-accent text-white"
                      : "border-subtle bg-canvas text-ink-secondary hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="clt-n-slider"
              className="flex justify-between font-mono text-[12px] text-ink"
            >
              <span>Ukuran sampel (n)</span>
              <span>{sampleSize}</span>
            </label>
            <input
              id="clt-n-slider"
              type="range"
              min={2}
              max={50}
              value={sampleSize}
              onChange={(e) => {
                setSampleSize(Number(e.target.value));
                setSampleMeans([]);
              }}
              className="w-full accent-[#C0512F]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => runBatch(1)}
              className="epoch-btn-secondary px-3 py-2 text-[12px]"
            >
              Ambil 1 Sampel
            </button>
            <button
              type="button"
              onClick={() => runBatch(100)}
              className="epoch-btn-primary px-3 py-2 text-[12px]"
            >
              Ambil 100 Sampel
            </button>
            <button
              type="button"
              onClick={() => setSampleMeans([])}
              className="epoch-btn-ghost px-3 py-2 text-[12px]"
            >
              Reset
            </button>
          </div>

          <div className="rounded-[12px] border border-subtle bg-canvas p-3.5 text-[13px]">
            <MarkdownMath
              content={`$$\\sigma_{\\bar{x}} = \\frac{\\sigma}{\\sqrt{n}} = \\frac{${popStats.sigma.toFixed(
                3
              )}}{\\sqrt{${sampleSize}}} = ${theoreticalSe.toFixed(3)}$$`}
            />
            <p className="mt-2 font-mono text-[11px] text-ink-secondary">
              Total sampel: {sampleMeans.length} | mean={empStats.mean.toFixed(3)} | sd={empStats.std.toFixed(3)}
            </p>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-8">
          <div className="rounded-[12px] border border-subtle bg-canvas p-4 space-y-2">
            <div className="flex justify-between font-mono text-[11px] text-ink-muted">
              <span>Distribusi Populasi Asal</span>
              <span>mu = {popStats.mu.toFixed(2)}</span>
            </div>
            <svg viewBox="0 0 480 96" className="w-full h-24" role="img" aria-label="Histogram populasi asal">
              {popBins.map((h, i) => (
                <rect
                  key={i}
                  x={i * 20 + 2}
                  y={84 - h * 74}
                  width={16}
                  height={Math.max(1, h * 74)}
                  fill="#2F5B4F"
                  opacity={0.85}
                />
              ))}
              <line
                x1={popStats.mu * 480}
                y1={4}
                x2={popStats.mu * 480}
                y2={86}
                stroke="#1C1A17"
                strokeDasharray="3 3"
              />
            </svg>
          </div>

          <div className="rounded-[12px] border border-subtle bg-canvas p-4 space-y-2">
            <div className="flex justify-between font-mono text-[11px] text-ink-muted">
              <span>Distribusi Rata-Rata Sampel (x-bar)</span>
              <span>{sampleMeans.length === 0 ? "Belum ada sampel" : `Puncak: ${maxCount}`}</span>
            </div>
            <svg viewBox="0 0 480 140" className="w-full h-36" role="img" aria-label="Histogram rata-rata sampel">
              {meanBins.map((cnt, i) => {
                const h = (cnt / maxCount) * 116;
                return (
                  <rect
                    key={i}
                    x={i * 20 + 2}
                    y={128 - h}
                    width={16}
                    height={cnt > 0 ? Math.max(2, h) : 0}
                    fill="#C0512F"
                  />
                );
              })}
              <line
                x1={popStats.mu * 480}
                y1={6}
                x2={popStats.mu * 480}
                y2={130}
                stroke="#2F5B4F"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <line x1={0} y1={128} x2={480} y2={128} stroke="currentColor" opacity={0.25} />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
