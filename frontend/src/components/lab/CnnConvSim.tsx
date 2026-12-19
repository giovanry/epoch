"use client";

import React, { useMemo, useState } from "react";

type InputPresetKey = "vertical" | "horizontal" | "cross" | "box";
type KernelPresetKey = "edge_v" | "edge_h" | "sharpen" | "blur";

const INPUT_PRESETS: Record<InputPresetKey, { label: string; grid: number[][] }> = {
  vertical: {
    label: "Garis Vertikal",
    grid: [
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 1, 0, 0],
    ],
  },
  horizontal: {
    label: "Garis Horizontal",
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ],
  },
  cross: {
    label: "Tanda Silang",
    grid: [
      [1, 0, 0, 0, 0, 1],
      [0, 1, 0, 0, 1, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 1, 0, 0, 1, 0],
      [1, 0, 0, 0, 0, 1],
    ],
  },
  box: {
    label: "Kotak",
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 1, 1, 1, 1, 0],
      [0, 1, 0, 0, 1, 0],
      [0, 1, 0, 0, 1, 0],
      [0, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0],
    ],
  },
};

const KERNEL_PRESETS: Record<KernelPresetKey, { label: string; kernel: number[][] }> = {
  edge_v: {
    label: "Deteksi Tepi Vertikal",
    kernel: [
      [-1, 0, 1],
      [-2, 0, 2],
      [-1, 0, 1],
    ],
  },
  edge_h: {
    label: "Deteksi Tepi Horizontal",
    kernel: [
      [-1, -2, -1],
      [0, 0, 0],
      [1, 2, 1],
    ],
  },
  sharpen: {
    label: "Sharpen",
    kernel: [
      [0, -1, 0],
      [-1, 5, -1],
      [0, -1, 0],
    ],
  },
  blur: {
    label: "Blur",
    kernel: [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ],
  },
};

export const CnnConvSim: React.FC = () => {
  const [inputGrid, setInputGrid] = useState<number[][]>(() =>
    INPUT_PRESETS.vertical.grid.map((row) => [...row])
  );
  const [kernel, setKernel] = useState<number[][]>(() =>
    KERNEL_PRESETS.edge_v.kernel.map((row) => [...row])
  );
  const [activeOutputCell, setActiveOutputCell] = useState<{ r: number; c: number } | null>({
    r: 1,
    c: 1,
  });

  const featureMap = useMemo(() => {
    const out: number[][] = [];
    for (let r = 0; r < 4; r++) {
      const row: number[] = [];
      for (let c = 0; c < 4; c++) {
        let sum = 0;
        for (let kr = 0; kr < 3; kr++) {
          for (let kc = 0; kc < 3; kc++) {
            sum += inputGrid[r + kr][c + kc] * kernel[kr][kc];
          }
        }
        row.push(Number(sum.toFixed(2)));
      }
      out.push(row);
    }
    return out;
  }, [inputGrid, kernel]);

  const maxAbsFeature = useMemo(() => {
    let maxVal = 1;
    for (const row of featureMap) {
      for (const v of row) {
        if (Math.abs(v) > maxVal) maxVal = Math.abs(v);
      }
    }
    return maxVal;
  }, [featureMap]);

  const toggleInputCell = (r: number, c: number) => {
    setInputGrid((prev) =>
      prev.map((row, ri) =>
        ri === r ? row.map((val, ci) => (ci === c ? (val > 0 ? 0 : 1) : val)) : row
      )
    );
  };

  const updateKernelCell = (r: number, c: number, raw: string) => {
    const parsed = raw === "" || raw === "-" ? 0 : Number(raw);
    if (!Number.isFinite(parsed)) return;
    setKernel((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((val, ci) => (ci === c ? parsed : val)) : row))
    );
  };

  const calculationTerms = useMemo(() => {
    if (!activeOutputCell) return null;
    const { r, c } = activeOutputCell;
    const terms: { inputVal: number; kernelVal: number; product: number }[] = [];
    let total = 0;
    for (let kr = 0; kr < 3; kr++) {
      for (let kc = 0; kc < 3; kc++) {
        const inputVal = inputGrid[r + kr][c + kc];
        const kernelVal = kernel[kr][kc];
        const product = Number((inputVal * kernelVal).toFixed(2));
        terms.push({ inputVal, kernelVal, product });
        total += product;
      }
    }
    return {
      r,
      c,
      terms,
      total: Number(total.toFixed(2)),
    };
  }, [activeOutputCell, inputGrid, kernel]);

  return (
    <div className="space-y-5">
      {/* Presets Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-subtle bg-surface p-3.5">
          <div className="text-xs font-medium text-ink-secondary">Preset Pola Input (6x6)</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(Object.keys(INPUT_PRESETS) as InputPresetKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setInputGrid(INPUT_PRESETS[key].grid.map((row) => [...row]))}
                className="rounded-lg border border-subtle bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary transition-colors hover:border-accent-border hover:bg-elevated min-h-[34px]"
              >
                {INPUT_PRESETS[key].label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setInputGrid(Array.from({ length: 6 }, () => Array(6).fill(0)))}
              className="rounded-lg border border-subtle bg-canvas px-2.5 py-1.5 text-xs text-ink-muted transition-colors hover:text-ink min-h-[34px]"
            >
              Kosongkan
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-subtle bg-surface p-3.5">
          <div className="text-xs font-medium text-ink-secondary">Preset Kernel Filter (3x3)</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(Object.keys(KERNEL_PRESETS) as KernelPresetKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setKernel(KERNEL_PRESETS[key].kernel.map((row) => [...row]))}
                className="rounded-lg border border-subtle bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary transition-colors hover:border-accent-border hover:bg-elevated min-h-[34px]"
              >
                {KERNEL_PRESETS[key].label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Three Matrices Side by Side */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 1. Input Image 6x6 */}
        <div className="rounded-xl border border-subtle bg-canvas p-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-ink-secondary">Input Gambar (6 x 6)</h3>
            <span className="text-[11px] text-ink-muted">Klik sel untuk ubah 0/1</span>
          </div>
          <div className="mt-3 grid grid-cols-6 gap-1.5 max-w-[276px] mx-auto">
            {inputGrid.map((row, r) =>
              row.map((val, c) => {
                const inWindow =
                  activeOutputCell !== null &&
                  r >= activeOutputCell.r &&
                  r < activeOutputCell.r + 3 &&
                  c >= activeOutputCell.c &&
                  c < activeOutputCell.c + 3;
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => toggleInputCell(r, c)}
                    aria-label={`Piksel baris ${r + 1} kolom ${c + 1}, nilai ${val}`}
                    className={`aspect-square rounded-md border font-mono text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      val > 0
                        ? "bg-accent text-white"
                        : "bg-surface text-ink-muted"
                    } ${
                      inWindow
                        ? "border-accent-border ring-2 ring-accent-border"
                        : "border-subtle hover:border-accent-border"
                    }`}
                  >
                    {val}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* 2. Kernel Filter 3x3 */}
        <div className="rounded-xl border border-subtle bg-canvas p-4 lg:col-span-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-ink-secondary">Kernel (3 x 3)</h3>
            <span className="text-[11px] text-ink-muted">Bisa diedit</span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 max-w-[196px] mx-auto">
            {kernel.map((row, r) =>
              row.map((val, c) => (
                <input
                  key={`${r}-${c}`}
                  type="number"
                  step="any"
                  aria-label={`Bobot kernel baris ${r + 1} kolom ${c + 1}`}
                  value={val}
                  onChange={(e) => updateKernelCell(r, c, e.target.value)}
                  className="h-12 w-full rounded-lg border border-subtle bg-surface text-center font-mono text-xs font-semibold text-ink focus:border-accent-border focus:outline-none"
                />
              ))
            )}
          </div>
        </div>

        {/* 3. Feature Map Output 4x4 */}
        <div className="rounded-xl border border-subtle bg-canvas p-4 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-ink-secondary">Feature Map Hasil (4 x 4)</h3>
            <span className="text-[11px] text-ink-muted">Sorot sel untuk rincian</span>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2 max-w-[240px] mx-auto">
            {featureMap.map((row, r) =>
              row.map((val, c) => {
                const isActive = activeOutputCell?.r === r && activeOutputCell?.c === c;
                const intensity = Math.min(1, Math.abs(val) / maxAbsFeature);
                const bgStyle =
                  val > 0
                    ? `rgba(16, 185, 129, ${(0.12 + intensity * 0.35).toFixed(2)})`
                    : val < 0
                      ? `rgba(244, 63, 94, ${(0.12 + intensity * 0.35).toFixed(2)})`
                      : "#18181b";

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onMouseEnter={() => setActiveOutputCell({ r, c })}
                    onFocus={() => setActiveOutputCell({ r, c })}
                    onClick={() => setActiveOutputCell({ r, c })}
                    aria-label={`Feature map baris ${r + 1} kolom ${c + 1}, hasil ${val}`}
                    style={{ backgroundColor: bgStyle }}
                    className={`aspect-square rounded-lg border font-mono text-xs font-semibold text-ink transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border ${
                      isActive ? "border-accent-border ring-2 ring-accent-border" : "border-subtle"
                    }`}
                  >
                    {val}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Dot Product Calculation Breakdown */}
      <div className="rounded-xl border border-subtle bg-surface p-4">
        {calculationTerms ? (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink-secondary">
                Rincian Dot Product untuk Sel ({calculationTerms.r + 1}, {calculationTerms.c + 1})
              </span>
              <span className="font-mono font-bold text-forest-ink">
                Total = {calculationTerms.total}
              </span>
            </div>
            <div className="rounded-lg border border-subtle bg-canvas px-3 py-2.5 font-mono text-xs leading-relaxed text-ink-secondary overflow-x-auto">
              {calculationTerms.terms
                .map((t) => `(${t.inputVal} x ${t.kernelVal})`)
                .join(" + ")}{" "}
              = <span className="font-bold text-ink">{calculationTerms.total}</span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-ink-muted">
            Arahkan kursor atau pilih salah satu sel pada Feature Map 4x4 untuk melihat area 3x3 yang disorot beserta perkalian elemen-per-elemennya.
          </p>
        )}
      </div>
    </div>
  );
};
