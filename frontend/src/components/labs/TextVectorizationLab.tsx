"use client";

import React, { useMemo, useState } from "react";
import { MarkdownMath } from "@/components/reading/MarkdownMath";

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 0);
}

/** Interactive matrix comparing BoW, TF-IDF, and BM25 weights across editable short documents. */
export const TextVectorizationLab: React.FC = () => {
  const [docs, setDocs] = useState<[string, string, string]>([
    "model transformer belajar konteks kalimat panjang",
    "model cnn belajar fitur citra dan tepi objek",
    "vektorisasi teks tf idf dan bm25 untuk pencarian dokumen",
  ]);
  const [query, setQuery] = useState("model teks");
  const [mode, setMode] = useState<"bow" | "tfidf" | "bm25">("tfidf");
  const [k1, setK1] = useState(1.5);
  const [b, setB] = useState(0.75);

  const analysis = useMemo(() => {
    const tokenized = docs.map(tokenize);
    const N = tokenized.length;
    const avgdl = tokenized.reduce((s, t) => s + t.length, 0) / Math.max(1, N);
    const vocab = Array.from(new Set([...tokenized.flat(), ...tokenize(query)])).slice(0, 12);

    const dfMap = new Map<string, number>();
    for (const term of vocab) {
      const df = tokenized.filter((doc) => doc.includes(term)).length;
      dfMap.set(term, df);
    }

    const matrix = vocab.map((term) => {
      const df = dfMap.get(term) ?? 0;
      const weights = tokenized.map((doc) => {
        const tf = doc.filter((w) => w === term).length;
        if (mode === "bow") return tf;
        if (mode === "tfidf") return tf * Math.log((N + 1) / (df + 1));
        const idf = Math.log((N - df + 0.5) / (df + 0.5) + 1);
        const denom = tf + k1 * (1 - b + (b * doc.length) / Math.max(1, avgdl));
        return tf > 0 ? idf * ((tf * (k1 + 1)) / Math.max(1e-6, denom)) : 0;
      });
      return { term, df, weights };
    });

    const maxWeight = Math.max(
      ...matrix.flatMap((r) => r.weights.map((w) => Math.abs(w))),
      1e-6
    );
    const queryTerms = new Set(tokenize(query));
    const docScores = [0, 1, 2].map((docIdx) =>
      matrix
        .filter((r) => queryTerms.has(r.term))
        .reduce((sum, r) => sum + r.weights[docIdx], 0)
    );

    return { matrix, maxWeight, docScores, queryTerms };
  }, [docs, query, mode, k1, b]);

  return (
    <div className="epoch-card space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-subtle pb-4">
        <div>
          <p className="epoch-meta-tag text-forest-ink">Simulator 04 · Representasi Teks (NLP)</p>
          <h3 className="font-serif text-[24px] font-normal text-ink">
            Text Vectorization: BoW, TF-IDF &amp; BM25
          </h3>
        </div>
        <a
          href="https://www.youtube.com/watch?v=aGBh33NnEho"
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-[11px] text-ink-muted hover:text-accent-ink"
        >
          Referensi: @InferML (TF-IDF)
        </a>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["bow", "BoW"],
                ["tfidf", "TF-IDF"],
                ["bm25", "BM25"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`min-h-[38px] rounded-[8px] border px-3 text-[12px] font-medium ${
                  mode === id
                    ? "border-accent-border bg-accent text-white"
                    : "border-subtle bg-canvas text-ink-secondary hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {docs.map((doc, idx) => (
              <label key={idx} className="block space-y-1">
                <span className="font-mono text-[11px] text-ink-muted">Dokumen D{idx + 1}</span>
                <input
                  type="text"
                  value={doc}
                  onChange={(e) => {
                    const next: [string, string, string] = [...docs] as [string, string, string];
                    next[idx] = e.target.value;
                    setDocs(next);
                  }}
                  className="w-full rounded-[8px] border border-subtle bg-canvas px-3 py-2 text-[13px] text-ink"
                />
              </label>
            ))}
          </div>

          <label className="block space-y-1">
            <span className="font-mono text-[11px] text-ink-muted">Kueri Pencarian</span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-[8px] border border-accent-border bg-canvas px-3 py-2 text-[13px] text-ink"
            />
          </label>

          {mode === "bm25" && (
            <div className="grid grid-cols-2 gap-3 rounded-[10px] border border-subtle bg-canvas p-3">
              <div>
                <label htmlFor="bm25-k1" className="flex justify-between font-mono text-[11px] text-ink">
                  <span>k1</span>
                  <span>{k1.toFixed(1)}</span>
                </label>
                <input
                  id="bm25-k1"
                  type="range"
                  min={0.5}
                  max={3.0}
                  step={0.1}
                  value={k1}
                  onChange={(e) => setK1(Number(e.target.value))}
                  className="w-full accent-[#C0512F]"
                />
              </div>
              <div>
                <label htmlFor="bm25-b" className="flex justify-between font-mono text-[11px] text-ink">
                  <span>b</span>
                  <span>{b.toFixed(2)}</span>
                </label>
                <input
                  id="bm25-b"
                  type="range"
                  min={0.0}
                  max={1.0}
                  step={0.05}
                  value={b}
                  onChange={(e) => setB(Number(e.target.value))}
                  className="w-full accent-[#2F5B4F]"
                />
              </div>
            </div>
          )}

          <div className="rounded-[12px] border border-subtle bg-canvas p-3 text-[12px]">
            <MarkdownMath
              content={
                mode === "tfidf"
                  ? `$$\\text{TF-IDF}(t,d) = \\text{tf}(t,d) \\times \\log\\left(\\frac{N+1}{\\text{df}(t)+1}\\right)$$`
                  : mode === "bm25"
                  ? `$$\\text{BM25}(t,d) = \\text{IDF}(t)\\cdot\\frac{\\text{tf}(k_1+1)}{\\text{tf}+k_1(1-b+b\\cdot |d|/\\text{avgdl})}$$`
                  : `$$\\text{BoW}(t,d) = \\text{count}(t, d)$$`
              }
            />
          </div>
        </div>

        <div className="space-y-3 lg:col-span-7 overflow-x-auto">
          <div className="grid grid-cols-3 gap-2">
            {analysis.docScores.map((score, i) => (
              <div key={i} className="rounded-[10px] border border-subtle bg-canvas px-3 py-2">
                <p className="font-mono text-[10px] text-ink-muted">Skor Kueri D{i + 1}</p>
                <p className="font-serif-num text-[22px] text-ink">{score.toFixed(2)}</p>
              </div>
            ))}
          </div>

          <table className="w-full border-collapse font-mono text-[12px]">
            <thead>
              <tr className="border-b border-subtle text-left text-ink-muted">
                <th className="py-2 pr-2">Token</th>
                <th className="py-2 px-2">df</th>
                <th className="py-2 px-2 text-right">D1</th>
                <th className="py-2 px-2 text-right">D2</th>
                <th className="py-2 px-2 text-right">D3</th>
              </tr>
            </thead>
            <tbody>
              {analysis.matrix.map((row) => {
                const isQ = analysis.queryTerms.has(row.term);
                return (
                  <tr
                    key={row.term}
                    className={`border-b border-subtle/60 ${isQ ? "text-accent-ink font-semibold" : "text-ink"}`}
                  >
                    <td className="py-1.5 pr-2">{row.term}</td>
                    <td className="py-1.5 px-2 text-ink-muted">{row.df}</td>
                    {row.weights.map((w, i) => {
                      const intensity = Math.min(0.32, (Math.abs(w) / analysis.maxWeight) * 0.32);
                      return (
                        <td
                          key={i}
                          style={{
                            backgroundColor:
                              w > 0 ? `rgba(47, 91, 79, ${intensity.toFixed(3)})` : "transparent",
                          }}
                          className="py-1.5 px-2 text-right rounded-[4px]"
                        >
                          {w.toFixed(2)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
