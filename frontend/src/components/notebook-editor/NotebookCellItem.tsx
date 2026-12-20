"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { MarkdownMath } from "@/components/reading/MarkdownMath";
import type { NotebookCellRecord } from "@/lib/notebooksStore";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="px-4 py-3 font-mono text-[12px] opacity-60">Memuat editor Python...</div>
  ),
});

export function normalizeFourSpacePython(code: string): string {
  return code
    .replace(/\t/g, "    ")
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+$/, ""))
    .join("\n");
}

interface NotebookCellItemProps {
  cell: NotebookCellRecord;
  index: number;
  totalCells: number;
  isSelected: boolean;
  isEditMode: boolean;
  isRunning: boolean;
  editorTheme: "paper" | "dark";
  onSelect: () => void;
  onEnterEdit: () => void;
  onExitEdit: () => void;
  onChangeContent: (next: string) => void;
  onRun: (advance: boolean) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onToggleKind: () => void;
  onToggleCollapseInput: () => void;
  onToggleCollapseOutput: () => void;
  onClearOutput: () => void;
}

export const NotebookCellItem: React.FC<NotebookCellItemProps> = ({
  cell,
  index,
  totalCells,
  isSelected,
  isEditMode,
  isRunning,
  editorTheme,
  onSelect,
  onEnterEdit,
  onExitEdit,
  onChangeContent,
  onRun,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onDelete,
  onToggleKind,
  onToggleCollapseInput,
  onToggleCollapseOutput,
  onClearOutput,
}) => {
  const [copied, setCopied] = useState(false);

  const lineCount = Math.max(3, cell.content.split(/\r?\n/).length);
  const monacoHeight = Math.min(520, Math.max(92, lineCount * 20 + 24));

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(cell.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  useEffect(() => {
    // Ensure markdown edit textarea gains focus automatically on enter edit
    if (isEditMode && cell.kind === "markdown") {
      const el = document.getElementById(`md-edit-${cell.id}`);
      if (el instanceof HTMLTextAreaElement) el.focus();
    }
  }, [isEditMode, cell.id, cell.kind]);

  return (
    <div
      id={`nb-cell-${cell.id}`}
      onClick={onSelect}
      className="group relative rounded-[12px] border transition-colors"
      style={{
        backgroundColor: "var(--nb-cell)",
        borderColor: isSelected
          ? isEditMode
            ? "var(--nb-forest)"
            : "var(--nb-accent)"
          : "var(--nb-border)",
        boxShadow: isSelected ? "0 0 0 1px var(--nb-accent)" : undefined,
      }}
    >
      {/* Left accent mode indicator bar */}
      <div
        aria-hidden="true"
        className="absolute bottom-2 left-0 top-2 w-1 rounded-r"
        style={{
          backgroundColor: isSelected
            ? isEditMode
              ? "var(--nb-forest)"
              : "var(--nb-accent)"
            : "transparent",
        }}
      />

      {/* Cell Header Action Strip */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-1.5"
        style={{ borderColor: "var(--nb-border)" }}
      >
        <div className="flex items-center gap-2 font-mono text-[11px]">
          {cell.kind === "code" ? (
            <button
              type="button"
              disabled={isRunning}
              onClick={(e) => {
                e.stopPropagation();
                onRun(false);
              }}
              aria-label={`Jalankan sel ${index + 1}`}
              className="flex h-7 min-w-[66px] items-center justify-center gap-1.5 rounded-[7px] px-2.5 text-[11px] font-semibold text-white transition-opacity disabled:opacity-60"
              style={{ backgroundColor: isRunning ? "var(--nb-forest)" : "var(--nb-accent)" }}
            >
              <span>{isRunning ? "..." : "▶"}</span>
              <span>{cell.executionCount ? `[${cell.executionCount}]` : `[${index + 1}]`}</span>
            </button>
          ) : (
            <span
              className="rounded px-2 py-0.5 text-[10px] font-semibold uppercase"
              style={{ backgroundColor: "var(--nb-panel)", color: "var(--nb-muted)" }}
            >
              Markdown
            </span>
          )}

          {typeof cell.executionTimeMs === "number" && (
            <span style={{ color: "var(--nb-muted)" }}>{cell.executionTimeMs} ms</span>
          )}

          {isSelected && (
            <span
              className="hidden sm:inline font-mono text-[10px]"
              style={{ color: isEditMode ? "var(--nb-forest)" : "var(--nb-accent)" }}
            >
              {isEditMode ? "EDIT" : "COMMAND"}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1 text-[11px]" style={{ color: "var(--nb-muted)" }}>
          {cell.kind === "code" && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeContent(normalizeFourSpacePython(cell.content));
                }}
                title="Normalisasi indentasi 4 spasi"
                className="rounded px-2 py-1 hover:opacity-80"
              >
                4-Spasi
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  void copyCode();
                }}
                className="rounded px-2 py-1 hover:opacity-80"
              >
                {copied ? "Tersalin" : "Salin"}
              </button>
            </>
          )}

          {cell.kind === "markdown" && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (isEditMode) onExitEdit();
                else onEnterEdit();
              }}
              className="rounded px-2 py-1 font-medium hover:opacity-80"
              style={{ color: "var(--nb-accent)" }}
            >
              {isEditMode ? "Pratinjau" : "Edit"}
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCollapseInput();
            }}
            title="Lipat/buka input sel"
            className="rounded px-2 py-1 hover:opacity-80"
          >
            {cell.collapsedInput ? "Buka Input" : "Lipat"}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleKind();
            }}
            title="Ubah antara Code dan Markdown (M / Y)"
            className="rounded px-2 py-1 hover:opacity-80"
          >
            {cell.kind === "code" ? "-> MD" : "-> Kode"}
          </button>

          <button
            type="button"
            disabled={index === 0}
            onClick={(e) => {
              e.stopPropagation();
              onMoveUp();
            }}
            aria-label="Naikkan sel"
            className="rounded px-1.5 py-1 disabled:opacity-30"
          >
            &uarr;
          </button>

          <button
            type="button"
            disabled={index === totalCells - 1}
            onClick={(e) => {
              e.stopPropagation();
              onMoveDown();
            }}
            aria-label="Turunkan sel"
            className="rounded px-1.5 py-1 disabled:opacity-30"
          >
            &darr;
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate();
            }}
            title="Duplikat sel"
            className="rounded px-2 py-1 hover:opacity-80"
          >
            Duplikat
          </button>

          <button
            type="button"
            disabled={totalCells <= 1}
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            aria-label="Hapus sel"
            className="rounded px-2 py-1 text-red-500 disabled:opacity-30 hover:opacity-80"
          >
            Hapus
          </button>
        </div>
      </div>

      {/* Cell Input Area */}
      {!cell.collapsedInput && (
        <div
          onDoubleClick={(e) => {
            e.stopPropagation();
            onEnterEdit();
          }}
          className="relative"
        >
          {cell.kind === "code" ? (
            <div style={{ height: `${monacoHeight}px` }} onClick={() => onEnterEdit()}>
              <MonacoEditor
                height={`${monacoHeight}px`}
                defaultLanguage="python"
                language="python"
                theme={editorTheme === "dark" ? "vs-dark" : "light"}
                value={cell.content}
                onChange={(val) => onChangeContent(val ?? "")}
                options={{
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  fontSize: 13,
                  lineHeight: 20,
                  tabSize: 4,
                  insertSpaces: true,
                  detectIndentation: false,
                  automaticLayout: true,
                  wordWrap: "on",
                  padding: { top: 10, bottom: 10 },
                  lineNumbersMinChars: 3,
                  folding: false,
                }}
                onMount={(editor, monaco) => {
                  editor.onDidFocusEditorText(() => {
                    onEnterEdit();
                  });
                  editor.addCommand(monaco.KeyMod.Shift | monaco.KeyCode.Enter, () => {
                    onRun(true);
                  });
                  editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
                    onRun(false);
                  });
                  editor.addCommand(monaco.KeyCode.Escape, () => {
                    onExitEdit();
                    if (document.activeElement instanceof HTMLElement) {
                      document.activeElement.blur();
                    }
                  });
                }}
              />
            </div>
          ) : isEditMode ? (
            <div className="p-3">
              <textarea
                id={`md-edit-${cell.id}`}
                value={cell.content}
                rows={Math.max(4, cell.content.split(/\r?\n/).length + 1)}
                onChange={(e) => onChangeContent(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.shiftKey || e.ctrlKey || e.metaKey) && e.key === "Enter") {
                    e.preventDefault();
                    onExitEdit();
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    onExitEdit();
                  }
                }}
                placeholder="Tulis catatan Markdown atau rumus LaTeX ($...$ / $$...$$)..."
                className="w-full resize-y rounded-[8px] border p-3 font-mono text-[13px] leading-relaxed outline-none"
                style={{
                  borderColor: "var(--nb-border)",
                  backgroundColor: "var(--nb-panel)",
                  color: "var(--nb-ink)",
                }}
              />
            </div>
          ) : (
            <div className="px-5 py-3.5 text-[14px] leading-relaxed">
              {cell.content.trim() ? (
                <MarkdownMath content={cell.content} />
              ) : (
                <p className="italic opacity-60">Klik ganda untuk menulis Markdown / LaTeX...</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Cell Output Area */}
      {cell.kind === "code" && (cell.stdout || cell.stderr || cell.plotData) && (
        <div className="border-t" style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-panel)" }}>
          <div className="flex items-center justify-between px-3.5 py-1 font-mono text-[10px]" style={{ color: "var(--nb-muted)" }}>
            <span>Output</span>
            <div className="flex items-center gap-3">
              <button type="button" onClick={onToggleCollapseOutput} className="hover:underline">
                {cell.collapsedOutput ? "Tampilkan Output" : "Lipat Output"}
              </button>
              <button type="button" onClick={onClearOutput} className="hover:underline">
                Hapus Output
              </button>
            </div>
          </div>

          {!cell.collapsedOutput && (
            <div className="px-4 pb-3 pt-1 space-y-2">
              {cell.stdout && (
                <pre className="m-0 max-h-[320px] overflow-auto whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed">
                  {cell.stdout}
                </pre>
              )}
              {cell.stderr && (
                <pre className="m-0 max-h-[260px] overflow-auto whitespace-pre-wrap break-words rounded-[8px] border border-red-500/30 bg-red-500/10 p-2.5 font-mono text-[12px] text-red-500">
                  {cell.stderr}
                </pre>
              )}
              {cell.plotData && (
                <div className="overflow-x-auto rounded-[8px] border bg-white p-2" style={{ borderColor: "var(--nb-border)" }}>
                  <img
                    src={cell.plotData}
                    alt={`Grafik output sel ${index + 1}`}
                    className="max-h-[420px] w-auto"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
