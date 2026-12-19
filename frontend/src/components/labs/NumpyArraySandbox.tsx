"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { SPRING_GENTLE } from "@/lib/motion-presets";

type SandboxOp = "1d" | "reshape_2x3" | "reshape_3x2" | "transpose" | "slice" | "broadcast" | "tensor_3d";

interface GridCell {
  id: number;
  value: number;
  highlighted: boolean;
}

const OP_INFO: Record<
  SandboxOp,
  { label: string; shape: string; code: string; desc: string }
> = {
  "1d": {
    label: "1D Array (6,)",
    shape: "(6,)",
    code: "arr = np.array([1, 2, 3, 4, 5, 6])",
    desc: "Deretan satu baris berisi 6 angka berurutan.",
  },
  reshape_2x3: {
    label: "reshape(2, 3)",
    shape: "(2, 3)",
    code: "arr.reshape(2, 3)",
    desc: "Mengatur ulang 6 elemen menjadi 2 baris dan 3 kolom tanpa mengubah nilainya.",
  },
  reshape_3x2: {
    label: "reshape(3, 2)",
    shape: "(3, 2)",
    code: "arr.reshape(3, 2)",
    desc: "Membentuk 3 baris dan 2 kolom dari 6 angka yang sama.",
  },
  transpose: {
    label: "Transpose (arr.T)",
    shape: "(3, 2)",
    code: "arr.reshape(2, 3).T",
    desc: "Menukar posisi baris menjadi kolom dan kolom menjadi baris.",
  },
  slice: {
    label: "Slicing arr[0, 1:3]",
    shape: "(2,)",
    code: "mat = arr.reshape(2, 3)\nmat[0, 1:3]  # Elemen indeks 1 dan 2 di baris 0",
    desc: "Mengambil potongan spesifik hanya di baris pertama (indeks 0), kolom 1 sampai sebelum 3.",
  },
  broadcast: {
    label: "Broadcasting (+ 10)",
    shape: "(2, 3)",
    code: "arr.reshape(2, 3) + 10",
    desc: "NumPy menyebar angka 10 ke setiap sel matriks sekaligus tanpa perlu loop.",
  },
  tensor_3d: {
    label: "Tensor 3D (2, 2, 3)",
    shape: "(2, 2, 3)",
    code: "np.arange(1, 13).reshape(2, 2, 3)",
    desc: "Tumpukan 2 lapisan matriks berukuran 2x3, seperti dua lembar kertas angka.",
  },
};

const CELL_COLORS = [
  "bg-elevated border-accent-border text-ink",
  "bg-forest/20 border-forest-ink/40 text-forest-ink",
  "bg-accent/15 border-accent-border text-accent-ink",
  "bg-elevated border-subtle text-ink",
  "bg-teal-950/60 border-teal-600/50 text-teal-200",
  "bg-orange-950/60 border-orange-600/50 text-orange-200",
];

export const NumpyArraySandbox: React.FC = () => {
  const [op, setOp] = useState<SandboxOp>("reshape_2x3");
  const [broadcastStep, setBroadcastStep] = useState(10);

  const info = OP_INFO[op];

  const rows2D = useMemo<GridCell[][]>(() => {
    const base = [1, 2, 3, 4, 5, 6];
    if (op === "1d") {
      return [base.map((v, i) => ({ id: i, value: v, highlighted: true }))];
    }
    if (op === "reshape_2x3") {
      return [
        [0, 1, 2].map((i) => ({ id: i, value: base[i], highlighted: true })),
        [3, 4, 5].map((i) => ({ id: i, value: base[i], highlighted: true })),
      ];
    }
    if (op === "reshape_3x2") {
      return [
        [0, 1].map((i) => ({ id: i, value: base[i], highlighted: true })),
        [2, 3].map((i) => ({ id: i, value: base[i], highlighted: true })),
        [4, 5].map((i) => ({ id: i, value: base[i], highlighted: true })),
      ];
    }
    if (op === "transpose") {
      return [
        [0, 3].map((i) => ({ id: i, value: base[i], highlighted: true })),
        [1, 4].map((i) => ({ id: i, value: base[i], highlighted: true })),
        [2, 5].map((i) => ({ id: i, value: base[i], highlighted: true })),
      ];
    }
    if (op === "slice") {
      return [
        [0, 1, 2].map((i) => ({
          id: i,
          value: base[i],
          highlighted: i === 1 || i === 2,
        })),
        [3, 4, 5].map((i) => ({ id: i, value: base[i], highlighted: false })),
      ];
    }
    if (op === "broadcast") {
      return [
        [0, 1, 2].map((i) => ({
          id: i,
          value: base[i] + broadcastStep,
          highlighted: true,
        })),
        [3, 4, 5].map((i) => ({
          id: i,
          value: base[i] + broadcastStep,
          highlighted: true,
        })),
      ];
    }
    return [];
  }, [op, broadcastStep]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(OP_INFO) as SandboxOp[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setOp(key)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              op === key
                ? "bg-accent text-white font-semibold"
                : "border border-subtle bg-surface text-ink-secondary hover:border-accent-border"
            }`}
          >
            {OP_INFO[key].label}
          </button>
        ))}
      </div>

      {op === "broadcast" && (
        <label className="flex max-w-sm items-center gap-3 rounded-lg border border-subtle bg-canvas px-3 py-2 text-xs text-ink-secondary">
          <span>Angka penambah:</span>
          <input
            type="range"
            min={0}
            max={20}
            step={5}
            value={broadcastStep}
            onChange={(e) => setBroadcastStep(Number(e.target.value))}
            className="flex-1 accent-accent"
          />
          <span className="font-mono font-semibold text-accent-ink">+{broadcastStep}</span>
        </label>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-subtle bg-canvas p-4 lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-ink-secondary">Visualisasi Bentuk Memori</span>
            <span className="rounded bg-elevated px-2 py-0.5 font-mono text-accent-ink">
              shape: {info.shape}
            </span>
          </div>

          {op === "tensor_3d" ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[0, 1].map((layerIdx) => (
                <div
                  key={layerIdx}
                  className="rounded-xl border border-subtle bg-surface p-3 space-y-2"
                >
                  <div className="font-mono text-[11px] text-ink-muted">
                    Lapisan [{layerIdx}] (2x3)
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {Array.from({ length: 6 }, (_, k) => layerIdx * 6 + k + 1).map((val, cIdx) => (
                      <motion.div
                        key={val}
                        layout
                        transition={SPRING_GENTLE}
                        className={`flex h-12 items-center justify-center rounded-lg border font-mono text-sm font-bold ${CELL_COLORS[cIdx % CELL_COLORS.length]}`}
                      >
                        {val}
                      </motion.div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {rows2D.map((row, rIdx) => (
                <div
                  key={rIdx}
                  className="grid gap-2"
                  style={{ gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))` }}
                >
                  {row.map((cell) => (
                    <motion.div
                      key={cell.id}
                      layoutId={`np-cell-${cell.id}`}
                      transition={SPRING_GENTLE}
                      className={`flex h-14 flex-col items-center justify-center rounded-xl border font-mono transition-opacity ${
                        CELL_COLORS[cell.id % CELL_COLORS.length]
                      } ${cell.highlighted ? "opacity-100 ring-1 ring-accent-border" : "opacity-35"}`}
                    >
                      <span className="text-base font-bold">{cell.value}</span>
                      <span className="text-[10px] opacity-80">
                        asal #{cell.id}
                      </span>
                    </motion.div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-subtle bg-canvas p-4 lg:col-span-5 space-y-3">
          <div className="text-xs font-semibold text-ink">Kode Python NumPy</div>
          <pre className="overflow-x-auto rounded-lg border border-subtle bg-surface p-3 font-mono text-xs text-ink">
            <code>{info.code}</code>
          </pre>
          <p className="text-xs leading-relaxed text-ink-secondary">{info.desc}</p>
        </div>
      </div>
    </div>
  );
};
