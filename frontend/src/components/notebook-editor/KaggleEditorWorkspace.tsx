"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { executePythonCell } from "@/lib/kernelClient";
import {
  getSavedCompanionToken,
  interruptCompanionKernel,
  probeCompanionHealth,
  restartCompanionKernel,
  type CompanionHealth,
} from "@/lib/companionClient";
import {
  downloadNotebookIpynb,
  fetchSingleStudioNotebook,
  makeCellId,
  updateStudioNotebook,
  type AttachedDatasetRecord,
  type NotebookCellRecord,
  type NotebookRuntimeTarget,
  type NotebookVersionRecord,
  type StudioNotebook,
} from "@/lib/notebooksStore";
import { useEpochStore } from "@/store/useEpochStore";
import { OutlinePanel } from "@/components/notebook-editor/OutlinePanel";
import { NotebookCellItem } from "@/components/notebook-editor/NotebookCellItem";
import { RightSidebarPanel } from "@/components/notebook-editor/RightSidebarPanel";
import { AddInputModal } from "@/components/notebook-editor/AddInputModal";
import { DatasetPreviewModal } from "@/components/notebook-editor/DatasetPreviewModal";
import { DraftTerminalPanel } from "@/components/notebook-editor/DraftTerminalPanel";

const EDITOR_THEME_KEY = "epoch_notebook_editor_theme_v1";

interface KaggleEditorWorkspaceProps {
  notebookId: string;
}

export const KaggleEditorWorkspace: React.FC<KaggleEditorWorkspaceProps> = ({ notebookId }) => {
  const kernelUrl = useEpochStore((s) => s.kernelUrl);

  const [notebook, setNotebook] = useState<StudioNotebook | null>(null);
  const [loading, setLoading] = useState(true);
  const [editorTheme, setEditorTheme] = useState<"paper" | "dark">("paper");

  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [terminalOpen, setTerminalOpen] = useState(false);

  const [selectedCellId, setSelectedCellId] = useState<string | null>(null);
  const [editingCellId, setEditingCellId] = useState<string | null>(null);
  const [runningCellId, setRunningCellId] = useState<string | null>(null);
  const [runningAll, setRunningAll] = useState(false);

  const [saveState, setSaveState] = useState<"saved" | "saving" | "dirty">("saved");
  const [internetEnabled, setInternetEnabled] = useState(true);
  const [companionHealth, setCompanionHealth] = useState<CompanionHealth | null>(null);

  const [addInputOpen, setAddInputOpen] = useState(false);
  const [previewPath, setPreviewPath] = useState<string | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [queuedTerminalCmd, setQueuedTerminalCmd] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const saveTimerRef = useRef<number | null>(null);
  const lastDKeyTimeRef = useRef<number>(0);
  const stopRunAllRef = useRef(false);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(EDITOR_THEME_KEY);
      if (savedTheme === "dark" || savedTheme === "paper") setEditorTheme(savedTheme);
    } catch {
      // ignore storage errors
    }
    if (window.innerWidth < 1024) {
      setLeftOpen(false);
      setRightOpen(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetchSingleStudioNotebook(notebookId).then((loaded) => {
      if (cancelled) return;
      if (loaded) {
        setNotebook(loaded);
        setSelectedCellId(loaded.cells[0]?.id ?? null);
      } else {
        // Provide instant scratchpad fallback if unknown id navigated directly
        const now = new Date().toISOString();
        const fallback: StudioNotebook = {
          id: notebookId,
          title: "Notebook Baru",
          description: "",
          category: "eksplorasi",
          tags: ["python"],
          sourceLabel: null,
          sourceUrl: null,
          linkedCurriculumId: null,
          linkedRoadmapNodeId: null,
          defaultRuntime: "browser",
          attachedDatasets: [],
          versions: [{ version: 1, label: "Versi Awal", savedAt: now, snapshotCellCount: 1 }],
          cells: [
            {
              id: makeCellId(),
              kind: "code",
              content: "import numpy as np\n\nprint('Epoch Kaggle-Layout Editor siap!')",
            },
          ],
          driveFileId: null,
          isPublicShare: false,
          lastSyncedAt: null,
          createdAt: now,
          updatedAt: now,
        };
        setNotebook(fallback);
        setSelectedCellId(fallback.cells[0].id);
      }
      setLoading(false);
    });
    void probeCompanionHealth(getSavedCompanionToken()).then(setCompanionHealth);
    return () => {
      cancelled = true;
    };
  }, [notebookId]);

  const schedulePersist = useCallback((nextNb: StudioNotebook, syncDrive = false) => {
    setSaveState("dirty");
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(async () => {
      setSaveState("saving");
      await updateStudioNotebook(nextNb.id, { ...nextNb, syncDrive });
      setSaveState("saved");
    }, 650);
  }, []);

  const mutateNotebook = useCallback(
    (updater: (prev: StudioNotebook) => StudioNotebook, syncDrive = false) => {
      setNotebook((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        schedulePersist(next, syncDrive);
        return next;
      });
    },
    [schedulePersist]
  );

  const toggleEditorTheme = () => {
    setEditorTheme((prev) => {
      const next = prev === "paper" ? "dark" : "paper";
      try {
        localStorage.setItem(EDITOR_THEME_KEY, next);
      } catch {
        // ignore storage error
      }
      return next;
    });
  };

  const insertCell = useCallback(
    (kind: "code" | "markdown", position: "above" | "below" | "end") => {
      const newCell: NotebookCellRecord = {
        id: makeCellId(),
        kind,
        content: kind === "markdown" ? "## Catatan Baru\nTulis penjelasan di sini..." : "",
      };
      mutateNotebook((prev) => {
        const idx = selectedCellId ? prev.cells.findIndex((c) => c.id === selectedCellId) : -1;
        const nextCells = [...prev.cells];
        if (position === "above" && idx >= 0) {
          nextCells.splice(idx, 0, newCell);
        } else if (position === "below" && idx >= 0) {
          nextCells.splice(idx + 1, 0, newCell);
        } else {
          nextCells.push(newCell);
        }
        return { ...prev, cells: nextCells };
      });
      setSelectedCellId(newCell.id);
      setEditingCellId(newCell.id);
    },
    [mutateNotebook, selectedCellId]
  );

  const virtualFilesForPyodide = useMemo(() => {
    if (!notebook) return [];
    const files: { path: string; content: string }[] = [];
    for (const ds of notebook.attachedDatasets) {
      if (!ds.inlineCsv) continue;
      const targetPath = ds.files?.[0]?.mountPath || `${ds.mountPath}/${ds.slug}.csv`;
      files.push({ path: targetPath, content: ds.inlineCsv });
    }
    return files;
  }, [notebook]);

  const runSingleCell = useCallback(
    async (cellId: string, advance = false) => {
      if (!notebook) return;
      const idx = notebook.cells.findIndex((c) => c.id === cellId);
      const cell = notebook.cells[idx];
      if (!cell) return;

      if (cell.kind === "markdown") {
        setEditingCellId(null);
        if (advance) {
          const next = notebook.cells[idx + 1];
          if (next) setSelectedCellId(next.id);
          else insertCell("code", "end");
        }
        return;
      }

      setRunningCellId(cellId);
      const maxExec = Math.max(0, ...notebook.cells.map((c) => c.executionCount ?? 0));
      const res = await executePythonCell(kernelUrl, {
        session_id: `epoch-nb-${notebook.id}`,
        code: cell.content,
        preferredRuntime: notebook.defaultRuntime === "companion" ? "companion" : "browser",
        virtualFiles: virtualFilesForPyodide,
        timeout_sec: 20,
      });

      mutateNotebook((prev) => ({
        ...prev,
        cells: prev.cells.map((c) =>
          c.id === cellId
            ? {
                ...c,
                stdout: res.stdout,
                stderr: res.stderr,
                executionTimeMs: res.execution_time_ms,
                executionCount: (c.executionCount ?? 0) > 0 ? c.executionCount : maxExec + 1,
                plotData: res.plot_data,
              }
            : c
        ),
      }));
      setRunningCellId(null);

      if (advance) {
        const next = notebook.cells[idx + 1];
        if (next) {
          setSelectedCellId(next.id);
        } else {
          insertCell("code", "end");
        }
      }
    },
    [notebook, kernelUrl, virtualFilesForPyodide, mutateNotebook, insertCell]
  );

  const handleRunAll = async () => {
    if (!notebook || runningAll) return;
    stopRunAllRef.current = false;
    setRunningAll(true);
    for (const c of notebook.cells) {
      if (stopRunAllRef.current) break;
      if (c.kind === "code") {
        await runSingleCell(c.id, false);
      }
    }
    setRunningAll(false);
  };

  const handleInterrupt = async () => {
    stopRunAllRef.current = true;
    setRunningAll(false);
    setRunningCellId(null);
    if (companionHealth?.paired && notebook) {
      await interruptCompanionKernel(`epoch-nb-${notebook.id}`, getSavedCompanionToken());
    }
    setStatusBanner("Eksekusi kernel dihentikan.");
  };

  const handleRestartAndClear = async () => {
    if (!notebook) return;
    stopRunAllRef.current = true;
    if (companionHealth?.paired) {
      await restartCompanionKernel(`epoch-nb-${notebook.id}`, getSavedCompanionToken());
    }
    mutateNotebook((prev) => ({
      ...prev,
      cells: prev.cells.map((c) => ({
        ...c,
        stdout: undefined,
        stderr: undefined,
        plotData: null,
        executionTimeMs: undefined,
        executionCount: undefined,
      })),
    }));
    setStatusBanner("Kernel dimulai ulang dan seluruh output dibersihkan.");
  };

  const handleSaveVersion = async () => {
    if (!notebook) return;
    const nextVerNum =
      notebook.versions.length > 0
        ? Math.max(...notebook.versions.map((v) => v.version)) + 1
        : 1;
    const labelInput = window.prompt(
      `Label untuk Versi v${nextVerNum}:`,
      `Checkpoint v${nextVerNum}`
    );
    if (labelInput === null) return;
    const snapshot: NotebookVersionRecord = {
      version: nextVerNum,
      label: labelInput.trim() || `Checkpoint v${nextVerNum}`,
      savedAt: new Date().toISOString(),
      snapshotCellCount: notebook.cells.length,
      cells: notebook.cells.map((c) => ({ ...c })),
    };
    const nextNb: StudioNotebook = {
      ...notebook,
      versions: [snapshot, ...notebook.versions],
    };
    setNotebook(nextNb);
    setSaveState("saving");
    await updateStudioNotebook(nextNb.id, { ...nextNb, syncDrive: true });
    setSaveState("saved");
    setStatusBanner(`Versi v${nextVerNum} ("${snapshot.label}") tersimpan.`);
  };

  // Jupyter / Kaggle keyboard shortcuts handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (addInputOpen || previewPath || shareModalOpen || shortcutsOpen) return;
      const target = e.target as HTMLElement | null;
      const isTextInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.closest(".monaco-editor") !== null);

      if ((e.shiftKey || e.ctrlKey || e.metaKey) && e.key === "Enter" && selectedCellId && !isTextInput) {
        e.preventDefault();
        void runSingleCell(selectedCellId, e.shiftKey);
        return;
      }

      if (e.key === "Escape") {
        setEditingCellId(null);
        return;
      }

      if (isTextInput || editingCellId !== null || !selectedCellId || !notebook) return;

      if (e.key === "Enter") {
        e.preventDefault();
        setEditingCellId(selectedCellId);
      } else if (e.key === "a" || e.key === "A") {
        e.preventDefault();
        insertCell("code", "above");
      } else if (e.key === "b" || e.key === "B") {
        e.preventDefault();
        insertCell("code", "below");
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        mutateNotebook((prev) => ({
          ...prev,
          cells: prev.cells.map((c) => (c.id === selectedCellId ? { ...c, kind: "markdown" } : c)),
        }));
      } else if (e.key === "y" || e.key === "Y") {
        e.preventDefault();
        mutateNotebook((prev) => ({
          ...prev,
          cells: prev.cells.map((c) => (c.id === selectedCellId ? { ...c, kind: "code" } : c)),
        }));
      } else if (e.key === "d" || e.key === "D") {
        const now = Date.now();
        if (now - lastDKeyTimeRef.current < 600) {
          e.preventDefault();
          if (notebook.cells.length > 1) {
            const curIdx = notebook.cells.findIndex((c) => c.id === selectedCellId);
            const nextFocus = notebook.cells[curIdx + 1]?.id ?? notebook.cells[curIdx - 1]?.id ?? null;
            mutateNotebook((prev) => ({
              ...prev,
              cells: prev.cells.filter((c) => c.id !== selectedCellId),
            }));
            setSelectedCellId(nextFocus);
          }
          lastDKeyTimeRef.current = 0;
        } else {
          lastDKeyTimeRef.current = now;
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    addInputOpen,
    previewPath,
    shareModalOpen,
    shortcutsOpen,
    selectedCellId,
    editingCellId,
    notebook,
    runSingleCell,
    insertCell,
    mutateNotebook,
  ]);

  const themeVars: React.CSSProperties =
    editorTheme === "dark"
      ? ({
          "--nb-bg": "#181715",
          "--nb-panel": "#211F1C",
          "--nb-cell": "#141311",
          "--nb-ink": "#EDE9E2",
          "--nb-muted": "#ABA49A",
          "--nb-accent": "#D46644",
          "--nb-forest": "#4E8A78",
          "--nb-border": "rgba(237, 233, 226, 0.14)",
        } as React.CSSProperties)
      : ({
          "--nb-bg": "#FAF7F2",
          "--nb-panel": "#F3EFE8",
          "--nb-cell": "#FFFFFF",
          "--nb-ink": "#1C1A17",
          "--nb-muted": "#5C574F",
          "--nb-accent": "#C0512F",
          "--nb-forest": "#2F5B4F",
          "--nb-border": "rgba(28, 26, 23, 0.14)",
        } as React.CSSProperties);

  if (loading || !notebook) {
    return (
      <div
        className="flex h-screen items-center justify-center font-mono text-[13px]"
        style={{ ...themeVars, backgroundColor: "var(--nb-bg)", color: "var(--nb-muted)" }}
      >
        Memuat ruang kerja Notebook Studio...
      </div>
    );
  }

  const companionOnline = Boolean(companionHealth?.reachable && companionHealth?.paired);
  const runtimeLabel =
    notebook.defaultRuntime === "companion"
      ? companionOnline
        ? `Companion (${companionHealth?.gpuAvailable ? companionHealth.gpuName : "CPU Lokal"})`
        : "Companion Offline -> WASM"
      : notebook.defaultRuntime === "colab"
      ? "Google Colab Sync"
      : "Browser Pyodide (WASM)";

  return (
    <div
      className="flex h-screen w-full flex-col overflow-hidden"
      style={{
        ...themeVars,
        backgroundColor: "var(--nb-bg)",
        color: "var(--nb-ink)",
      }}
    >
      {/* Zone 1: Top Header & Kaggle-Style Action Toolbar */}
      <header
        className="border-b"
        style={{ backgroundColor: "var(--nb-panel)", borderColor: "var(--nb-border)" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <Link
              href="/notebooks"
              className="flex h-8 shrink-0 items-center gap-1 rounded-[8px] border px-2.5 text-[12px] font-medium no-underline"
              style={{
                borderColor: "var(--nb-border)",
                backgroundColor: "var(--nb-cell)",
                color: "var(--nb-ink)",
              }}
            >
              <span>&larr;</span>
              <span className="hidden sm:inline">My Notebooks</span>
            </Link>

            <input
              type="text"
              aria-label="Judul Notebook"
              value={notebook.title}
              onChange={(e) =>
                mutateNotebook((prev) => ({ ...prev, title: e.target.value }))
              }
              className="min-w-[140px] flex-1 max-w-[420px] truncate rounded-[8px] border border-transparent bg-transparent px-2 py-1 text-[16px] font-semibold outline-none focus:border-current"
            />

            <span className="hidden md:inline font-mono text-[11px]" style={{ color: "var(--nb-muted)" }}>
              {saveState === "saving"
                ? "Menyimpan..."
                : saveState === "dirty"
                ? "Belum disimpan..."
                : "Tersimpan"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={toggleEditorTheme}
              title="Ubah tema editor (Paper / Dark Lab)"
              className="h-8 rounded-[8px] border px-2.5 font-mono text-[11px]"
              style={{
                borderColor: "var(--nb-border)",
                backgroundColor: "var(--nb-cell)",
                color: "var(--nb-ink)",
              }}
            >
              {editorTheme === "paper" ? "Dark Lab" : "Warm Paper"}
            </button>

            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="h-8 rounded-[8px] border px-3 text-[12px] font-medium"
              style={{
                borderColor: "var(--nb-border)",
                backgroundColor: "var(--nb-cell)",
                color: "var(--nb-ink)",
              }}
            >
              Share
            </button>

            <button
              type="button"
              onClick={() => void handleSaveVersion()}
              className="h-8 rounded-[8px] px-3.5 text-[12px] font-semibold text-white"
              style={{ backgroundColor: "var(--nb-accent)" }}
            >
              Save Version (v{notebook.versions.length > 0 ? Math.max(...notebook.versions.map((v) => v.version)) : 1})
            </button>
          </div>
        </div>

        {/* Sub-Toolbar: Execution + Cell Manipulation + Drawer Toggles */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t px-3.5 py-1.5"
          style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-bg)" }}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLeftOpen((o) => !o)}
              className="h-7 rounded-[7px] border px-2.5 font-mono text-[11px]"
              style={{
                borderColor: "var(--nb-border)",
                backgroundColor: leftOpen ? "var(--nb-cell)" : "transparent",
                color: leftOpen ? "var(--nb-accent)" : "var(--nb-muted)",
              }}
            >
              Outline
            </button>

            <span className="mx-1 h-4 w-px" style={{ backgroundColor: "var(--nb-border)" }} />

            <button
              type="button"
              onClick={() => insertCell("code", "below")}
              className="h-7 rounded-[7px] border px-2.5 text-[12px] font-medium"
              style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
            >
              + Code
            </button>
            <button
              type="button"
              onClick={() => insertCell("markdown", "below")}
              className="h-7 rounded-[7px] border px-2.5 text-[12px] font-medium"
              style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
            >
              + Markdown
            </button>

            <span className="mx-1 h-4 w-px" style={{ backgroundColor: "var(--nb-border)" }} />

            <button
              type="button"
              disabled={runningAll}
              onClick={() => void handleRunAll()}
              className="h-7 rounded-[7px] px-3 text-[12px] font-semibold text-white disabled:opacity-60"
              style={{ backgroundColor: "var(--nb-forest)" }}
            >
              {runningAll ? "Menjalankan Semua..." : "Run All"}
            </button>

            <button
              type="button"
              onClick={() => void handleInterrupt()}
              className="h-7 rounded-[7px] border px-2.5 text-[12px]"
              style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
            >
              Stop
            </button>

            <button
              type="button"
              onClick={() => void handleRestartAndClear()}
              className="h-7 rounded-[7px] border px-2.5 text-[12px]"
              style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
            >
              Restart &amp; Clear
            </button>
          </div>

          <div className="flex items-center gap-2">
            {statusBanner && (
              <span className="hidden lg:inline font-mono text-[11px]" style={{ color: "var(--nb-forest)" }}>
                {statusBanner}
              </span>
            )}
            <button
              type="button"
              onClick={() => setRightOpen((o) => !o)}
              className="h-7 rounded-[7px] border px-2.5 font-mono text-[11px]"
              style={{
                borderColor: "var(--nb-border)",
                backgroundColor: rightOpen ? "var(--nb-cell)" : "transparent",
                color: rightOpen ? "var(--nb-accent)" : "var(--nb-muted)",
              }}
            >
              Input &amp; Sesi
            </button>
          </div>
        </div>
      </header>

      {/* Main Middle 3-Column Body */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Zone 2: Left Outline Sidebar */}
        {leftOpen && (
          <div className="w-[240px] shrink-0 overflow-hidden max-lg:absolute max-lg:inset-y-0 max-lg:left-0 max-lg:z-30 max-lg:shadow-2xl">
            <OutlinePanel
              cells={notebook.cells}
              versions={notebook.versions}
              activeCellId={selectedCellId}
              onSelectCell={(cellId) => {
                setSelectedCellId(cellId);
                document.getElementById(`nb-cell-${cellId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
              }}
              onRestoreVersion={(ver) => {
                if (!ver.cells) return;
                if (!window.confirm(`Pulihkan sel notebook ke versi v${ver.version} ("${ver.label}")?`)) return;
                mutateNotebook((prev) => ({
                  ...prev,
                  cells: ver.cells!.map((c) => ({ ...c })),
                }));
                setStatusBanner(`Notebook dipulihkan ke v${ver.version}.`);
              }}
              onClose={() => setLeftOpen(false)}
            />
          </div>
        )}

        {/* Zone 3: Center Cell Canvas */}
        <main
          className="flex-1 overflow-y-auto px-4 py-5 sm:px-8"
          style={{ backgroundColor: "var(--nb-bg)" }}
          onClick={() => setEditingCellId(null)}
        >
          <div className="mx-auto max-w-[920px] space-y-4 pb-12">
            {notebook.sourceLabel && (
              <div
                className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border px-3.5 py-2 text-[12px]"
                style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-panel)" }}
              >
                <span>
                  Sumber materi:{" "}
                  {notebook.sourceUrl ? (
                    notebook.sourceUrl.startsWith("http") ? (
                      <a
                        href={notebook.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium underline"
                        style={{ color: "var(--nb-accent)" }}
                      >
                        {notebook.sourceLabel} &#8599;
                      </a>
                    ) : (
                      <Link
                        href={notebook.sourceUrl}
                        className="font-medium underline"
                        style={{ color: "var(--nb-accent)" }}
                      >
                        {notebook.sourceLabel}
                      </Link>
                    )
                  ) : (
                    <strong>{notebook.sourceLabel}</strong>
                  )}
                </span>
                <span className="font-mono text-[11px]" style={{ color: "var(--nb-muted)" }}>
                  Esc: Command Mode &bull; Shift+Enter: Jalankan Sel
                </span>
              </div>
            )}

            {notebook.cells.map((cell, idx) => (
              <NotebookCellItem
                key={cell.id}
                cell={cell}
                index={idx}
                totalCells={notebook.cells.length}
                isSelected={cell.id === selectedCellId}
                isEditMode={cell.id === editingCellId}
                isRunning={runningCellId === cell.id}
                editorTheme={editorTheme}
                onSelect={() => setSelectedCellId(cell.id)}
                onEnterEdit={() => {
                  setSelectedCellId(cell.id);
                  setEditingCellId(cell.id);
                }}
                onExitEdit={() => setEditingCellId(null)}
                onChangeContent={(next) =>
                  mutateNotebook((prev) => ({
                    ...prev,
                    cells: prev.cells.map((c) => (c.id === cell.id ? { ...c, content: next } : c)),
                  }))
                }
                onRun={(advance) => void runSingleCell(cell.id, advance)}
                onMoveUp={() => {
                  if (idx <= 0) return;
                  mutateNotebook((prev) => {
                    const arr = [...prev.cells];
                    [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                    return { ...prev, cells: arr };
                  });
                }}
                onMoveDown={() => {
                  if (idx >= notebook.cells.length - 1) return;
                  mutateNotebook((prev) => {
                    const arr = [...prev.cells];
                    [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
                    return { ...prev, cells: arr };
                  });
                }}
                onDuplicate={() => {
                  const copy: NotebookCellRecord = { ...cell, id: makeCellId() };
                  mutateNotebook((prev) => {
                    const arr = [...prev.cells];
                    arr.splice(idx + 1, 0, copy);
                    return { ...prev, cells: arr };
                  });
                  setSelectedCellId(copy.id);
                }}
                onDelete={() => {
                  if (notebook.cells.length <= 1) return;
                  const nextId = notebook.cells[idx + 1]?.id ?? notebook.cells[idx - 1]?.id ?? null;
                  mutateNotebook((prev) => ({
                    ...prev,
                    cells: prev.cells.filter((c) => c.id !== cell.id),
                  }));
                  setSelectedCellId(nextId);
                }}
                onToggleKind={() =>
                  mutateNotebook((prev) => ({
                    ...prev,
                    cells: prev.cells.map((c) =>
                      c.id === cell.id
                        ? { ...c, kind: c.kind === "code" ? "markdown" : "code" }
                        : c
                    ),
                  }))
                }
                onToggleCollapseInput={() =>
                  mutateNotebook((prev) => ({
                    ...prev,
                    cells: prev.cells.map((c) =>
                      c.id === cell.id ? { ...c, collapsedInput: !c.collapsedInput } : c
                    ),
                  }))
                }
                onToggleCollapseOutput={() =>
                  mutateNotebook((prev) => ({
                    ...prev,
                    cells: prev.cells.map((c) =>
                      c.id === cell.id ? { ...c, collapsedOutput: !c.collapsedOutput } : c
                    ),
                  }))
                }
                onClearOutput={() =>
                  mutateNotebook((prev) => ({
                    ...prev,
                    cells: prev.cells.map((c) =>
                      c.id === cell.id
                        ? { ...c, stdout: undefined, stderr: undefined, plotData: null, executionTimeMs: undefined }
                        : c
                    ),
                  }))
                }
              />
            ))}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => insertCell("code", "end")}
                className="min-h-[38px] rounded-[10px] border px-4 text-[12px] font-medium"
                style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
              >
                + Tambah Sel Kode
              </button>
              <button
                type="button"
                onClick={() => insertCell("markdown", "end")}
                className="min-h-[38px] rounded-[10px] border px-4 text-[12px] font-medium"
                style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
              >
                + Tambah Sel Markdown
              </button>
            </div>
          </div>
        </main>

        {/* Zone 4: Right Inspector Sidebar */}
        {rightOpen && (
          <div className="w-[310px] shrink-0 overflow-hidden max-lg:absolute max-lg:inset-y-0 max-lg:right-0 max-lg:z-30 max-lg:shadow-2xl">
            <RightSidebarPanel
              attachedDatasets={notebook.attachedDatasets}
              runtime={notebook.defaultRuntime}
              internetEnabled={internetEnabled}
              companionHealth={companionHealth}
              onChangeRuntime={(rt) =>
                mutateNotebook((prev) => ({ ...prev, defaultRuntime: rt }))
              }
              onToggleInternet={() => setInternetEnabled((v) => !v)}
              onOpenAddInput={() => setAddInputOpen(true)}
              onPreviewFile={(p) => setPreviewPath(p)}
              onRemoveAttachedDataset={(dsId) =>
                mutateNotebook((prev) => ({
                  ...prev,
                  attachedDatasets: prev.attachedDatasets.filter((d) => d.id !== dsId),
                }))
              }
              onClose={() => setRightOpen(false)}
            />
          </div>
        )}
      </div>

      {/* Zone 5: Bottom Console / Draft Terminal & Status Bar */}
      <DraftTerminalPanel
        open={terminalOpen}
        onToggle={() => setTerminalOpen((o) => !o)}
        companionOnline={companionOnline}
        runtimeLabel={runtimeLabel}
        cellCount={notebook.cells.length}
        queuedCommand={queuedTerminalCmd}
        onConsumeQueuedCommand={() => setQueuedTerminalCmd(null)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
      />

      {/* Modals */}
      <AddInputModal
        open={addInputOpen}
        companionOnline={companionOnline}
        onClose={() => setAddInputOpen(false)}
        onAttachDataset={(ds, insertStarter) => {
          mutateNotebook((prev) => {
            const exists = prev.attachedDatasets.some((d) => d.slug === ds.slug);
            const nextDs = exists
              ? prev.attachedDatasets.map((d) => (d.slug === ds.slug ? ds : d))
              : [...prev.attachedDatasets, ds];
            const firstFile = ds.files?.[0]?.mountPath || `${ds.mountPath}/${ds.slug}.csv`;
            const nextCells = insertStarter
              ? [
                  {
                    id: makeCellId(),
                    kind: "code" as const,
                    content: [
                      "import os",
                      "import pandas as pd",
                      "",
                      `for dirname, _, filenames in os.walk('${ds.mountPath}'):`,
                      "    for filename in filenames:",
                      "        print(os.path.join(dirname, filename))",
                      "",
                      `df = pd.read_csv('${firstFile}')`,
                      "print(df.head())",
                    ].join("\n"),
                  },
                  ...prev.cells,
                ]
              : prev.cells;
            return { ...prev, attachedDatasets: nextDs, cells: nextCells };
          });
          setStatusBanner(`Dataset "${ds.title}" terpasang di ${ds.mountPath}.`);
        }}
        onSendToTerminal={(cmd) => {
          setTerminalOpen(true);
          setQueuedTerminalCmd(cmd);
        }}
      />

      <DatasetPreviewModal
        open={previewPath !== null}
        mountPath={previewPath}
        attachedDatasets={notebook.attachedDatasets}
        companionOnline={companionOnline}
        onClose={() => setPreviewPath(null)}
      />

      {shareModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Bagikan Notebook"
        >
          <div
            className="w-full max-w-[460px] rounded-[16px] border p-5 shadow-2xl space-y-4"
            style={{ backgroundColor: "var(--nb-panel)", borderColor: "var(--nb-border)" }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--nb-border)" }}>
              <h2 className="text-[18px] font-semibold">Bagikan &amp; Ekspor Notebook</h2>
              <button
                type="button"
                onClick={() => setShareModalOpen(false)}
                className="rounded px-2 py-0.5 text-[16px]"
              >
                &times;
              </button>
            </div>

            <label className="flex items-center justify-between rounded-[10px] border p-3 text-[13px]" style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}>
              <span>Izinkan akses baca publik via tautan</span>
              <input
                type="checkbox"
                checked={notebook.isPublicShare}
                onChange={(e) =>
                  mutateNotebook((prev) => ({ ...prev, isPublicShare: e.target.checked }))
                }
              />
            </label>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(window.location.href);
                    setStatusBanner("Tautan editor disalin ke clipboard.");
                  } catch {
                    // ignore
                  }
                  setShareModalOpen(false);
                }}
                className="flex-1 min-h-[38px] rounded-[8px] px-3 text-[12px] font-semibold text-white"
                style={{ backgroundColor: "var(--nb-accent)" }}
              >
                Salin Tautan
              </button>

              <button
                type="button"
                onClick={() => downloadNotebookIpynb(notebook)}
                className="min-h-[38px] rounded-[8px] border px-3 text-[12px] font-medium"
                style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
              >
                Unduh .ipynb
              </button>

              {notebook.driveFileId && (
                <a
                  href={`https://colab.research.google.com/drive/${notebook.driveFileId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[38px] items-center rounded-[8px] border px-3 text-[12px] font-medium no-underline"
                  style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)", color: "var(--nb-ink)" }}
                >
                  Buka Colab &#8599;
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {shortcutsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Pintasan Keyboard Notebook"
        >
          <div
            className="w-full max-w-[440px] rounded-[16px] border p-5 shadow-2xl space-y-3"
            style={{ backgroundColor: "var(--nb-panel)", borderColor: "var(--nb-border)" }}
          >
            <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: "var(--nb-border)" }}>
              <h2 className="text-[17px] font-semibold">Pintasan Keyboard (Jupyter / Kaggle)</h2>
              <button type="button" onClick={() => setShortcutsOpen(false)} className="px-2">
                &times;
              </button>
            </div>
            <ul className="space-y-2 font-mono text-[12px]">
              {[
                ["Shift + Enter", "Jalankan sel & pindah ke sel berikutnya"],
                ["Ctrl/Cmd + Enter", "Jalankan sel & tetap fokus"],
                ["Esc", "Masuk ke Command Mode"],
                ["Enter", "Masuk ke Edit Mode"],
                ["A / B", "Sisipkan sel di atas / bawah (Command Mode)"],
                ["D, D", "Hapus sel aktif (tekan D dua kali)"],
                ["M / Y", "Ubah sel ke Markdown / Code (Command Mode)"],
              ].map(([key, desc]) => (
                <li key={key} className="flex items-center justify-between gap-3">
                  <kbd
                    className="rounded border px-2 py-0.5 text-[11px]"
                    style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
                  >
                    {key}
                  </kbd>
                  <span className="text-right text-[11px]" style={{ color: "var(--nb-muted)" }}>
                    {desc}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
