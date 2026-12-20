"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { INGESTED_NOTEBOOKS } from "@/data/ingested";
import type { IngestedNotebook, NotebookCategory } from "@/types/content";
import { useEpochStore } from "@/store/useEpochStore";
import { NotebookViewer } from "@/components/notebooks/NotebookViewer";
import { PythonNotebook } from "@/components/lab/PythonNotebook";
import { TensorShapeViz } from "@/components/lab/TensorShapeViz";
import {
  getSavedCompanionToken,
  probeCompanionHealth,
  type CompanionHealth,
} from "@/lib/companionClient";
import { triggerGoogleDriveConnect } from "@/lib/auth-client";
import { consumePendingNotebook } from "@/lib/ioaiProgress";
import type { KernelVariableInfo } from "@/lib/kernelClient";
import { CheckMark } from "@/lib/icons";
import { SPRING_CRISP } from "@/lib/motion";

const CATEGORIES: Array<"Semua" | NotebookCategory> = [
  "Semua",
  "Dasar Data Science",
  "Latihan EDA & Data",
  "Classical ML & Scikit-Learn",
  "Studi Kasus Komparasi",
  "Deep Learning Praktis",
  "Deep Learning From Scratch",
];

const USER_NOTEBOOKS_KEY = "epoch_user_notebooks_v1";

interface UserNotebookRecord {
  id: string;
  title: string;
  template: string;
  createdAt: string;
  code: string;
}

const TEMPLATES = [
  {
    id: "kosong",
    label: "Kosong",
    code: `# Notebook Python Baru\nimport numpy as np\n\nx = np.array([1.0, 2.0, 3.0])\nprint("Siap bereksperimen:", x)\n`,
  },
  {
    id: "eda-pandas",
    label: "EDA Pandas",
    code: `import pandas as pd\nimport numpy as np\n\ndf = pd.DataFrame({\n    "luas_m2": [45, 72, 110, 60, 95],\n    "kamar": [2, 3, 4, 2, 3],\n    "harga_jt": [450, 720, 1180, 590, 960],\n})\nprint(df.describe().round(2))\nprint("\\nKorelasi:\\n", df.corr().round(3))\n`,
  },
  {
    id: "sklearn-baseline",
    label: "Scikit-Learn Baseline",
    code: `from sklearn.datasets import load_iris\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.linear_model import LogisticRegression\n\nX, y = load_iris(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)\nmodel = LogisticRegression(max_iter=300).fit(X_tr, y_tr)\nprint("Akurasi Uji:", round(float(model.score(X_te, y_te)), 4))\n`,
  },
  {
    id: "pytorch-loop",
    label: "PyTorch Training Loop",
    code: `import numpy as np\n\n# Simulasi forward + backward step sederhana\nw, b = 0.0, 0.0\nx = np.array([1.0, 2.0, 3.0, 4.0])\ny = np.array([3.0, 5.0, 7.0, 9.0])\nlr = 0.05\nfor epoch in range(25):\n    pred = w * x + b\n    loss = np.mean((pred - y) ** 2)\n    dw = 2 * np.mean((pred - y) * x)\n    db = 2 * np.mean(pred - y)\n    w -= lr * dw\n    b -= lr * db\nprint(f"w={w:.3f}, b={b:.3f}, final loss={loss:.5f}")\n`,
  },
];

interface NotebooksHubProps {
  initialOpenNotebookId?: string | null;
  initialTab?: "collection" | "mine";
}

export const NotebooksHub: React.FC<NotebooksHubProps> = ({
  initialOpenNotebookId,
  initialTab = "collection",
}) => {
  const completedNotebooks = useEpochStore((s) => s.completedNotebooks);
  const driveConnected = useEpochStore((s) => s.driveConnected);

  const [activeTab, setActiveTab] = useState<"collection" | "mine">(initialTab);
  const [selectedNotebookId, setSelectedNotebookId] = useState<string | null>(
    initialOpenNotebookId ?? null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"Semua" | NotebookCategory>("Semua");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("Semua");
  const [libraryFilter, setLibraryFilter] = useState<string>("Semua");

  const [userNotebooks, setUserNotebooks] = useState<UserNotebookRecord[]>([]);
  const [activeUserNbId, setActiveUserNbId] = useState<string>("default-user-nb");
  const [variables, setVariables] = useState<KernelVariableInfo[]>([]);
  const [stderr, setStderr] = useState("");
  const [companionHealth, setCompanionHealth] = useState<CompanionHealth | null>(null);
  const [syncStatus, setSyncStatus] = useState<
    "Tersimpan di Google Drive" | "Menyimpan..." | "Tersimpan Lokal (Offline)"
  >("Tersimpan Lokal (Offline)");
  const [colabShareUrl, setColabShareUrl] = useState<string | null>(null);

  const notebookCellsMap = useEpochStore((s) => s.notebookCellsByModule);
  const autoSaveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    void probeCompanionHealth(getSavedCompanionToken()).then(setCompanionHealth);
  }, []);

  useEffect(() => {
    if (initialOpenNotebookId) {
      setSelectedNotebookId(initialOpenNotebookId);
      setActiveTab("collection");
    }
  }, [initialOpenNotebookId]);

  useEffect(() => {
    let baseList: UserNotebookRecord[] = [];
    try {
      const raw = localStorage.getItem(USER_NOTEBOOKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as UserNotebookRecord[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          baseList = parsed;
        }
      }
    } catch {
      // ignore storage errors
    }

    if (baseList.length === 0) {
      baseList = [
        {
          id: "default-user-nb",
          title: "Eksperimen Python Pertamaku",
          template: "EDA Pandas",
          createdAt: new Date().toISOString(),
          code: TEMPLATES[1].code,
        },
      ];
    }

    const pending = consumePendingNotebook();
    if (pending) {
      const created: UserNotebookRecord = {
        id: `ioai-nb-${Date.now()}`,
        title: pending.title,
        template: "IOAI Starter",
        createdAt: new Date().toISOString(),
        code: pending.code,
      };
      const merged = [created, ...baseList];
      try {
        localStorage.setItem(USER_NOTEBOOKS_KEY, JSON.stringify(merged));
      } catch {
        // ignore quota
      }
      setUserNotebooks(merged);
      setActiveUserNbId(created.id);
      setActiveTab("mine");
      return;
    }

    setUserNotebooks(baseList);
    setActiveUserNbId(baseList[0].id);
  }, []);

  const persistUserNotebooks = (nextList: UserNotebookRecord[]) => {
    setUserNotebooks(nextList);
    try {
      localStorage.setItem(USER_NOTEBOOKS_KEY, JSON.stringify(nextList));
    } catch {
      // ignore quota
    }
  };

  const allLibraries = useMemo(() => {
    const set = new Set<string>();
    for (const nb of INGESTED_NOTEBOOKS) {
      for (const lib of nb.detectedLibraries) set.add(lib);
    }
    return ["Semua", ...Array.from(set).sort()];
  }, []);

  const filteredNotebooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INGESTED_NOTEBOOKS.filter((nb) => {
      if (categoryFilter !== "Semua" && nb.category !== categoryFilter) return false;
      if (difficultyFilter !== "Semua" && nb.difficulty !== difficultyFilter) return false;
      if (libraryFilter !== "Semua" && !nb.detectedLibraries.includes(libraryFilter)) return false;
      if (!q) return true;
      return (
        nb.title.toLowerCase().includes(q) ||
        nb.repoName.toLowerCase().includes(q) ||
        nb.summary.toLowerCase().includes(q) ||
        nb.detectedLibraries.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, categoryFilter, difficultyFilter, libraryFilter]);

  const openedNotebook = useMemo(
    () => INGESTED_NOTEBOOKS.find((n) => n.id === selectedNotebookId) ?? null,
    [selectedNotebookId]
  );

  const activeUserNotebook = useMemo(
    () => userNotebooks.find((u) => u.id === activeUserNbId) ?? userNotebooks[0] ?? null,
    [userNotebooks, activeUserNbId]
  );

  const syncNotebookToDrive = useCallback(async (nb: UserNotebookRecord) => {
    setSyncStatus("Menyimpan...");
    const liveCells = notebookCellsMap[nb.id];
    const ipynbPayload = {
      nbformat: 4,
      nbformat_minor: 5,
      metadata: { language_info: { name: "python" } },
      cells: (liveCells && liveCells.length > 0
        ? liveCells
        : [{ id: "c1", kind: "code" as const, content: nb.code, stdout: undefined as string | undefined }]
      ).map((cell) => ({
        cell_type: cell.kind === "markdown" ? "markdown" : "code",
        metadata: {},
        source: cell.content.split("\n").map((line, i, arr) =>
          i < arr.length - 1 ? `${line}\n` : line
        ),
        outputs: cell.stdout ? [{ output_type: "stream", name: "stdout", text: [cell.stdout] }] : [],
      })),
    };

    try {
      const res = await fetch(`/api/drive/notebooks/${encodeURIComponent(nb.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: nb.title, ipynb: ipynbPayload }),
      });
      if (!res.ok) {
        setSyncStatus("Tersimpan Lokal (Offline)");
        return;
      }
      const data = await res.json();
      setSyncStatus("Tersimpan di Google Drive");
      if (data.colabUrl) setColabShareUrl(data.colabUrl);
    } catch {
      setSyncStatus("Tersimpan Lokal (Offline)");
    }
  }, [notebookCellsMap]);

  // Debounced 8-second auto-save when notebook cells mutate, plus Ctrl/Cmd+S immediate trigger
  useEffect(() => {
    if (activeTab !== "mine" || !activeUserNotebook) return;
    if (autoSaveTimerRef.current) window.clearTimeout(autoSaveTimerRef.current);
    autoSaveTimerRef.current = window.setTimeout(() => {
      void syncNotebookToDrive(activeUserNotebook);
    }, 8000);
    return () => {
      if (autoSaveTimerRef.current) window.clearTimeout(autoSaveTimerRef.current);
    };
  }, [activeTab, activeUserNotebook, notebookCellsMap, syncNotebookToDrive]);

  useEffect(() => {
    if (activeTab !== "mine" || !activeUserNotebook) return;
    const onSaveKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void syncNotebookToDrive(activeUserNotebook);
      }
    };
    window.addEventListener("keydown", onSaveKey);
    return () => window.removeEventListener("keydown", onSaveKey);
  }, [activeTab, activeUserNotebook, syncNotebookToDrive]);

  const handleCreateTemplateNotebook = (tplId: string) => {
    const tpl = TEMPLATES.find((t) => t.id === tplId) ?? TEMPLATES[0];
    const newNb: UserNotebookRecord = {
      id: `user-nb-${Date.now()}`,
      title: `${tpl.label} (${userNotebooks.length + 1})`,
      template: tpl.label,
      createdAt: new Date().toISOString(),
      code: tpl.code,
    };
    const next = [newNb, ...userNotebooks];
    persistUserNotebooks(next);
    setActiveUserNbId(newNb.id);
    setActiveTab("mine");
  };

  const handleCloneToMyNotebooks = (nb: IngestedNotebook) => {
    const combinedCode = nb.cells
      .filter((c) => c.cellType === "code")
      .slice(0, 6)
      .map((c, i) => `# --- Sel ${i + 1}: ${nb.title} ---\n${c.source}`)
      .join("\n\n");
    const cloned: UserNotebookRecord = {
      id: `clone-${nb.id}-${Date.now()}`,
      title: `Salinan: ${nb.title.slice(0, 48)}`,
      template: nb.repoName,
      createdAt: new Date().toISOString(),
      code: combinedCode || TEMPLATES[0].code,
    };
    const next = [cloned, ...userNotebooks];
    persistUserNotebooks(next);
    setActiveUserNbId(cloned.id);
    setSelectedNotebookId(null);
    setActiveTab("mine");
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 space-y-6">
      <header className="flex flex-col gap-4 border-b border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="epoch-meta-tag text-forest-ink">
            Koleksi .ipynb Hasil Ekstraksi &amp; Dual-Engine Compute
          </p>
          <h1 className="mt-1 text-[34px] font-normal">Notebook Praktik</h1>
          <p className="mt-1 text-[15px] text-ink-secondary">
            Jelajahi {INGESTED_NOTEBOOKS.length} notebook riset &amp; latihan dari GitHub atau tulis eksperimen Python Anda sendiri.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {companionHealth?.reachable && companionHealth.paired ? (
              <span className="inline-flex items-center gap-2 rounded-[8px] border border-forest-ink/40 bg-surface px-2.5 py-1 text-[12px] text-forest-ink">
                <span className="h-2 w-2 rounded-full bg-forest" aria-hidden="true" />
                <span>
                  Mesin Lokal Aktif ({companionHealth.gpuAvailable ? companionHealth.gpuName || "GPU" : "CPU"})
                </span>
              </span>
            ) : (
              <>
                <span className="rounded-[8px] border border-subtle bg-surface px-2.5 py-1 font-mono text-[11px] text-ink-muted">
                  Mode Web: Pyodide / Kernel Lokal
                </span>
                <Link
                  href="/companion"
                  className="rounded-[8px] border border-accent-border bg-surface px-2.5 py-1 text-[11px] font-medium text-accent-ink no-underline hover:bg-elevated"
                >
                  Hubungkan Companion App
                </Link>
              </>
            )}
          </div>
        </div>

        {/* 2 Primary Tabs */}
        <div
          role="tablist"
          aria-label="Bagian Notebook"
          className="flex items-center gap-2 rounded-[14px] border border-subtle bg-surface p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "collection"}
            onClick={() => setActiveTab("collection")}
            className={`relative min-h-[38px] rounded-[10px] px-3.5 py-1.5 text-[12px] transition-colors ${
              activeTab === "collection"
                ? "text-white font-semibold"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            {activeTab === "collection" && (
              <motion.span
                layoutId="notebooks-hub-tab-pill"
                transition={SPRING_CRISP}
                className="pointer-events-none absolute inset-0 rounded-[10px] bg-accent"
              />
            )}
            <span className="relative z-10">
              Koleksi Notebook Praktik ({INGESTED_NOTEBOOKS.length})
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "mine"}
            onClick={() => setActiveTab("mine")}
            className={`relative min-h-[38px] rounded-[10px] px-3.5 py-1.5 text-[12px] transition-colors ${
              activeTab === "mine"
                ? "text-white font-semibold"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            {activeTab === "mine" && (
              <motion.span
                layoutId="notebooks-hub-tab-pill"
                transition={SPRING_CRISP}
                className="pointer-events-none absolute inset-0 rounded-[10px] bg-accent"
              />
            )}
            <span className="relative z-10">
              Notebook Saya ({userNotebooks.length})
            </span>
          </button>
        </div>
      </header>

      {activeTab === "collection" ? (
        openedNotebook ? (
          <NotebookViewer
            notebook={openedNotebook}
            onBack={() => setSelectedNotebookId(null)}
            onCloneToMyNotebooks={handleCloneToMyNotebooks}
          />
        ) : (
          <div className="space-y-6">
            {/* Search & Filters */}
            <div className="epoch-card space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
                <div className="md:col-span-6">
                  <label
                    htmlFor="nb-search-input"
                    className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted"
                  >
                    Cari Judul, Topik, Repositori atau Pustaka
                  </label>
                  <input
                    id="nb-search-input"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Contoh: pandas, house prices, micrograd, classification..."
                    className="mt-1.5 w-full border-b border-subtle bg-transparent pb-2 text-[15px] text-ink placeholder:text-ink-muted focus:border-accent-border focus:outline-none"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Tingkat Kesulitan
                  </label>
                  <select
                    value={difficultyFilter}
                    onChange={(e) => setDifficultyFilter(e.target.value)}
                    className="mt-1.5 w-full rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-[13px] text-ink"
                  >
                    {["Semua", "Pemula", "Menengah", "Lanjutan"].map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-3">
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Library Utama
                  </label>
                  <select
                    value={libraryFilter}
                    onChange={(e) => setLibraryFilter(e.target.value)}
                    className="mt-1.5 w-full rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-[13px] text-ink"
                  >
                    {allLibraries.map((lib) => (
                      <option key={lib} value={lib}>
                        {lib}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {CATEGORIES.map((cat) => {
                  const active = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`rounded-[8px] px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                        active
                          ? "bg-accent text-white"
                          : "border border-subtle bg-canvas text-ink-secondary hover:text-ink"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Grid of Ingested Notebook Cards */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredNotebooks.map((nb) => {
                const done = completedNotebooks.includes(nb.id);
                return (
                  <article
                    key={nb.id}
                    className="flex flex-col justify-between rounded-[16px] border border-subtle bg-surface p-5 space-y-4 transition-colors hover:border-forest-ink/40"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="epoch-meta-tag rounded-[6px] bg-elevated px-2 py-0.5 text-forest-ink">
                          {nb.category}
                        </span>
                        {done ? (
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-forest-ink">
                            <CheckMark className="h-3.5 w-3.5" /> Selesai
                          </span>
                        ) : (
                          <span className="font-mono text-[11px] text-ink-muted">
                            {nb.codeCellCount} sel · {nb.difficulty}
                          </span>
                        )}
                      </div>

                      <h2 className="font-serif text-[20px] font-normal leading-snug text-ink line-clamp-2">
                        {nb.title}
                      </h2>

                      <p className="font-mono text-[11px] text-ink-muted">{nb.repoName}</p>
                      <p className="text-[13px] leading-relaxed text-ink-secondary line-clamp-3">
                        {nb.summary}
                      </p>

                      {nb.detectedLibraries.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {nb.detectedLibraries.slice(0, 5).map((lib) => (
                            <span
                              key={lib}
                              className="rounded-[6px] border border-subtle bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-secondary"
                            >
                              {lib}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 border-t border-subtle pt-3">
                      <button
                        type="button"
                        onClick={() => setSelectedNotebookId(nb.id)}
                        className="epoch-btn-primary flex-1 px-3 py-1.5 text-[12px]"
                      >
                        Buka &amp; Pelajari
                      </button>
                      <a
                        href={nb.colabUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="epoch-btn-secondary px-3 py-1.5 text-[12px] no-underline"
                      >
                        Jalankan di Colab
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCloneToMyNotebooks(nb)}
                        className="rounded-[10px] border border-subtle bg-canvas px-2.5 py-1.5 text-[11px] text-ink-secondary hover:text-ink"
                      >
                        Salin ke Notebook Saya
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )
      ) : (
        /* TAB 2: Notebook Saya + Buat Notebook Baru */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <aside className="space-y-4 lg:col-span-4">
            <div className="epoch-card space-y-3">
              <h2 className="font-serif text-[22px] font-normal text-ink">
                Buat Notebook Baru
              </h2>
              <p className="text-[13px] text-ink-secondary">
                Pilih template bawaan untuk langsung dieksekusi di kernel Python lokal.
              </p>
              <div className="grid grid-cols-2 gap-2">
                {TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleCreateTemplateNotebook(tpl.id)}
                    className="rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-left text-[12px] font-medium text-ink hover:border-accent-border"
                  >
                    + {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="epoch-card space-y-2.5">
              <h3 className="font-serif text-[18px] text-ink">
                Daftar Notebook Tersimpan
              </h3>
              <div className="space-y-1.5 max-h-[360px] overflow-y-auto">
                {userNotebooks.map((item) => {
                  const active = item.id === activeUserNotebook?.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveUserNbId(item.id)}
                      className={`w-full rounded-[10px] border px-3 py-2 text-left transition-colors ${
                        active
                          ? "border-accent-border bg-elevated"
                          : "border-subtle bg-canvas hover:border-ink-muted"
                      }`}
                    >
                      <div className="truncate text-[13px] font-medium text-ink">
                        {item.title}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] text-ink-muted">
                        {item.template}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          <div className="space-y-5 lg:col-span-8">
            {activeUserNotebook && (
              <>
                <div className="epoch-card flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-forest-ink">
                      {syncStatus}
                    </span>
                    <span className="text-[11px] text-ink-muted">
                      (Auto-save Drive 8 detik / Ctrl+S)
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        setSyncStatus("Menyimpan...");
                        const res = await triggerGoogleDriveConnect("/notebooks");
                        if (!res.ok) {
                          setSyncStatus("Tersimpan Lokal (Offline)");
                        }
                      }}
                      className="rounded-[8px] border border-subtle bg-canvas px-2.5 py-1 text-[11px] text-ink-secondary hover:text-ink"
                    >
                      {driveConnected ? "Google Drive Terhubung" : "Hubungkan Google Drive"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void syncNotebookToDrive(activeUserNotebook)}
                      className="epoch-btn-secondary px-3 py-1 text-[11px]"
                    >
                      Simpan Sekarang
                    </button>
                    {colabShareUrl && (
                      <a
                        href={colabShareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-[8px] border border-accent-border bg-canvas px-2.5 py-1 text-[11px] text-accent-ink no-underline"
                      >
                        Buka di Colab
                      </a>
                    )}
                  </div>
                </div>
                <PythonNotebook
                  key={activeUserNotebook.id}
                  moduleSlug={activeUserNotebook.id}
                  initialCode={activeUserNotebook.code}
                  onExecutionUpdate={(info) => {
                    setVariables(info.variables);
                    setStderr(info.stderr);
                  }}
                />
                <TensorShapeViz variables={variables} stderr={stderr} />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
