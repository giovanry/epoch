"use client";

import React, { useMemo, useState } from "react";
import { MarkdownMath } from "@/components/reading/MarkdownMath";

const SPAM_COUNTS: Record<string, number> = { gratis: 6, hadiah: 5, klik: 4, sekarang: 3, rapat: 0 };
const HAM_COUNTS: Record<string, number> = { rapat: 5, laporan: 4, besok: 4, tim: 3, gratis: 1 };
const TEST_SAMPLES = [
  { id: "s1", label: "hadiah voucher gratis", words: ["hadiah", "voucher", "gratis"] },
  { id: "s2", label: "rapat proyek besok", words: ["rapat", "proyek", "besok"] },
  { id: "s3", label: "klik promo kripton", words: ["klik", "promo", "kripton"] },
];

/** Demonstrates zero-frequency collapse in Naive Bayes and how Laplace alpha restores stability. */
export const NaiveBayesSmoothingLab: React.FC = () => {
  const [sampleId, setSampleId] = useState("s1");
  const [alpha, setAlpha] = useState(0);

  const sample = TEST_SAMPLES.find((s) => s.id === sampleId) ?? TEST_SAMPLES[0];

  const calc = useMemo(() => {
    const vocab = new Set([...Object.keys(SPAM_COUNTS), ...Object.keys(HAM_COUNTS)]);
    const V = vocab.size;
    const totalSpam = Object.values(SPAM_COUNTS).reduce((a, b) => a + b, 0);
    const totalHam = Object.values(HAM_COUNTS).reduce((a, b) => a + b, 0);

    const rows = sample.words.map((word) => {
      const cSpam = SPAM_COUNTS[word] ?? 0;
      const cHam = HAM_COUNTS[word] ?? 0;
      const pSpam = (cSpam + alpha) / (totalSpam + alpha * V);
      const pHam = (cHam + alpha) / (totalHam + alpha * V);
      return { word, cSpam, cHam, pSpam, pHam };
    });

    const prodSpam = 0.5 * rows.reduce((p, r) => p * r.pSpam, 1);
    const prodHam = 0.5 * rows.reduce((p, r) => p * r.pHam, 1);
    return { V, totalSpam, totalHam, rows, prodSpam, prodHam };
  }, [sample, alpha]);

  const collapsed = calc.prodSpam === 0 || calc.prodHam === 0;

  return (
    <div className="epoch-card space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-subtle pb-4">
        <div>
          <p className="epoch-meta-tag text-forest-ink">Simulator 06 · Klasifikasi Probabilistik</p>
          <h3 className="font-serif text-[24px] font-normal text-ink">
            Naive Bayes &amp; Laplace Smoothing
          </h3>
        </div>
        <span className="font-mono text-[11px] text-ink-muted">
          Referensi: @InferML (Naive Bayes)
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase text-ink-muted">Pilih Kalimat Uji</p>
            <div className="flex flex-col gap-2">
              {TEST_SAMPLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSampleId(s.id)}
                  className={`min-h-[40px] rounded-[10px] border px-3 py-2 text-left font-mono text-[12px] ${
                    sampleId === s.id
                      ? "border-accent-border bg-accent text-white"
                      : "border-subtle bg-canvas text-ink-secondary hover:text-ink"
                  }`}
                >
                  &quot;{s.label}&quot;
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="nb-alpha" className="flex justify-between font-mono text-[12px] text-ink">
              <span>Parameter Laplace Smoothing (alpha)</span>
              <span>{alpha.toFixed(1)}</span>
            </label>
            <input
              id="nb-alpha"
              type="range"
              min={0}
              max={5}
              step={0.5}
              value={alpha}
              onChange={(e) => setAlpha(Number(e.target.value))}
              className="w-full accent-[#C0512F]"
            />
          </div>

          <div className="rounded-[12px] border border-subtle bg-canvas p-3.5 text-[12px]">
            <MarkdownMath
              content={`$$P(w \\mid c) = \\frac{\\text{count}(w, c) + ${alpha.toFixed(
                1
              )}}{N_c + ${alpha.toFixed(1)} \\times ${calc.V}}$$`}
            />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          {collapsed && (
            <div className="rounded-[10px] border border-accent-border bg-canvas px-4 py-3 text-[13px] text-accent-ink">
              Peringatan Zero-Frequency: saat alpha = 0, kata baru yang tidak pernah muncul pada data latih menghasilkan probabilitas 0 sehingga seluruh perkalian posterior runtuh menjadi nol.
            </div>
          )}

          <table className="w-full border-collapse font-mono text-[12px]">
            <thead>
              <tr className="border-b border-subtle text-left text-ink-muted">
                <th className="py-2 pr-2">Kata Uji</th>
                <th className="py-2 px-2">count(Spam)</th>
                <th className="py-2 px-2">P(w | Spam)</th>
                <th className="py-2 px-2">count(Ham)</th>
                <th className="py-2 px-2">P(w | Ham)</th>
              </tr>
            </thead>
            <tbody>
              {calc.rows.map((r) => (
                <tr key={r.word} className="border-b border-subtle/60">
                  <td className="py-2 pr-2 font-medium text-ink">{r.word}</td>
                  <td className="py-2 px-2 text-ink-secondary">{r.cSpam}</td>
                  <td className={`py-2 px-2 ${r.pSpam === 0 ? "text-accent-ink font-bold" : "text-ink"}`}>
                    {r.pSpam.toFixed(4)}
                  </td>
                  <td className="py-2 px-2 text-ink-secondary">{r.cHam}</td>
                  <td className={`py-2 px-2 ${r.pHam === 0 ? "text-accent-ink font-bold" : "text-ink"}`}>
                    {r.pHam.toFixed(4)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[10px] border border-accent-border bg-canvas p-3">
              <p className="font-mono text-[10px] text-ink-muted">Skor Posterior Spam</p>
              <p className="font-serif-num text-[22px] text-ink">{calc.prodSpam.toExponential(2)}</p>
            </div>
            <div className="rounded-[10px] border border-subtle bg-canvas p-3">
              <p className="font-mono text-[10px] text-ink-muted">Skor Posterior Bukan Spam</p>
              <p className="font-serif-num text-[22px] text-ink">{calc.prodHam.toExponential(2)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
