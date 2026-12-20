"use client";

import React, { useEffect, useState } from "react";
import {
  getSavedCompanionToken,
  previewCompanionDatasetFile,
  type CompanionDatasetPreview,
} from "@/lib/companionClient";
import type { AttachedDatasetRecord } from "@/lib/notebooksStore";

interface DatasetPreviewModalProps {
  open: boolean;
  mountPath: string | null;
  attachedDatasets: AttachedDatasetRecord[];
  companionOnline: boolean;
  onClose: () => void;
}

function parseCsvLocally(csvText: string, mountPath: string): CompanionDatasetPreview {
  const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) {
    return {
      format: "csv",
      mountPath,
      sizeBytes: csvText.length,
      totalRows: 0,
      totalCols: 0,
      columns: [],
      rows: [],
    };
  }

  const splitRow = (line: string): string[] => {
    const out: string[] = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === "," && !inQuotes) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };

  const headers = splitRow(lines[0]);
  const dataLines = lines.slice(1);
  const allRows: Record<string, unknown>[] = dataLines.map((ln) => {
    const vals = splitRow(ln);
    const obj: Record<string, unknown> = {};
    headers.forEach((h, idx) => {
      const raw = vals[idx] ?? "";
      if (raw === "") {
        obj[h] = null;
      } else if (!Number.isNaN(Number(raw)) && raw.trim() !== "") {
        obj[h] = Number(raw);
      } else {
        obj[h] = raw;
      }
    });
    return obj;
  });

  const columns = headers.map((name) => {
    const vals = allRows.map((r) => r[name]);
    const nonNull = vals.filter((v) => v !== null && v !== undefined && v !== "");
    const nums = nonNull.filter((v) => typeof v === "number") as number[];
    const isNumeric = nonNull.length > 0 && nums.length === nonNull.length;
    const missingCount = allRows.length - nonNull.length;
    return {
      name,
      dtype: isNumeric ? "float64/int" : "object",
      missingCount,
      missingPercent: allRows.length > 0 ? Number(((missingCount / allRows.length) * 100).toFixed(1)) : 0,
      uniqueCount: new Set(nonNull.map(String)).size,
      min: isNumeric && nums.length > 0 ? Math.min(...nums) : null,
      max: isNumeric && nums.length > 0 ? Math.max(...nums) : null,
      mean:
        isNumeric && nums.length > 0
          ? Number((nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(3))
          : null,
    };
  });

  return {
    format: "csv",
    mountPath,
    sizeBytes: csvText.length,
    totalRows: allRows.length,
    totalCols: headers.length,
    columns,
    rows: allRows.slice(0, 20),
  };
}

export const DatasetPreviewModal: React.FC<DatasetPreviewModalProps> = ({
  open,
  mountPath,
  attachedDatasets,
  companionOnline,
  onClose,
}) => {
  const [preview, setPreview] = useState<CompanionDatasetPreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !mountPath) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    const load = async () => {
      // Check inline dataset CSV first for instant offline preview when path matches
      for (const ds of attachedDatasets) {
        if (ds.inlineCsv && mountPath.startsWith(ds.mountPath)) {
          if (!cancelled) {
            setPreview(parseCsvLocally(ds.inlineCsv, mountPath));
            setLoading(false);
          }
          return;
        }
      }

      if (companionOnline) {
        try {
          const data = await previewCompanionDatasetFile(getSavedCompanionToken(), mountPath, 20);
          if (!cancelled) {
            setPreview(data);
            setLoading(false);
          }
          return;
        } catch (err) {
          if (!cancelled) {
            setError(err instanceof Error ? err.message : "Gagal memuat pratinjau dataset.");
            setLoading(false);
          }
          return;
        }
      }

      if (!cancelled) {
        setError("Hubungkan Epoch Companion untuk mempratinjau berkas lokal berukuran besar (.parquet/.csv).");
        setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [open, mountPath, attachedDatasets, companionOnline]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !mountPath) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ds-preview-title"
    >
      <div
        className="flex max-h-[88vh] w-full max-w-[960px] flex-col overflow-hidden rounded-[16px] border shadow-2xl"
        style={{
          backgroundColor: "var(--nb-panel)",
          borderColor: "var(--nb-border)",
          color: "var(--nb-ink)",
        }}
      >
        <div
          className="flex items-center justify-between gap-4 border-b px-5 py-3.5"
          style={{ borderColor: "var(--nb-border)" }}
        >
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--nb-forest)" }}>
              Data Explorer (20 Baris Pertama)
            </p>
            <h2 id="ds-preview-title" className="truncate font-mono text-[14px] font-semibold">
              {mountPath}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau data"
            className="flex h-8 w-8 items-center justify-center rounded-[8px] border text-[15px]"
            style={{ borderColor: "var(--nb-border)", color: "var(--nb-muted)" }}
          >
            &times;
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {loading ? (
            <p className="py-10 text-center font-mono text-[13px]" style={{ color: "var(--nb-muted)" }}>
              Memuat skema kolom dan baris data...
            </p>
          ) : error ? (
            <div
              className="rounded-[12px] border p-4 text-[13px]"
              style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
            >
              {error}
            </div>
          ) : preview ? (
            <>
              <div className="flex flex-wrap gap-3 font-mono text-[11px]">
                <span
                  className="rounded-full border px-3 py-1"
                  style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
                >
                  Format: {preview.format.toUpperCase()}
                </span>
                {typeof preview.totalRows === "number" && (
                  <span
                    className="rounded-full border px-3 py-1"
                    style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
                  >
                    Baris: {preview.totalRows.toLocaleString("id-ID")}
                  </span>
                )}
                {typeof preview.totalCols === "number" && (
                  <span
                    className="rounded-full border px-3 py-1"
                    style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
                  >
                    Kolom: {preview.totalCols}
                  </span>
                )}
                <span
                  className="rounded-full border px-3 py-1"
                  style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
                >
                  Ukuran: {(preview.sizeBytes / 1024).toFixed(1)} KB
                </span>
              </div>

              {preview.columns.length > 0 && (
                <div>
                  <h3 className="mb-2 font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--nb-muted)" }}>
                    Statistik Skema Kolom
                  </h3>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {preview.columns.map((col) => (
                      <div
                        key={col.name}
                        className="rounded-[10px] border p-3 text-[12px]"
                        style={{
                          borderColor: "var(--nb-border)",
                          backgroundColor: "var(--nb-cell)",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-mono font-semibold">{col.name}</span>
                          <span className="rounded px-1.5 py-0.5 font-mono text-[10px]" style={{ color: "var(--nb-forest)" }}>
                            {col.dtype}
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px]" style={{ color: "var(--nb-muted)" }}>
                          <span>Missing: {col.missingPercent}%</span>
                          <span>Unik: {col.uniqueCount}</span>
                          {col.mean !== null && col.mean !== undefined && <span>Mean: {col.mean}</span>}
                          {col.min !== null && col.min !== undefined && (
                            <span>
                              Rentang: {col.min}..{col.max}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {preview.rows.length > 0 ? (
                <div className="overflow-x-auto rounded-[12px] border" style={{ borderColor: "var(--nb-border)" }}>
                  <table className="w-full border-collapse text-left font-mono text-[12px]">
                    <thead style={{ backgroundColor: "var(--nb-cell)" }}>
                      <tr>
                        <th className="border-b px-3 py-2 text-[10px]" style={{ borderColor: "var(--nb-border)", color: "var(--nb-muted)" }}>
                          #
                        </th>
                        {preview.columns.map((col) => (
                          <th
                            key={col.name}
                            className="border-b px-3 py-2 font-semibold"
                            style={{ borderColor: "var(--nb-border)" }}
                          >
                            {col.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {preview.rows.map((row, idx) => (
                        <tr
                          key={idx}
                          className="border-b last:border-b-0"
                          style={{ borderColor: "var(--nb-border)" }}
                        >
                          <td className="px-3 py-1.5 text-[10px]" style={{ color: "var(--nb-muted)" }}>
                            {idx + 1}
                          </td>
                          {preview.columns.map((col) => {
                            const val = row[col.name];
                            return (
                              <td key={col.name} className="max-w-[220px] truncate px-3 py-1.5">
                                {val === null || val === undefined ? (
                                  <span className="italic opacity-60">null</span>
                                ) : (
                                  String(val)
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : preview.textPreview ? (
                <pre
                  className="overflow-x-auto rounded-[12px] border p-4 font-mono text-[12px]"
                  style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
                >
                  {preview.textPreview}
                </pre>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};
