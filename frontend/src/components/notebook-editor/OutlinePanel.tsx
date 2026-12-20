"use client";

import React, { useMemo } from "react";
import type { NotebookCellRecord, NotebookVersionRecord } from "@/lib/notebooksStore";

interface OutlineItem {
  cellId: string;
  level: number;
  title: string;
  cellIndex: number;
}

interface OutlinePanelProps {
  cells: NotebookCellRecord[];
  versions: NotebookVersionRecord[];
  activeCellId: string | null;
  onSelectCell: (cellId: string) => void;
  onRestoreVersion: (version: NotebookVersionRecord) => void;
  onClose: () => void;
}

export const OutlinePanel: React.FC<OutlinePanelProps> = ({
  cells,
  versions,
  activeCellId,
  onSelectCell,
  onRestoreVersion,
  onClose,
}) => {
  const headings = useMemo<OutlineItem[]>(() => {
    const out: OutlineItem[] = [];
    cells.forEach((cell, idx) => {
      if (cell.kind !== "markdown") return;
      for (const line of cell.content.split(/\r?\n/)) {
        const match = line.match(/^(#{1,3})\s+(.+)$/);
        if (match) {
          out.push({
            cellId: cell.id,
            level: match[1].length,
            title: match[2].trim(),
            cellIndex: idx,
          });
        }
      }
    });
    return out;
  }, [cells]);

  return (
    <aside
      aria-label="Outline Notebook"
      className="flex h-full w-full flex-col border-r"
      style={{
        backgroundColor: "var(--nb-panel)",
        borderColor: "var(--nb-border)",
        color: "var(--nb-ink)",
      }}
    >
      <div
        className="flex items-center justify-between border-b px-3.5 py-2.5"
        style={{ borderColor: "var(--nb-border)" }}
      >
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--nb-muted)" }}>
          Outline
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup panel outline"
          className="rounded px-1.5 py-0.5 font-mono text-[12px] hover:opacity-80"
          style={{ color: "var(--nb-muted)" }}
        >
          &times;
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
        <div>
          <p className="px-2 font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--nb-muted)" }}>
            Daftar Bagian ({headings.length})
          </p>
          {headings.length === 0 ? (
            <p className="px-2 pt-2 text-[12px] leading-relaxed" style={{ color: "var(--nb-muted)" }}>
              Tambahkan sel Markdown dengan awalan <code className="font-mono"># Judul</code> agar daftar isi muncul otomatis.
            </p>
          ) : (
            <ul className="mt-2 space-y-1">
              {headings.map((h, i) => {
                const isActive = h.cellId === activeCellId;
                return (
                  <li key={`${h.cellId}-${i}`}>
                    <button
                      type="button"
                      onClick={() => onSelectCell(h.cellId)}
                      className="flex w-full items-center gap-2 rounded-[8px] px-2 py-1.5 text-left text-[12px] transition-colors"
                      style={{
                        paddingLeft: `${(h.level - 1) * 10 + 8}px`,
                        backgroundColor: isActive ? "var(--nb-cell)" : "transparent",
                        color: isActive ? "var(--nb-accent)" : "var(--nb-ink)",
                        fontWeight: isActive ? 600 : h.level === 1 ? 600 : 400,
                      }}
                    >
                      <span className="truncate">{h.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div>
          <p className="px-2 font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--nb-muted)" }}>
            Indeks Sel ({cells.length})
          </p>
          <div className="mt-2 grid grid-cols-4 gap-1 px-1.5">
            {cells.map((cell, idx) => {
              const active = cell.id === activeCellId;
              return (
                <button
                  key={cell.id}
                  type="button"
                  onClick={() => onSelectCell(cell.id)}
                  title={`${cell.kind === "code" ? "Kode" : "Markdown"} #${idx + 1}`}
                  className="rounded border py-1 font-mono text-[10px] transition-colors"
                  style={{
                    borderColor: active ? "var(--nb-accent)" : "var(--nb-border)",
                    backgroundColor: active ? "var(--nb-cell)" : "transparent",
                    color: active ? "var(--nb-accent)" : "var(--nb-muted)",
                  }}
                >
                  {cell.kind === "markdown" ? `M${idx + 1}` : `[${idx + 1}]`}
                </button>
              );
            })}
          </div>
        </div>

        {versions.length > 0 && (
          <div>
            <p className="px-2 font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--nb-muted)" }}>
              Riwayat Versi ({versions.length})
            </p>
            <ul className="mt-2 space-y-1.5 px-1">
              {[...versions]
                .sort((a, b) => b.version - a.version)
                .map((ver) => (
                  <li
                    key={ver.version}
                    className="rounded-[8px] border p-2 text-[11px]"
                    style={{
                      borderColor: "var(--nb-border)",
                      backgroundColor: "var(--nb-cell)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-1 font-mono">
                      <span className="font-semibold">v{ver.version}</span>
                      <span style={{ color: "var(--nb-muted)" }}>{ver.snapshotCellCount} sel</span>
                    </div>
                    <p className="mt-0.5 truncate" style={{ color: "var(--nb-ink)" }}>
                      {ver.label}
                    </p>
                    {ver.cells && ver.cells.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onRestoreVersion(ver)}
                        className="mt-1.5 font-mono text-[10px] font-medium hover:underline"
                        style={{ color: "var(--nb-accent)" }}
                      >
                        Pulihkan versi ini
                      </button>
                    )}
                  </li>
                ))}
            </ul>
          </div>
        )}
      </div>
    </aside>
  );
};
