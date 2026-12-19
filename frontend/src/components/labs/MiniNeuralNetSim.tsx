"use client";

import React, { useMemo, useState } from "react";

type ActivationKind = "relu" | "sigmoid" | "tanh" | "gelu";

function evalAct(kind: ActivationKind, z: number): { val: number; deriv: number } {
  if (kind === "relu") {
    return { val: z > 0 ? z : 0, deriv: z > 0 ? 1 : 0 };
  }
  if (kind === "sigmoid") {
    const s = 1 / (1 + Math.exp(-Math.max(-15, Math.min(15, z))));
    return { val: s, deriv: s * (1 - s) };
  }
  if (kind === "tanh") {
    const t = Math.tanh(z);
    return { val: t, deriv: 1 - t * t };
  }
  // GELU approximation
  const c = Math.sqrt(2 / Math.PI);
  const inner = c * (z + 0.044715 * z * z * z);
  const th = Math.tanh(inner);
  const val = 0.5 * z * (1 + th);
  const sech2 = 1 - th * th;
  const dInner = c * (1 + 3 * 0.044715 * z * z);
  const deriv = 0.5 * (1 + th) + 0.5 * z * sech2 * dInner;
  return { val, deriv };
}

export const MiniNeuralNetSim: React.FC = () => {
  const [activation, setActivation] = useState<ActivationKind>("relu");
  const [x1, setX1] = useState<number>(1.0);
  const [x2, setX2] = useState<number>(-0.6);
  const [wScale, setWScale] = useState<number>(1.2);
  const [probeZ, setProbeZ] = useState<number>(0.8);

  const networkValues = useMemo(() => {
    const wIn = [
      [0.9 * wScale, -0.5 * wScale],
      [-0.7 * wScale, 1.1 * wScale],
      [0.4 * wScale, 0.8 * wScale],
    ];
    const hidden = wIn.map(([a, b]) => {
      const z = a * x1 + b * x2;
      return evalAct(activation, z).val;
    });
    const wOut = [0.8 * wScale, -0.9 * wScale, 0.7 * wScale];
    const outZ = hidden[0] * wOut[0] + hidden[1] * wOut[1] + hidden[2] * wOut[2];
    const outVal = evalAct("sigmoid", outZ).val;
    return { wIn, hidden, wOut, outVal };
  }, [activation, x1, x2, wScale]);

  const { valPath, derivPath, probeInfo } = useMemo(() => {
    const w = 360;
    const h = 220;
    const toX = (z: number) => 28 + ((z + 4) / 8) * (w - 48);
    const toY = (v: number) => h - 24 - ((v + 1.4) / 5.4) * (h - 44);

    const vPts: string[] = [];
    const dPts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const z = -4 + (i / 80) * 8;
      const res = evalAct(activation, z);
      vPts.push(`${i === 0 ? "M" : "L"} ${toX(z).toFixed(1)} ${toY(res.val).toFixed(1)}`);
      dPts.push(`${i === 0 ? "M" : "L"} ${toX(z).toFixed(1)} ${toY(res.deriv).toFixed(1)}`);
    }

    return {
      valPath: vPts.join(" "),
      derivPath: dPts.join(" "),
      probeInfo: evalAct(activation, probeZ),
    };
  }, [activation, probeZ]);

  const edgeStyle = (weight: number) => ({
    stroke: weight >= 0 ? "#10b981" : "#f43f5e",
    strokeWidth: Math.max(1.2, Math.min(6, Math.abs(weight) * 2.4)),
    opacity: 0.8,
  });

  return (
    <div className="space-y-4">
      <div role="group" aria-label="Pilih fungsi aktivasi" className="flex flex-wrap gap-2">
        {(
          [
            { id: "relu", label: "ReLU" },
            { id: "sigmoid", label: "Sigmoid" },
            { id: "tanh", label: "Tanh" },
            { id: "gelu", label: "GELU" },
          ] as const
        ).map((a) => (
          <button
            key={a.id}
            type="button"
            aria-pressed={activation === a.id}
            onClick={() => setActivation(a.id)}
            className={`rounded-lg border px-3.5 py-1.5 text-xs font-medium min-h-[36px] ${
              activation === a.id
                ? "border-accent-border bg-accent text-white font-semibold"
                : "border-subtle bg-canvas text-ink-muted hover:text-ink"
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Network Topology SVG */}
        <div className="rounded-xl border border-subtle bg-canvas p-4 lg:col-span-6">
          <h3 className="text-xs font-semibold text-ink-secondary">
            Diagram Jaringan Mini (Input -&gt; Hidden -&gt; Output)
          </h3>
          <svg viewBox="0 0 360 220" className="mt-2 h-auto w-full select-none">
            {[65, 155].map((iy, ii) =>
              [42, 110, 178].map((hy, hi) => (
                <line
                  key={`in-${ii}-${hi}`}
                  x1={56}
                  y1={iy}
                  x2={180}
                  y2={hy}
                  {...edgeStyle(networkValues.wIn[hi][ii])}
                />
              ))
            )}
            {[42, 110, 178].map((hy, hi) => (
              <line
                key={`out-${hi}`}
                x1={180}
                y1={hy}
                x2={304}
                y2={110}
                {...edgeStyle(networkValues.wOut[hi])}
              />
            ))}

            {/* Input Nodes */}
            {[
              { y: 65, label: `x1=${x1.toFixed(1)}` },
              { y: 155, label: `x2=${x2.toFixed(1)}` },
            ].map((n, i) => (
              <g key={`in-node-${i}`}>
                <circle cx={56} cy={n.y} r={20} fill="var(--bg-surface)" stroke="#38bdf8" strokeWidth={2} />
                <text x={56} y={n.y + 4} textAnchor="middle" fill="var(--fg-primary)" fontSize={10}>
                  {n.label}
                </text>
              </g>
            ))}

            {/* Hidden Nodes */}
            {[42, 110, 178].map((hy, hi) => (
              <g key={`h-node-${hi}`}>
                <circle cx={180} cy={hy} r={20} fill="var(--bg-surface)" stroke="#6366f1" strokeWidth={2} />
                <text x={180} y={hy + 4} textAnchor="middle" fill="var(--fg-primary)" fontSize={10}>
                  {networkValues.hidden[hi].toFixed(2)}
                </text>
              </g>
            ))}

            {/* Output Node */}
            <circle cx={304} cy={110} r={24} fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth={2.2} />
            <text x={304} y={107} textAnchor="middle" fill="var(--fg-muted)" fontSize={9}>
              Output
            </text>
            <text x={304} y={120} textAnchor="middle" fill="var(--fg-primary)" fontSize={11} fontWeight={700}>
              {networkValues.outVal.toFixed(2)}
            </text>
          </svg>

          <div className="mt-2 grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="nn-x1" className="block text-[11px] text-ink-muted">
                x1 ({x1.toFixed(1)})
              </label>
              <input
                id="nn-x1"
                type="range"
                min={-2}
                max={2}
                step={0.1}
                value={x1}
                onChange={(e) => setX1(parseFloat(e.target.value))}
                className="w-full accent-forest"
              />
            </div>
            <div>
              <label htmlFor="nn-x2" className="block text-[11px] text-ink-muted">
                x2 ({x2.toFixed(1)})
              </label>
              <input
                id="nn-x2"
                type="range"
                min={-2}
                max={2}
                step={0.1}
                value={x2}
                onChange={(e) => setX2(parseFloat(e.target.value))}
                className="w-full accent-forest"
              />
            </div>
            <div>
              <label htmlFor="nn-w" className="block text-[11px] text-ink-muted">
                Skala Bobot ({wScale.toFixed(1)})
              </label>
              <input
                id="nn-w"
                type="range"
                min={0.2}
                max={2.5}
                step={0.1}
                value={wScale}
                onChange={(e) => setWScale(parseFloat(e.target.value))}
                className="w-full accent-accent"
              />
            </div>
          </div>
        </div>

        {/* Activation & Derivative Curves */}
        <div className="rounded-xl border border-subtle bg-canvas p-4 lg:col-span-6">
          <div className="flex items-center justify-between text-xs">
            <h3 className="font-semibold text-ink-secondary">
              Kurva Aktivasi f(z) &amp; Turunannya f&apos;(z)
            </h3>
            <span className="font-mono text-[11px] text-ink-secondary">
              z={probeZ.toFixed(1)} | f&apos;={probeInfo.deriv.toFixed(3)}
            </span>
          </div>

          <svg viewBox="0 0 360 220" className="mt-2 h-auto w-full select-none">
            <line
              x1={28}
              y1={220 - 24 - ((0 + 1.4) / 5.4) * (220 - 44)}
              x2={340}
              y2={220 - 24 - ((0 + 1.4) / 5.4) * (220 - 44)}
              stroke="var(--border-subtle)"
              strokeWidth={1}
            />
            <line
              x1={28 + ((0 + 4) / 8) * (360 - 48)}
              y1={20}
              x2={28 + ((0 + 4) / 8) * (360 - 48)}
              y2={196}
              stroke="var(--border-subtle)"
              strokeWidth={1}
            />

            <path d={valPath} fill="none" stroke="#38bdf8" strokeWidth={2.4} />
            <path d={derivPath} fill="none" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 3" />

            <line
              x1={28 + ((probeZ + 4) / 8) * (360 - 48)}
              y1={20}
              x2={28 + ((probeZ + 4) / 8) * (360 - 48)}
              y2={196}
              stroke="var(--fg-primary)"
              strokeWidth={1}
              opacity={0.45}
            />
          </svg>

          <div className="mt-2 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="act-z" className="text-ink-secondary">
                Uji Nilai Input z
              </label>
              <span className="font-mono text-ink">
                f(z) = {probeInfo.val.toFixed(3)}, f&apos;(z) = {probeInfo.deriv.toFixed(3)}
              </span>
            </div>
            <input
              id="act-z"
              type="range"
              min={-4}
              max={4}
              step={0.1}
              value={probeZ}
              onChange={(e) => setProbeZ(parseFloat(e.target.value))}
              className="w-full accent-accent"
            />
            <div className="flex gap-4 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-sky-400" /> Nilai Aktivasi f(z)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-amber-400" /> Turunan Gradien f&apos;(z)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
