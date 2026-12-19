"use client";

import React, { useMemo, useState } from "react";

const PRESET_SENTENCES = [
  "Kucing itu mengejar tikus sampai lelah",
  "Bank itu berdiri tepat di tepi sungai",
  "Model belajar pola penting dari data latih",
];

const NEXT_TOKEN_LOGITS: { token: string; logit: number }[] = [
  { token: "akurat", logit: 4.2 },
  { token: "cepat", logit: 3.6 },
  { token: "stabil", logit: 3.1 },
  { token: "kompleks", logit: 2.3 },
  { token: "unik", logit: 1.4 },
  { token: "tak terduga", logit: 0.7 },
];

// Deterministic semantic vector affinity per word for transparent educational attention weights
function tokenEmbedding(word: string): number[] {
  const lower = word.toLowerCase();
  const v = [0.2, 0.2, 0.2, 0.2];
  if (["kucing", "tikus", "itu"].includes(lower)) v[0] += 1.4;
  if (["mengejar", "berdiri", "belajar"].includes(lower)) v[1] += 1.4;
  if (["sungai", "bank", "tepi"].includes(lower)) v[2] += 1.4;
  if (["model", "pola", "data", "latih", "lelah"].includes(lower)) v[3] += 1.4;
  for (let i = 0; i < lower.length; i++) {
    v[i % 4] += ((lower.charCodeAt(i) % 7) - 3) * 0.12;
  }
  return v;
}

export const TransformerAttentionSim: React.FC = () => {
  const [sentence, setSentence] = useState<string>(PRESET_SENTENCES[1]);
  const [selectedTokenIdx, setSelectedTokenIdx] = useState<number>(0);
  const [temperature, setTemperature] = useState<number>(0.8);
  const [topP, setTopP] = useState<number>(0.9);

  const tokens = useMemo(() => {
    const raw = sentence.trim().split(/\s+/).filter(Boolean).slice(0, 8);
    return raw.length > 0 ? raw : ["Token"];
  }, [sentence]);

  const safeSelectedIdx = Math.min(selectedTokenIdx, tokens.length - 1);

  const attentionMatrix = useMemo(() => {
    const embeds = tokens.map((t) => tokenEmbedding(t));
    return tokens.map((_, qi) => {
      const scores = tokens.map((__, ki) => {
        let dot = 0;
        for (let d = 0; d < 4; d++) dot += embeds[qi][d] * embeds[ki][d];
        return dot / Math.sqrt(4);
      });
      const maxS = Math.max(...scores);
      const exps = scores.map((s) => Math.exp(s - maxS));
      const sum = exps.reduce((a, b) => a + b, 0);
      return exps.map((e) => e / sum);
    });
  }, [tokens]);

  const sampledTokens = useMemo(() => {
    const scaled = NEXT_TOKEN_LOGITS.map((item) => item.logit / Math.max(0.1, temperature));
    const maxL = Math.max(...scaled);
    const exps = scaled.map((s) => Math.exp(s - maxL));
    const sum = exps.reduce((a, b) => a + b, 0);

    let cum = 0;
    return NEXT_TOKEN_LOGITS.map((item, idx) => {
      const prob = exps[idx] / sum;
      const included = cum < topP || idx === 0;
      cum += prob;
      return {
        token: item.token,
        prob,
        included,
      };
    });
  }, [temperature, topP]);

  const activeRow = attentionMatrix[safeSelectedIdx] ?? [];

  return (
    <div className="space-y-5">
      {/* Sentence input & presets */}
      <div className="space-y-2 rounded-xl border border-subtle bg-surface p-4">
        <div className="flex flex-wrap gap-1.5">
          {PRESET_SENTENCES.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setSentence(p);
                setSelectedTokenIdx(0);
              }}
              className="rounded-lg border border-subtle bg-canvas px-2.5 py-1 text-[11px] text-ink-secondary hover:border-accent-border hover:text-white"
            >
              {p}
            </button>
          ))}
        </div>

        <label htmlFor="tf-sentence" className="block pt-1 text-xs font-medium text-ink-secondary">
          Kalimat Input (maksimal 8 token)
        </label>
        <input
          id="tf-sentence"
          type="text"
          value={sentence}
          onChange={(e) => {
            setSentence(e.target.value);
            setSelectedTokenIdx(0);
          }}
          className="w-full rounded-lg border border-subtle bg-canvas px-3 py-2 text-xs text-ink focus:border-accent-border focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Attention Focus & Heatmap */}
        <div className="space-y-4 rounded-xl border border-subtle bg-canvas p-4 lg:col-span-7">
          <div>
            <h3 className="text-xs font-semibold text-ink-secondary">
              1. Klik Token untuk Melihat Fokus Self-Attention
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {tokens.map((tok, idx) => {
                const weight = activeRow[idx] ?? 0;
                const isSelected = idx === safeSelectedIdx;
                return (
                  <button
                    key={`${tok}-${idx}`}
                    type="button"
                    onClick={() => setSelectedTokenIdx(idx)}
                    style={{
                      backgroundColor: isSelected
                        ? "rgba(255, 106, 0, 0.22)"
                        : `rgba(139, 92, 246, ${(0.08 + weight * 0.7).toFixed(2)})`,
                    }}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all ${
                      isSelected
                        ? "border-accent-border text-ink ring-1 ring-accent-border"
                        : "border-subtle text-ink-secondary hover:border-accent-border"
                    }`}
                  >
                    <span>{tok}</span>
                    <span className="ml-1.5 font-mono text-[10px] text-ink-secondary">
                      {Math.round(weight * 100)}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-medium text-ink-secondary">
              Matriks Heatmap Bobot Attention ({tokens.length} x {tokens.length})
            </h4>
            <div className="mt-2 overflow-x-auto">
              <div
                className="inline-grid gap-1"
                style={{
                  gridTemplateColumns: `80px repeat(${tokens.length}, minmax(44px, 1fr))`,
                }}
              >
                <div />
                {tokens.map((t, i) => (
                  <div
                    key={`col-${i}`}
                    className="truncate text-center text-[10px] font-mono text-ink-muted"
                  >
                    {t}
                  </div>
                ))}

                {tokens.map((rowTok, r) => (
                  <React.Fragment key={`row-${r}`}>
                    <div className="flex items-center truncate pr-2 text-[11px] font-mono text-ink-secondary">
                      {rowTok}
                    </div>
                    {tokens.map((_, c) => {
                      const val = attentionMatrix[r]?.[c] ?? 0;
                      return (
                        <div
                          key={`cell-${r}-${c}`}
                          style={{
                            backgroundColor: `rgba(139, 92, 246, ${(0.1 + val * 0.85).toFixed(2)})`,
                          }}
                          className={`flex h-8 items-center justify-center rounded border font-mono text-[10px] text-ink ${
                            r === safeSelectedIdx ? "border-accent-border" : "border-subtle"
                          }`}
                        >
                          {val.toFixed(2)}
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Next-Token Sampling */}
        <div className="space-y-4 rounded-xl border border-subtle bg-surface p-4 lg:col-span-5">
          <h3 className="text-xs font-semibold text-ink">
            2. Simulasi Next-Token Sampling
          </h3>

          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="tf-temp" className="font-medium text-ink-secondary">
                Temperature (T)
              </label>
              <span className="font-mono font-semibold text-ink">
                {temperature.toFixed(2)}
              </span>
            </div>
            <input
              id="tf-temp"
              type="range"
              min={0.1}
              max={2.0}
              step={0.05}
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="mt-1.5 w-full accent-accent"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="tf-topp" className="font-medium text-ink-secondary">
                Top-P (Nucleus Sampling)
              </label>
              <span className="font-mono font-semibold text-ink">{topP.toFixed(2)}</span>
            </div>
            <input
              id="tf-topp"
              type="range"
              min={0.2}
              max={1.0}
              step={0.05}
              value={topP}
              onChange={(e) => setTopP(parseFloat(e.target.value))}
              className="mt-1.5 w-full accent-accent"
            />
          </div>

          <div className="space-y-2 pt-1">
            {sampledTokens.map((item) => (
              <div key={item.token} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={`font-mono ${
                      item.included ? "font-semibold text-ink" : "text-ink-muted line-through"
                    }`}
                  >
                    &quot;{item.token}&quot;
                  </span>
                  <span className="font-mono text-[11px] text-ink-secondary">
                    {(item.prob * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-canvas">
                  <div
                    className={`h-full rounded-full transition-all duration-150 ${
                      item.included ? "bg-emerald-500" : "bg-elevated"
                    }`}
                    style={{ width: `${(item.prob * 100).toFixed(1)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
