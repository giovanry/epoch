"use client";

import React, { useState } from "react";
import { useTranslation } from "@/lib/i18n";

type DataShapeTab = "tabular" | "image" | "text";

const TABULAR_ROWS = [
  { luas: 45, kamar: 2, jarak_km: 8.5, harga_juta: 420 },
  { luas: 72, kamar: 3, jarak_km: 4.2, harga_juta: 760 },
  { luas: 110, kamar: 4, jarak_km: 3.1, harga_juta: 1250 },
  { luas: 36, kamar: 1, jarak_km: 12.0, harga_juta: 310 },
];

// 8x8 grayscale pixel smiley pattern (0..255)
const PIXEL_GRID_8X8: number[][] = [
  [12, 18, 40, 60, 60, 40, 18, 12],
  [18, 90, 210, 220, 220, 210, 90, 18],
  [35, 210, 245, 160, 160, 245, 210, 35],
  [40, 190, 140, 130, 130, 140, 190, 40],
  [40, 230, 150, 160, 160, 150, 230, 40],
  [30, 180, 240, 250, 250, 240, 180, 30],
  [18, 70, 175, 220, 220, 175, 70, 18],
  [10, 15, 35, 50, 50, 35, 15, 10],
];

const TOKEN_EXAMPLES = [
  { label: "Saya belajar AI di rumah", tokens: ["Saya", "belajar", "AI", "di", "rumah"], ids: [104, 892, 315, 42, 670] },
  { label: "Model memprediksi harga rumah", tokens: ["Model", "memprediksi", "harga", "rumah"], ids: [512, 941, 228, 670] },
];

export const DatasetAnatomySim: React.FC = () => {
  const { locale } = useTranslation();
  const isId = locale === "id";
  const [activeType, setActiveType] = useState<DataShapeTab>("tabular");
  const [hoveredRow, setHoveredRow] = useState<number | null>(1);
  const [hoveredPixel, setHoveredPixel] = useState<{ r: number; c: number; val: number } | null>({
    r: 2,
    c: 2,
    val: 245,
  });
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [hoveredTokenIdx, setHoveredTokenIdx] = useState<number | null>(2);

  const sentence = TOKEN_EXAMPLES[sentenceIdx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["tabular", isId ? "1. Data Tabel (CSV)" : "1. Tabular Data (CSV)"],
            ["image", isId ? "2. Data Gambar (Piksel 8x8)" : "2. Image Grid (8x8 Pixels)"],
            ["text", isId ? "3. Data Teks (Token Angka)" : "3. Text Tokens (Integer IDs)"],
          ] as [DataShapeTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveType(id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeType === id
                ? "bg-accent text-white"
                : "border border-subtle bg-surface text-ink-secondary hover:border-accent-border"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeType === "tabular" && (
        <div className="space-y-3 rounded-xl border border-subtle bg-canvas p-4">
          <p className="text-xs text-ink-secondary">
            {isId
              ? "Arahkan kursor pada baris di bawah: setiap baris adalah 1 contoh (sample), kolom input adalah fitur (feature), dan kolom terakhir adalah label/target."
              : "Hover over any row: each row is one training sample, input columns are features X, and the final column is the prediction target y."}
          </p>
          <div className="overflow-x-auto rounded-lg border border-subtle">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface">
                <tr>
                  <th className="px-3 py-2 text-ink-muted">{isId ? "Baris" : "Row"}</th>
                  <th className="px-3 py-2 text-ink">{isId ? "Feature: Luas (m2)" : "Feature: Area (m2)"}</th>
                  <th className="px-3 py-2 text-ink">{isId ? "Feature: Kamar" : "Feature: Rooms"}</th>
                  <th className="px-3 py-2 text-ink">{isId ? "Feature: Jarak Pusat (km)" : "Feature: Dist Center (km)"}</th>
                  <th className="px-3 py-2 text-accent-ink">{isId ? "Label/Target: Harga (Juta)" : "Target: Price (M)"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-subtle font-mono">
                {TABULAR_ROWS.map((row, idx) => (
                  <tr
                    key={idx}
                    onMouseEnter={() => setHoveredRow(idx)}
                    className={hoveredRow === idx ? "bg-elevated" : "bg-canvas"}
                  >
                    <td className="px-3 py-2 text-ink-muted">#{idx + 1}</td>
                    <td className="px-3 py-2 text-ink-secondary">{row.luas}</td>
                    <td className="px-3 py-2 text-ink-secondary">{row.kamar}</td>
                    <td className="px-3 py-2 text-ink-secondary">{row.jarak_km}</td>
                    <td className="px-3 py-2 font-bold text-accent-ink">{row.harga_juta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {hoveredRow !== null && (
            <div className="rounded-lg border border-subtle bg-surface px-3 py-2 font-mono text-xs text-ink-secondary">
              {isId
                ? `Komputer membaca baris #${hoveredRow + 1} sebagai vektor X = [${TABULAR_ROWS[hoveredRow].luas}, ${TABULAR_ROWS[hoveredRow].kamar}, ${TABULAR_ROWS[hoveredRow].jarak_km}] dengan target y = ${TABULAR_ROWS[hoveredRow].harga_juta}.`
                : `Model reads row #${hoveredRow + 1} as vector X = [${TABULAR_ROWS[hoveredRow].luas}, ${TABULAR_ROWS[hoveredRow].kamar}, ${TABULAR_ROWS[hoveredRow].jarak_km}] with target y = ${TABULAR_ROWS[hoveredRow].harga_juta}.`}
            </div>
          )}
        </div>
      )}

      {activeType === "image" && (
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-subtle bg-canvas p-4 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="mb-2 text-xs text-ink-secondary">
              {isId
                ? "Arahkan ke kotak piksel mana saja untuk melihat angka kecerahannya (0 hitam sampai 255 putih):"
                : "Hover or tap any pixel cell to inspect its intensity value (0 black to 255 white):"}
            </div>
            <div className="grid max-w-[260px] grid-cols-8 gap-1 rounded-lg border border-subtle bg-surface p-2">
              {PIXEL_GRID_8X8.map((row, rIdx) =>
                row.map((val, cIdx) => {
                  const selected = hoveredPixel?.r === rIdx && hoveredPixel?.c === cIdx;
                  return (
                    <button
                      key={`${rIdx}_${cIdx}`}
                      type="button"
                      onMouseEnter={() => setHoveredPixel({ r: rIdx, c: cIdx, val })}
                      onClick={() => setHoveredPixel({ r: rIdx, c: cIdx, val })}
                      style={{ backgroundColor: `rgb(${val}, ${val}, ${val})` }}
                      aria-label={`Pixel row ${rIdx} col ${cIdx} value ${val}`}
                      className={`aspect-square rounded-sm transition-transform ${
                        selected ? "scale-110 ring-2 ring-accent-border" : ""
                      }`}
                    />
                  );
                })
              )}
            </div>
          </div>

          <div className="space-y-3 md:col-span-6">
            <div className="rounded-lg border border-subtle bg-surface p-3 text-xs space-y-1.5">
              <div className="font-semibold text-ink">
                {isId ? "Apa yang Komputer Lihat?" : "What the Computer Sees"}
              </div>
              <p className="text-ink-secondary">
                {isId
                  ? "Bagi komputer, gambar bukan bentuk visual, melainkan matriks angka 8 x 8 berisi tingkat terang setiap titik cahaya."
                  : "To a neural network, an image is not a picture; it is an 8 x 8 matrix of scalar brightness values."}
              </p>
              {hoveredPixel && (
                <div className="mt-2 rounded border border-accent-border/40 bg-canvas px-3 py-2 font-mono text-ink">
                  {isId ? "Piksel" : "Pixel"} [{hoveredPixel.r}, {hoveredPixel.c}] ={" "}
                  <span className="font-bold text-accent-ink">{hoveredPixel.val}</span> / 255
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeType === "text" && (
        <div className="space-y-4 rounded-xl border border-subtle bg-canvas p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-ink-secondary">
              {isId ? "Pilih kalimat contoh:" : "Select sample sentence:"}
            </span>
            {TOKEN_EXAMPLES.map((ex, idx) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => {
                  setSentenceIdx(idx);
                  setHoveredTokenIdx(0);
                }}
                className={`rounded-md border px-2.5 py-1 text-xs ${
                  sentenceIdx === idx
                    ? "border-accent-border bg-elevated text-ink"
                    : "border-subtle bg-surface text-ink-secondary"
                }`}
              >
                &ldquo;{ex.label}&rdquo;
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <div className="text-xs text-ink-muted">
              {isId
                ? "1. Kalimat dipecah menjadi potongan kata (token), lalu ditukar menjadi angka ID kamus:"
                : "1. Text is split into vocabulary tokens and mapped to integer IDs:"}
            </div>
            <div className="flex flex-wrap gap-2">
              {sentence.tokens.map((tok, i) => (
                <button
                  key={`${tok}_${i}`}
                  type="button"
                  onMouseEnter={() => setHoveredTokenIdx(i)}
                  onClick={() => setHoveredTokenIdx(i)}
                  className={`flex flex-col items-center rounded-lg border px-3 py-2 transition-colors ${
                    hoveredTokenIdx === i
                      ? "border-accent-border bg-accent/15 text-ink"
                      : "border-subtle bg-surface text-ink-secondary"
                  }`}
                >
                  <span className="text-xs font-semibold">{tok}</span>
                  <span className="mt-1 font-mono text-[11px] text-accent-ink">
                    ID: {sentence.ids[i]}
                  </span>
                </button>
              ))}
            </div>
            <div className="rounded-lg border border-subtle bg-surface px-3 py-2 font-mono text-xs text-ink-secondary">
              {isId ? "Input angka yang masuk ke model LLM:" : "Numeric token sequence passed to the LLM:"} [{sentence.ids.join(", ")}]
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
