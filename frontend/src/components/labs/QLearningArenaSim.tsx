"use client";

import React, { useMemo, useState } from "react";
import { FastForwardMark as FastForward, PlayMark as Play, ResetMark as RotateCcw } from "@/lib/icons";

type CellKind = "empty" | "wall" | "trap" | "goal";
type PaintBrush = "wall" | "trap" | "goal" | "empty";

const GRID_SIZE = 6;
const ACTIONS: { dr: number; dc: number; arrow: string }[] = [
  { dr: -1, dc: 0, arrow: "↑" },
  { dr: 0, dc: 1, arrow: "→" },
  { dr: 1, dc: 0, arrow: "↓" },
  { dr: 0, dc: -1, arrow: "←" },
];

function createDefaultGrid(): CellKind[][] {
  const grid: CellKind[][] = Array.from({ length: GRID_SIZE }, () =>
    Array(GRID_SIZE).fill("empty")
  );
  grid[1][1] = "wall";
  grid[2][1] = "wall";
  grid[3][3] = "wall";
  grid[2][4] = "trap";
  grid[4][2] = "trap";
  grid[5][5] = "goal";
  return grid;
}

function createZeroQ(): number[][][] {
  return Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => [0, 0, 0, 0])
  );
}

export const QLearningArenaSim: React.FC = () => {
  const [grid, setGrid] = useState<CellKind[][]>(() => createDefaultGrid());
  const [qTable, setQTable] = useState<number[][][]>(() => createZeroQ());
  const [brush, setBrush] = useState<PaintBrush>("wall");
  const [alpha, setAlpha] = useState<number>(0.2);
  const [gamma, setGamma] = useState<number>(0.9);
  const [epsilon, setEpsilon] = useState<number>(0.2);
  const [episodesTrained, setEpisodesTrained] = useState<number>(0);

  const runEpisodes = (count: number) => {
    const nextQ = qTable.map((row) => row.map((acts) => [...acts]));

    for (let ep = 0; ep < count; ep++) {
      let r = 0;
      let c = 0;
      for (let step = 0; step < 60; step++) {
        const cellType = grid[r][c];
        if (cellType === "goal" || cellType === "trap") break;

        let actIdx = 0;
        if (Math.random() < epsilon) {
          actIdx = Math.floor(Math.random() * 4);
        } else {
          const vals = nextQ[r][c];
          let maxV = Math.max(...vals);
          const ties = vals
            .map((v, i) => (v === maxV ? i : -1))
            .filter((i) => i >= 0);
          actIdx = ties[Math.floor(Math.random() * ties.length)] ?? 0;
        }

        const act = ACTIONS[actIdx];
        let nr = Math.max(0, Math.min(GRID_SIZE - 1, r + act.dr));
        let nc = Math.max(0, Math.min(GRID_SIZE - 1, c + act.dc));
        if (grid[nr][nc] === "wall") {
          nr = r;
          nc = c;
        }

        const dest = grid[nr][nc];
        const reward = dest === "goal" ? 10 : dest === "trap" ? -10 : -0.1;
        const isDone = dest === "goal" || dest === "trap";
        const nextMax = isDone ? 0 : Math.max(...nextQ[nr][nc]);

        nextQ[r][c][actIdx] += alpha * (reward + gamma * nextMax - nextQ[r][c][actIdx]);
        r = nr;
        c = nc;
        if (isDone) break;
      }
    }

    setQTable(nextQ);
    setEpisodesTrained((prev) => prev + count);
  };

  const handleCellClick = (r: number, c: number) => {
    if (r === 0 && c === 0) return; // Keep start corner open
    setGrid((prev) =>
      prev.map((row, ri) =>
        ri === r ? row.map((cell, ci) => (ci === c ? brush : cell)) : row
      )
    );
  };

  const resetAll = (clearWalls = false) => {
    if (clearWalls) setGrid(createDefaultGrid());
    setQTable(createZeroQ());
    setEpisodesTrained(0);
  };

  const cellMetrics = useMemo(() => {
    return qTable.map((row) =>
      row.map((acts) => {
        const bestVal = Math.max(...acts);
        const bestIdx = acts.indexOf(bestVal);
        return {
          bestVal,
          arrow: ACTIONS[bestIdx]?.arrow ?? "→",
        };
      })
    );
  }, [qTable]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label="Pilih kuas petak grid" className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "wall", label: "Gambar Dinding" },
              { id: "trap", label: "Jebakan (-10)" },
              { id: "goal", label: "Tujuan (+10)" },
              { id: "empty", label: "Hapus Petak" },
            ] as const
          ).map((b) => (
            <button
              key={b.id}
              type="button"
              aria-pressed={brush === b.id}
              onClick={() => setBrush(b.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium min-h-[34px] ${
                brush === b.id
                  ? "border-accent-border bg-accent text-white font-semibold"
                  : "border-subtle bg-canvas text-ink-muted hover:text-ink"
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        <span className="font-mono text-xs text-ink-secondary">
          Episode terlatih: <strong className="text-ink">{episodesTrained}</strong>
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col items-center rounded-xl border border-subtle bg-canvas p-4 lg:col-span-6">
          <div className="grid grid-cols-6 gap-1.5 w-full max-w-[330px]">
            {grid.map((row, r) =>
              row.map((cell, c) => {
                const isStart = r === 0 && c === 0;
                const { bestVal, arrow } = cellMetrics[r][c];
                const intensity = Math.min(1, Math.max(0, (bestVal + 2) / 12));

                let bgStyle = "#18181b";
                if (cell === "empty" && episodesTrained > 0) {
                  bgStyle =
                    bestVal >= 0
                      ? `rgba(16, 185, 129, ${(0.08 + intensity * 0.35).toFixed(2)})`
                      : `rgba(244, 63, 94, 0.18)`;
                }

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => handleCellClick(r, c)}
                    aria-label={`Petak ${r + 1},${c + 1}: ${cell}`}
                    style={cell === "empty" ? { backgroundColor: bgStyle } : undefined}
                    className={`aspect-square rounded-lg border flex flex-col items-center justify-center text-xs font-semibold transition-colors ${
                      cell === "wall"
                        ? "border-subtle bg-elevated text-ink-secondary"
                        : cell === "trap"
                          ? "border-accent-border bg-accent/15 text-accent-ink"
                          : cell === "goal"
                            ? "border-forest-ink/40 bg-forest/20 text-forest-ink"
                            : isStart
                              ? "border-sky-500/60 text-ink"
                              : "border-subtle text-ink-secondary hover:border-accent-border"
                    }`}
                  >
                    {cell === "wall" ? (
                      <span className="text-[10px]">Dinding</span>
                    ) : cell === "trap" ? (
                      <span>-10</span>
                    ) : cell === "goal" ? (
                      <span>+10</span>
                    ) : (
                      <>
                        <span className="text-sm leading-none">
                          {isStart && episodesTrained === 0 ? "Mulai" : arrow}
                        </span>
                        <span className="mt-0.5 font-mono text-[9px] text-ink-secondary">
                          {episodesTrained > 0 ? bestVal.toFixed(1) : isStart ? "Start" : ""}
                        </span>
                      </>
                    )}
                  </button>
                );
              })
            )}
          </div>
          <p className="mt-2.5 text-[11px] text-ink-muted">
            Klik petak untuk menggambar rintangan. Panah menunjukkan aksi terbaik Q(s,a).
          </p>
        </div>

        <div className="space-y-4 rounded-xl border border-subtle bg-surface p-4 lg:col-span-6">
          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="rl-alpha" className="font-medium text-ink-secondary">
                Learning Rate (alpha)
              </label>
              <span className="font-mono font-semibold text-ink">{alpha.toFixed(2)}</span>
            </div>
            <input
              id="rl-alpha"
              type="range"
              min={0.05}
              max={0.9}
              step={0.05}
              value={alpha}
              onChange={(e) => setAlpha(parseFloat(e.target.value))}
              className="mt-1.5 w-full accent-accent"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="rl-gamma" className="font-medium text-ink-secondary">
                Discount Factor (gamma)
              </label>
              <span className="font-mono font-semibold text-ink">{gamma.toFixed(2)}</span>
            </div>
            <input
              id="rl-gamma"
              type="range"
              min={0.1}
              max={0.99}
              step={0.01}
              value={gamma}
              onChange={(e) => setGamma(parseFloat(e.target.value))}
              className="mt-1.5 w-full accent-forest"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="rl-eps" className="font-medium text-ink-secondary">
                Eksplorasi (epsilon)
              </label>
              <span className="font-mono font-semibold text-ink">{epsilon.toFixed(2)}</span>
            </div>
            <input
              id="rl-eps"
              type="range"
              min={0.0}
              max={0.9}
              step={0.05}
              value={epsilon}
              onChange={(e) => setEpsilon(parseFloat(e.target.value))}
              className="mt-1.5 w-full accent-accent"
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => runEpisodes(1)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-subtle bg-elevated px-3 py-2 text-xs font-medium text-ink hover:bg-elevated min-h-[38px]"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Latih 1 Episode</span>
            </button>
            <button
              type="button"
              onClick={() => runEpisodes(100)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-white hover:opacity-90 min-h-[38px]"
            >
              <FastForward className="h-3.5 w-3.5" />
              <span>Latih 100 Episode</span>
            </button>
            <button
              type="button"
              onClick={() => resetAll(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-subtle bg-canvas px-3 py-2 text-xs font-medium text-ink-secondary hover:bg-elevated min-h-[38px]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
