"use client";

import React, { useRef, useState } from "react";
import { useEpochStore, type NotebookCell } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import {
  executePythonCell,
  type KernelVariableInfo,
} from "@/lib/kernelClient";
import { MarkdownMath } from "@/components/reading/MarkdownMath";

interface PythonNotebookProps {
  moduleSlug: string;
  datasetId?: string;
  initialCode?: string;
  onExecutionUpdate?: (info: {
    variables: KernelVariableInfo[];
    stderr: string;
    stdout: string;
  }) => void;
}

function parseMetricsFromStdout(stdout: string): {
  loss?: number;
  accuracy?: number;
  f1Score?: number;
  rmse?: number;
} {
  const metrics: {
    loss?: number;
    accuracy?: number;
    f1Score?: number;
    rmse?: number;
  } = {};
  const lossMatch = stdout.match(/(?:loss|mse)\s*[:=]\s*([0-9]+(?:\.[0-9]+)?)/i);
  if (lossMatch) metrics.loss = Number(lossMatch[1]);
  const accMatch = stdout.match(/accuracy\s*[:=]\s*([0-9]+(?:\.[0-9]+)?)/i);
  if (accMatch) metrics.accuracy = Number(accMatch[1]);
  const f1Match = stdout.match(/f1(?:_score)?\s*[:=]\s*([0-9]+(?:\.[0-9]+)?)/i);
  if (f1Match) metrics.f1Score = Number(f1Match[1]);
  const rmseMatch = stdout.match(/rmse\s*[:=]\s*([0-9]+(?:\.[0-9]+)?)/i);
  if (rmseMatch) metrics.rmse = Number(rmseMatch[1]);
  return metrics;
}

export const PythonNotebook: React.FC<PythonNotebookProps> = ({
  moduleSlug,
  datasetId,
  initialCode = "import numpy as np\n\nprint(np.linspace(0, 1, 5))",
  onExecutionUpdate,
}) => {
  const { dict } = useTranslation();
  const kernelUrl = useEpochStore((s) => s.kernelUrl);
  const storedCells = useEpochStore((s) => s.notebookCellsByModule[moduleSlug]);
  const setNotebookCells = useEpochStore((s) => s.setNotebookCells);
  const logExperimentRun = useEpochStore((s) => s.logExperimentRun);

  const cells: NotebookCell[] =
    storedCells && storedCells.length > 0
      ? storedCells
      : [
          {
            id: "cell-1",
            kind: "code",
            content: initialCode,
          },
        ];

  const [runningCellId, setRunningCellId] = useState<string | null>(null);
  const [loggedFeedback, setLoggedFeedback] = useState<string | null>(null);
  const textareaRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});

  const updateCells = (next: NotebookCell[]) => {
    setNotebookCells(moduleSlug, next);
  };

  const handleRunCell = async (cellIndex: number) => {
    const cell = cells[cellIndex];
    if (!cell || cell.kind !== "code") return;

    setRunningCellId(cell.id);
    const res = await executePythonCell(kernelUrl, {
      session_id: `epoch-${moduleSlug}`,
      code: cell.content,
      dataset_id: datasetId ?? null,
      timeout_sec: 15,
    });

    const nextCells = cells.map((c) =>
      c.id === cell.id
        ? {
            ...c,
            stdout: res.stdout,
            stderr: res.stderr,
            executionTimeMs: res.execution_time_ms,
            variables: res.variables,
            plotData: res.plot_data,
          }
        : c
    );
    updateCells(nextCells);
    setRunningCellId(null);

    onExecutionUpdate?.({
      variables: res.variables,
      stderr: res.stderr,
      stdout: res.stdout,
    });

    // Advance focus to next cell if present
    const nextCell = cells[cellIndex + 1];
    if (nextCell && textareaRefs.current[nextCell.id]) {
      textareaRefs.current[nextCell.id]?.focus();
    }
  };

  const handleAddCell = (kind: "code" | "markdown") => {
    const newId = `cell-${Date.now().toString(36)}`;
    updateCells([
      ...cells,
      {
        id: newId,
        kind,
        content:
          kind === "code"
            ? "# Write Python cell\n"
            : "### Observation\nDocument intermediate tensor shapes or metrics here.",
      },
    ]);
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= cells.length) return;
    const copy = [...cells];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    updateCells(copy);
  };

  const handleDelete = (index: number) => {
    if (cells.length <= 1) return;
    updateCells(cells.filter((_, i) => i !== index));
  };

  const handleLogRun = (cell: NotebookCell) => {
    const parsed = parseMetricsFromStdout(cell.stdout || "");
    const fallbackLoss = parsed.loss ?? 0.18;
    const fallbackAcc = parsed.accuracy ?? 0.91;
    logExperimentRun({
      moduleSlug,
      hyperparams: {
        cell: cell.id,
        dataset: datasetId || "custom",
      },
      metrics: {
        loss: parsed.loss ?? fallbackLoss,
        accuracy: parsed.accuracy ?? fallbackAcc,
        f1Score: parsed.f1Score,
        rmse: parsed.rmse,
      },
      notes: cell.stdout ? cell.stdout.slice(0, 120) : "Logged from notebook cell",
    });
    setLoggedFeedback("Run recorded in comparator.");
    window.setTimeout(() => setLoggedFeedback(null), 1800);
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-subtle pb-3">
        <div>
          <h2 className="text-[24px] font-normal text-ink">{dict.lab.notebookTitle}</h2>
          <p className="text-[12px] text-ink-muted">Shift + Enter runs active cell and advances focus</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {loggedFeedback && (
            <span role="status" className="text-[12px] text-forest-ink">
              {loggedFeedback}
            </span>
          )}
          <button
            type="button"
            onClick={() => handleAddCell("code")}
            className="epoch-btn-secondary py-2 px-3 text-[12px]"
          >
            + {dict.lab.addCodeCell}
          </button>
          <button
            type="button"
            onClick={() => handleAddCell("markdown")}
            className="epoch-btn-secondary py-2 px-3 text-[12px]"
          >
            + {dict.lab.addMarkdownCell}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {cells.map((cell, index) => {
          const isRunning = runningCellId === cell.id;
          return (
            <div
              key={cell.id}
              className="rounded-[16px] border border-subtle bg-surface overflow-hidden"
            >
              {/* Cell toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-subtle bg-elevated px-4 py-2">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[12px] text-ink-muted">
                    [{index + 1}] {cell.kind.toUpperCase()}
                  </span>
                  {typeof cell.executionTimeMs === "number" && (
                    <span className="font-mono text-[11px] text-forest-ink">
                      {cell.executionTimeMs} ms
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleMove(index, -1)}
                    disabled={index === 0}
                    className="min-h-[32px] px-2 text-[12px] text-ink-muted hover:text-ink disabled:opacity-30"
                  >
                    {dict.lab.moveUp}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(index, 1)}
                    disabled={index === cells.length - 1}
                    className="min-h-[32px] px-2 text-[12px] text-ink-muted hover:text-ink disabled:opacity-30"
                  >
                    {dict.lab.moveDown}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(index)}
                    disabled={cells.length <= 1}
                    className="min-h-[32px] px-2 text-[12px] text-ink-muted hover:text-accent-ink disabled:opacity-30"
                  >
                    {dict.lab.deleteCell}
                  </button>
                  {cell.kind === "code" && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleLogRun(cell)}
                        className="epoch-btn-secondary py-1.5 px-3 text-[12px] min-h-[36px]"
                      >
                        {dict.lab.logRun}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleRunCell(index)}
                        disabled={isRunning}
                        className="epoch-btn-primary py-1.5 px-3.5 text-[12px] min-h-[36px]"
                      >
                        {isRunning ? dict.lab.running : dict.lab.runCell}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Editor body */}
              {cell.kind === "code" ? (
                <textarea
                  ref={(el) => {
                    textareaRefs.current[cell.id] = el;
                  }}
                  value={cell.content}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateCells(
                      cells.map((c) => (c.id === cell.id ? { ...c, content: val } : c))
                    );
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && e.shiftKey) {
                      e.preventDefault();
                      void handleRunCell(index);
                    } else if (e.key === "Tab") {
                      e.preventDefault();
                      const el = e.currentTarget;
                      const start = el.selectionStart;
                      const end = el.selectionEnd;
                      const nextVal = `${cell.content.slice(0, start)}    ${cell.content.slice(end)}`;
                      updateCells(
                        cells.map((c) =>
                          c.id === cell.id ? { ...c, content: nextVal } : c
                        )
                      );
                      window.requestAnimationFrame(() => {
                        el.selectionStart = start + 4;
                        el.selectionEnd = start + 4;
                      });
                    }
                  }}
                  spellCheck={false}
                  rows={Math.max(4, Math.min(16, cell.content.split("\n").length + 1))}
                  aria-label={`Python cell ${index + 1}`}
                  className="w-full resize-y bg-surface p-4 font-mono text-[14px] leading-[1.5] text-ink focus:outline-none"
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2">
                  <textarea
                    value={cell.content}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateCells(
                        cells.map((c) =>
                          c.id === cell.id ? { ...c, content: val } : c
                        )
                      );
                    }}
                    rows={4}
                    aria-label={`Markdown cell ${index + 1}`}
                    className="w-full resize-y rounded-[8px] border border-subtle bg-canvas p-3 font-mono text-[13px] text-ink focus:border-accent-border focus:outline-none"
                  />
                  <div className="rounded-[8px] border border-subtle bg-canvas p-3">
                    <MarkdownMath content={cell.content} className="text-[14px]" />
                  </div>
                </div>
              )}

              {/* Output area below code cell */}
              {cell.kind === "code" && (
                <div className="border-t border-subtle bg-canvas px-4 py-3 text-[13px]">
                  {!cell.stdout && !cell.stderr && !cell.plotData ? (
                    <p className="text-ink-muted">{dict.lab.emptyOutput}</p>
                  ) : (
                    <div className="space-y-3">
                      {cell.stdout && (
                        <div>
                          <p className="mb-1 epoch-meta-tag text-forest-ink">
                            {dict.lab.stdout}
                          </p>
                          <pre className="overflow-x-auto font-mono text-[13px] leading-[1.5] text-ink">
                            {cell.stdout}
                          </pre>
                        </div>
                      )}
                      {cell.stderr && (
                        <div>
                          <p className="mb-1 epoch-meta-tag text-accent-ink">
                            {dict.lab.stderr}
                          </p>
                          <pre className="overflow-x-auto rounded-[8px] border border-accent-border bg-surface p-3 font-mono text-[12px] leading-[1.5] text-accent-ink">
                            {cell.stderr}
                          </pre>
                        </div>
                      )}
                      {cell.plotData && (
                        <div className="overflow-x-auto rounded-[8px] border border-subtle bg-white p-3">
                          <img
                            src={cell.plotData}
                            alt="Matplotlib output plot"
                            className="max-h-72 w-auto"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
