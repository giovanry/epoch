"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useEpochStore } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import {
  simulateLoss,
  simulateLossAnalytical,
  type SimulateLossResponse,
} from "@/lib/kernelClient";

const BATCH_OPTIONS = [8, 16, 32, 64, 128];

const SVG_W = 520;
const SVG_H = 240;
const PAD_L = 48;
const PAD_R = 16;
const PAD_T = 18;
const PAD_B = 34;

export const HyperparamSandbox: React.FC = () => {
  const { dict } = useTranslation();
  const kernelUrl = useEpochStore((s) => s.kernelUrl);

  // Log slider exponent from -4 (0.0001) to 0 (1.0)
  const [lrExp, setLrExp] = useState<number>(-1.3);
  const [batchIndex, setBatchIndex] = useState<number>(2);
  const [epochs, setEpochs] = useState<number>(60);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const learningRate = Number(Math.pow(10, lrExp).toFixed(4));
  const batchSize = BATCH_OPTIONS[batchIndex] ?? 32;

  const [sim, setSim] = useState<SimulateLossResponse>(() =>
    simulateLossAnalytical({ learning_rate: 0.05, batch_size: 32, epochs: 60 })
  );

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      const res = await simulateLoss(kernelUrl, {
        learning_rate: learningRate,
        batch_size: batchSize,
        epochs,
      });
      setSim(res);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [kernelUrl, learningRate, batchSize, epochs]);

  const maxLoss = useMemo(() => {
    const vals = sim.points.flatMap((p) => [p.train_loss, p.val_loss]);
    return Math.max(1.5, ...vals);
  }, [sim.points]);

  const mapX = (epoch: number) => {
    const ratio = (epoch - 1) / Math.max(1, epochs - 1);
    return PAD_L + ratio * (SVG_W - PAD_L - PAD_R);
  };

  const mapY = (loss: number) => {
    const ratio = Math.min(1, Math.max(0, loss / maxLoss));
    return SVG_H - PAD_B - ratio * (SVG_H - PAD_T - PAD_B);
  };

  const trainPath = sim.points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${mapX(p.epoch).toFixed(1)} ${mapY(p.train_loss).toFixed(1)}`)
    .join(" ");

  const valPath = sim.points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${mapX(p.epoch).toFixed(1)} ${mapY(p.val_loss).toFixed(1)}`)
    .join(" ");

  const activePoint = hoverIdx !== null ? sim.points[hoverIdx] : sim.points[sim.points.length - 1];

  return (
    <section className="epoch-card space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-subtle pb-3">
        <div>
          <h3 className="text-[18px] font-semibold text-ink">{dict.lab.hyperparams}</h3>
          <p className="text-[12px] text-ink-muted">{dict.lab.lossCurveTitle}</p>
        </div>
        <span className="font-serif-num text-[22px] text-ink">
          Loss {sim.final_train_loss.toFixed(3)}
        </span>
      </div>

      {/* Sliders */}
      <div className="space-y-4">
        <div>
          <div className="mb-1 flex items-baseline justify-between text-[13px]">
            <label htmlFor="hp-lr" className="text-ink-secondary">
              {dict.lab.learningRate}
            </label>
            <span className="font-mono text-ink">{learningRate}</span>
          </div>
          <input
            id="hp-lr"
            type="range"
            min={-4}
            max={0}
            step={0.05}
            value={lrExp}
            onChange={(e) => setLrExp(Number(e.target.value))}
            className="w-full accent-[#C0512F]"
          />
        </div>

        <div>
          <div className="mb-1 flex items-baseline justify-between text-[13px]">
            <label htmlFor="hp-bs" className="text-ink-secondary">
              {dict.lab.batchSize}
            </label>
            <span className="font-mono text-ink">{batchSize}</span>
          </div>
          <input
            id="hp-bs"
            type="range"
            min={0}
            max={BATCH_OPTIONS.length - 1}
            step={1}
            value={batchIndex}
            onChange={(e) => setBatchIndex(Number(e.target.value))}
            className="w-full accent-[#C0512F]"
          />
        </div>

        <div>
          <div className="mb-1 flex items-baseline justify-between text-[13px]">
            <label htmlFor="hp-epochs" className="text-ink-secondary">
              {dict.lab.epochs}
            </label>
            <span className="font-mono text-ink">{epochs}</span>
          </div>
          <input
            id="hp-epochs"
            type="range"
            min={10}
            max={200}
            step={5}
            value={epochs}
            onChange={(e) => setEpochs(Number(e.target.value))}
            className="w-full accent-[#C0512F]"
          />
        </div>
      </div>

      {/* Inline Editorial SVG Loss Curve */}
      <div className="relative rounded-[12px] border border-subtle bg-canvas p-3">
        {activePoint && (
          <div className="mb-2 flex items-center justify-between text-[12px]">
            <span className="rounded-[8px] border border-subtle bg-surface px-2.5 py-1 font-mono text-ink">
              Epoch {activePoint.epoch} / Loss: {activePoint.train_loss.toFixed(3)}
            </span>
            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span className="text-accent-ink">Train</span>
              <span className="text-forest-ink">Val ({activePoint.val_loss.toFixed(3)})</span>
            </div>
          </div>
        )}

        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full overflow-visible"
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * SVG_W;
            const ratio = Math.min(1, Math.max(0, (relX - PAD_L) / (SVG_W - PAD_L - PAD_R)));
            const idx = Math.round(ratio * Math.max(0, sim.points.length - 1));
            setHoverIdx(idx);
          }}
          onPointerLeave={() => setHoverIdx(null)}
        >
          {/* Axes */}
          <line
            x1={PAD_L}
            y1={PAD_T}
            x2={PAD_L}
            y2={SVG_H - PAD_B}
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <line
            x1={PAD_L}
            y1={SVG_H - PAD_B}
            x2={SVG_W - PAD_R}
            y2={SVG_H - PAD_B}
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />

          {/* Y axis labels */}
          <text x={PAD_L - 6} y={PAD_T + 8} textAnchor="end" fill="var(--fg-muted)" fontSize="10" fontFamily="monospace">
            {maxLoss.toFixed(1)}
          </text>
          <text x={PAD_L - 6} y={SVG_H - PAD_B} textAnchor="end" fill="var(--fg-muted)" fontSize="10" fontFamily="monospace">
            0.0
          </text>
          <text x={PAD_L} y={SVG_H - 10} fill="var(--fg-muted)" fontSize="10" fontFamily="serif">
            1
          </text>
          <text x={SVG_W - PAD_R} y={SVG_H - 10} textAnchor="end" fill="var(--fg-muted)" fontSize="10" fontFamily="serif">
            Epoch {epochs}
          </text>

          {/* Validation & Training curves */}
          {valPath && (
            <path
              d={valPath}
              fill="none"
              stroke="var(--accent-secondary-ink)"
              strokeWidth="1.25"
              strokeDasharray="4 3"
            />
          )}
          {trainPath && (
            <path
              d={trainPath}
              fill="none"
              stroke="#C0512F"
              strokeWidth="1.75"
            />
          )}

          {activePoint && (
            <circle
              cx={mapX(activePoint.epoch)}
              cy={mapY(activePoint.train_loss)}
              r="3.5"
              fill="#C0512F"
            />
          )}
        </svg>

        {sim.source === "analytical" && (
          <p className="mt-1 text-[11px] text-ink-muted">{dict.lab.offlineSimNotice}</p>
        )}
      </div>
    </section>
  );
};
