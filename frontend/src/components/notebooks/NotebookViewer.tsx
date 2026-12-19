"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import type { IngestedNotebook } from "@/types/content";
import { useEpochStore } from "@/store/useEpochStore";
import { MarkdownMath } from "@/components/reading/MarkdownMath";
import { CheckMark } from "@/lib/icons";
import { SPRING_CRISP } from "@/lib/motion";

interface NotebookViewerProps {
  notebook: IngestedNotebook;
  onBack: () => void;
  onCloneToMyNotebooks: (notebook: IngestedNotebook) => void;
}

export const NotebookViewer: React.FC<NotebookViewerProps> = ({
  notebook,
  onBack,
  onCloneToMyNotebooks,
}) => {
  const completedNotebooks = useEpochStore((s) => s.completedNotebooks);
  const toggleNotebookComplete = useEpochStore((s) => s.toggleNotebookComplete);

  const [copiedCellIdx, setCopiedCellIdx] = useState<number | null>(null);
  const isCompleted = completedNotebooks.includes(notebook.id);

  // Extract Outline headings across markdown cells for right-hand TOC
  const outlineItems = useMemo(() => {
    const items: { cellIdx: number; label: string; anchorId: string }[] = [];
    notebook.cells.forEach((cell, idx) => {
      if (cell.cellType !== "markdown") return;
      const hm = cell.source.match(/^#{1,3}\s+(.+)$/m);
      if (hm) {
        items.push({
          cellIdx: idx,
          label: hm[1].replace(/[*_`#]/g, "").trim().slice(0, 56),
          anchorId: `nb-cell-${idx}`,
        });
      }
    });
    if (items.length === 0) {
      notebook.cells.forEach((cell, idx) => {
        if (cell.cellType === "code" && idx % 3 === 0) {
          items.push({
            cellIdx: idx,
            label: `Cell In [${idx + 1}]`,
            anchorId: `nb-cell-${idx}`,
          });
        }
      });
    }
    return items.slice(0, 14);
  }, [notebook.cells]);

  const handleCopyCell = async (idx: number, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCellIdx(idx);
      setTimeout(() => setCopiedCellIdx((cur) => (cur === idx ? null : cur)), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  let codeCounter = 0;

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="epoch-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-subtle pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="rounded-[10px] border border-subtle bg-canvas px-3 py-1.5 text-[12px] text-ink-secondary hover:border-ink-muted hover:text-ink"
            >
              &larr; Kembali ke Koleksi
            </button>
            <span className="epoch-meta-tag rounded-[8px] bg-forest px-2.5 py-1 text-[#FAF7F2]">
              {notebook.category}
            </span>
            <span className="font-mono text-[12px] text-ink-muted">
              {notebook.repoName}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={notebook.colabUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="epoch-btn-secondary px-3 py-1.5 text-[12px] no-underline"
            >
              Jalankan di Colab
            </a>
            <button
              type="button"
              onClick={() => onCloneToMyNotebooks(notebook)}
              className="epoch-btn-secondary px-3 py-1.5 text-[12px]"
            >
              Salin ke Notebook Saya
            </button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CRISP}
              onClick={() => toggleNotebookComplete(notebook.id)}
              className={
                isCompleted
                  ? "epoch-btn-secondary px-3 py-1.5 text-[12px] inline-flex items-center gap-1.5"
                  : "epoch-btn-primary px-3 py-1.5 text-[12px]"
              }
            >
              {isCompleted && <CheckMark className="h-3.5 w-3.5 text-forest-ink" />}
              <span>
                {isCompleted
                  ? "Selesai Dipelajari (+XP)"
                  : "Tandai Notebook Selesai Dipelajari"}
              </span>
            </motion.button>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-[28px] font-normal text-ink">{notebook.title}</h2>
          <p className="text-[15px] leading-[1.6] text-ink-secondary">{notebook.summary}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="rounded-[8px] border border-subtle bg-canvas px-2.5 py-1 font-mono text-[11px] text-ink-muted">
            {notebook.difficulty} · {notebook.estimatedMinutes} min · {notebook.codeCellCount} sel kode
          </span>
          {notebook.detectedLibraries.map((lib) => (
            <span
              key={lib}
              className="rounded-[8px] border border-accent-border/40 bg-canvas px-2.5 py-1 font-mono text-[11px] text-accent-ink"
            >
              {lib}
            </span>
          ))}
          {notebook.linkedRoadmapNodeIds.map((nid) => (
            <Link
              key={nid}
              href={`/roadmap?node=${encodeURIComponent(nid)}`}
              className="rounded-[8px] border border-subtle bg-elevated px-2.5 py-1 font-mono text-[11px] text-forest-ink no-underline hover:border-forest-ink"
            >
              Roadmap: {nid}
            </Link>
          ))}
        </div>
      </div>

      {/* Main Layout: Cells (Left 9 cols) + Outline TOC (Right 3 cols) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-9">
          {notebook.cells.map((cell, idx) => {
            if (cell.cellType === "markdown") {
              return (
                <section
                  key={`cell-md-${idx}`}
                  id={`nb-cell-${idx}`}
                  className="rounded-[16px] border border-subtle bg-surface p-5 text-[16px] leading-[1.6]"
                >
                  <MarkdownMath content={cell.source} />
                </section>
              );
            }

            codeCounter += 1;
            const currentInNum = codeCounter;
            return (
              <section
                key={`cell-code-${idx}`}
                id={`nb-cell-${idx}`}
                className="overflow-hidden rounded-[16px] border border-subtle bg-surface"
              >
                <div className="flex items-center justify-between gap-2 border-b border-subtle bg-elevated px-4 py-2">
                  <span className="font-mono text-[12px] text-accent-ink">
                    In [{currentInNum}]:
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCell(idx, cell.source)}
                    className="rounded-[8px] border border-subtle bg-canvas px-2.5 py-1 font-mono text-[11px] text-ink-secondary hover:text-ink"
                  >
                    {copiedCellIdx === idx ? "Tersalin" : "Salin Sel"}
                  </button>
                </div>

                <pre className="overflow-x-auto bg-canvas/80 px-4 py-3.5 font-mono text-[13px] leading-[1.6] text-ink">
                  <code>{cell.source}</code>
                </pre>

                {cell.outputPreview && (
                  <div className="border-t border-subtle bg-surface px-4 py-3">
                    <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                      Output Pratinjau
                    </div>
                    <pre className="overflow-x-auto font-mono text-[12px] leading-[1.5] text-ink-secondary whitespace-pre-wrap">
                      {cell.outputPreview}
                    </pre>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Right Sticky Cell Outline */}
        <aside className="lg:col-span-3">
          <div className="epoch-card lg:sticky lg:top-20 space-y-3">
            <h3 className="font-serif text-[18px] text-ink">Daftar Isi Sel</h3>
            <p className="text-[12px] text-ink-muted">
              Lompat langsung ke bagian penjelasan atau sel kode notebook.
            </p>
            <nav aria-label="Notebook cell outline" className="space-y-1.5 border-t border-subtle pt-3">
              {outlineItems.map((item) => (
                <a
                  key={item.anchorId}
                  href={`#${item.anchorId}`}
                  className="block truncate rounded-[8px] px-2.5 py-1.5 text-[12px] text-ink-secondary no-underline hover:bg-elevated hover:text-ink"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </aside>
      </div>
    </div>
  );
};
