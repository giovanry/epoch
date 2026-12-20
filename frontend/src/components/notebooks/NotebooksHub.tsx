"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { INGESTED_NOTEBOOKS } from "@/data/ingested";
import type { IngestedNotebook } from "@/types/content";
import { NotebookViewer } from "@/components/notebooks/NotebookViewer";
import { NotebookCard } from "@/components/notebooks/NotebookCard";
import { EditNotebookModal } from "@/components/notebooks/EditNotebookModal";
import {
  cloneReferenceNotebook,
  createStudioNotebook,
  deleteStudioNotebook,
  downloadNotebookIpynb,
  duplicateStudioNotebook,
  fetchStudioNotebooks,
  parseIpynbFile,
  updateStudioNotebook,
  type NotebookCategorySlug,
  type NotebookRuntimeTarget,
  type StudioNotebook,
} from "@/lib/notebooksStore";
import { getSavedCompanionToken, probeCompanionHealth, type CompanionHealth } from "@/lib/companionClient";

interface NotebooksHubProps {
  initialOpenNotebookId?: string | null;
  initialTab?: "collection" | "mine";
}

export const NotebooksHub: React.FC<NotebooksHubProps> = ({
  initialOpenNotebookId,
  initialTab = "mine",
}) => {
  const router = useRouter();
  const importInputRef = useRef<HTMLInputElement>(null);

  const [notebooks, setNotebooks] = useState<StudioNotebook[]>([]);
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [companionHealth, setCompanionHealth] = useState<CompanionHealth | null>(null);

  const [viewMode, setViewMode] = useState<"mine" | "library">(
    initialOpenNotebookId && INGESTED_NOTEBOOKS.some((n) => n.id === initialOpenNotebookId)
      ? "library"
      : initialTab === "collection" && initialOpenNotebookId
      ? "library"
      : "mine"
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | NotebookCategorySlug>("all");
  const [runtimeFilter, setRuntimeFilter] = useState<"all" | NotebookRuntimeTarget>("all");
  const [visibilityFilter, setVisibilityFilter] = useState<"all" | "private" | "public">("all");
  const [sortBy, setSortBy] = useState<"updated" | "title" | "versions">("updated");

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingNotebook, setEditingNotebook] = useState<StudioNotebook | null>(null);

  const [previewRefNotebook, setPreviewRefNotebook] = useState<IngestedNotebook | null>(() => {
    if (!initialOpenNotebookId) return null;
    return INGESTED_NOTEBOOKS.find((n) => n.id === initialOpenNotebookId) ?? null;
  });
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const refreshList = async () => {
    setLoading(true);
    const { authenticated: isAuth, notebooks: loaded } = await fetchStudioNotebooks();
    setAuthenticated(isAuth);
    setNotebooks(loaded);
    setLoading(false);

    if (initialOpenNotebookId && loaded.some((n) => n.id === initialOpenNotebookId)) {
      router.replace(`/notebooks/${encodeURIComponent(initialOpenNotebookId)}`);
    }
  };

  useEffect(() => {
    void refreshList();
    void probeCompanionHealth(getSavedCompanionToken()).then(setCompanionHealth);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredNotebooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = notebooks.filter((nb) => {
      if (categoryFilter !== "all" && nb.category !== categoryFilter) return false;
      if (runtimeFilter !== "all" && nb.defaultRuntime !== runtimeFilter) return false;
      if (visibilityFilter === "private" && nb.isPublicShare) return false;
      if (visibilityFilter === "public" && !nb.isPublicShare) return false;
      if (!q) return true;
      return (
        nb.title.toLowerCase().includes(q) ||
        nb.description.toLowerCase().includes(q) ||
        nb.tags.some((t) => t.toLowerCase().includes(q)) ||
        (nb.sourceLabel || "").toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "versions") {
        const va = a.versions.length;
        const vb = b.versions.length;
        return vb - va;
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [notebooks, searchQuery, categoryFilter, runtimeFilter, visibilityFilter, sortBy]);

  const filteredReferences = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return INGESTED_NOTEBOOKS;
    return INGESTED_NOTEBOOKS.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.summary.toLowerCase().includes(q) ||
        n.repoName.toLowerCase().includes(q) ||
        n.detectedLibraries.some((l) => l.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseIpynbFile(text, file.name);
      const created = await createStudioNotebook({
        title: parsed.title,
        description: `Diimpor dari berkas ${file.name} (${parsed.cells.length} sel).`,
        category: "eksplorasi",
        tags: ["ipynb", "impor"],
        sourceLabel: parsed.sourceLabel || file.name,
        cells: parsed.cells,
      });
      setNotebooks((prev) => [created, ...prev]);
      router.push(`/notebooks/${encodeURIComponent(created.id)}`);
    } catch {
      setStatusNotice("Berkas .ipynb tidak valid atau gagal diurai.");
    } finally {
      e.target.value = "";
    }
  };

  const handleCreateOrEdit = async (values: Parameters<NonNullable<React.ComponentProps<typeof EditNotebookModal>["onSubmit"]>>[0]) => {
    if (modalMode === "create") {
      const created = await createStudioNotebook(values);
      setNotebooks((prev) => [created, ...prev]);
      router.push(`/notebooks/${encodeURIComponent(created.id)}`);
    } else if (editingNotebook) {
      const updated = await updateStudioNotebook(editingNotebook.id, values);
      if (updated) {
        setNotebooks((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
        setStatusNotice(`Metadata "${updated.title}" diperbarui.`);
      }
    }
  };

  const handleDuplicate = async (nb: StudioNotebook) => {
    const copy = await duplicateStudioNotebook(nb);
    setNotebooks((prev) => [copy, ...prev]);
    setStatusNotice(`Duplikat "${copy.title}" dibuat.`);
  };

  const handleDelete = async (nb: StudioNotebook) => {
    if (!window.confirm(`Hapus notebook "${nb.title}" dari daftar kerja Anda?`)) return;
    await deleteStudioNotebook(nb.id, false);
    setNotebooks((prev) => prev.filter((n) => n.id !== nb.id));
    setStatusNotice(`"${nb.title}" telah dihapus.`);
  };

  const handleCloneReference = async (refNb: IngestedNotebook) => {
    const created = await cloneReferenceNotebook(refNb);
    setNotebooks((prev) => [created, ...prev]);
    router.push(`/notebooks/${encodeURIComponent(created.id)}`);
  };

  if (previewRefNotebook) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-subtle pb-4">
          <button
            type="button"
            onClick={() => setPreviewRefNotebook(null)}
            className="epoch-btn-secondary min-h-[40px] px-4 text-[13px]"
          >
            &larr; Kembali ke My Notebooks
          </button>
          <button
            type="button"
            onClick={() => void handleCloneReference(previewRefNotebook)}
            className="epoch-btn-primary min-h-[40px] px-5 text-[13px]"
          >
            Kloning &amp; Buka di Editor Kaggle
          </button>
        </div>
        <NotebookViewer
          notebook={previewRefNotebook}
          onBack={() => setPreviewRefNotebook(null)}
          onCloneToMyNotebooks={(refNb) => void handleCloneReference(refNb)}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 space-y-6">
      {/* Phase 1 Header */}
      <header className="flex flex-col gap-4 border-b border-subtle pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="epoch-meta-tag text-forest-ink">Fase 1 Notebook Studio</p>
          <h1 className="mt-1 text-[34px] font-normal tracking-tight text-ink">My Notebooks</h1>
          <p className="mt-1 max-w-[68ch] text-[15px] text-ink-secondary">
            Kelola seluruh notebook kerja pribadi, lacak versi tersimpan, pasang dataset lokal/Kaggle, lalu buka editor tata letak Kaggle penuh saat mengoding.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[11px] text-ink-muted">
            <span className="rounded-full border border-subtle bg-surface px-2.5 py-1">
              {authenticated ? "Neon Postgres Tersinkron" : "Mode Lokal Browser"}
            </span>
            <Link
              href="/companion"
              className="rounded-full border border-subtle bg-surface px-2.5 py-1 text-ink-secondary no-underline hover:text-ink"
            >
              {companionHealth?.paired
                ? `Companion Aktif${companionHealth.gpuAvailable ? ` (${companionHealth.gpuName})` : ""}`
                : "Pyodide WASM Siap (Hubungkan Companion untuk GPU)"}
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={importInputRef}
            type="file"
            accept=".ipynb,application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="epoch-btn-secondary min-h-[42px] px-4 text-[13px]"
          >
            Impor .ipynb
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingNotebook(null);
              setModalMode("create");
              setModalOpen(true);
            }}
            className="epoch-btn-primary min-h-[42px] px-5 text-[13px]"
          >
            + Buat Notebook Baru
          </button>
        </div>
      </header>

      {statusNotice && (
        <div className="flex items-center justify-between gap-3 rounded-[12px] border border-subtle bg-surface px-4 py-2.5 text-[13px] text-ink">
          <span>{statusNotice}</span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="font-mono text-[11px] text-ink-muted hover:text-ink"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Mode Switch & Filter Bar */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-[12px] border border-subtle bg-surface p-1">
            <button
              type="button"
              onClick={() => setViewMode("mine")}
              className={`min-h-[36px] rounded-[8px] px-4 text-[13px] font-medium transition-colors ${
                viewMode === "mine"
                  ? "bg-canvas text-ink shadow-xs"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              My Notebooks ({notebooks.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode("library")}
              className={`min-h-[36px] rounded-[8px] px-4 text-[13px] font-medium transition-colors ${
                viewMode === "library"
                  ? "bg-canvas text-ink shadow-xs"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              Referensi Kurikulum ({INGESTED_NOTEBOOKS.length})
            </button>
          </div>

          <div className="w-full sm:w-[320px]">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                viewMode === "mine"
                  ? "Cari judul, tag, atau sumber notebook..."
                  : "Cari referensi modul, PyTorch, pandas..."
              }
              className="w-full border-b border-strong bg-transparent px-1 py-2 text-[14px] text-ink outline-none placeholder:text-ink-muted focus:border-accent"
            />
          </div>
        </div>

        {viewMode === "mine" && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-subtle pb-4">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["all", "Semua Kategori"],
                  ["eksplorasi", "Eksplorasi"],
                  ["ioai", "IOAI"],
                  ["eksperimen", "Eksperimen"],
                  ["kompetisi", "Kompetisi"],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setCategoryFilter(val)}
                  className={`min-h-[34px] rounded-full border px-3 text-[12px] transition-colors ${
                    categoryFilter === val
                      ? "border-accent-border bg-accent-soft font-medium text-accent-ink"
                      : "border-subtle bg-surface text-ink-secondary hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter runtime"
                value={runtimeFilter}
                onChange={(e) => setRuntimeFilter(e.target.value as "all" | NotebookRuntimeTarget)}
                className="min-h-[34px] rounded-[8px] border border-subtle bg-surface px-2.5 text-[12px] text-ink"
              >
                <option value="all">Semua Runtime</option>
                <option value="browser">Browser WASM</option>
                <option value="companion">Companion Lokal</option>
                <option value="colab">Google Colab</option>
              </select>

              <select
                aria-label="Filter visibilitas"
                value={visibilityFilter}
                onChange={(e) => setVisibilityFilter(e.target.value as "all" | "private" | "public")}
                className="min-h-[34px] rounded-[8px] border border-subtle bg-surface px-2.5 text-[12px] text-ink"
              >
                <option value="all">Semua Visibilitas</option>
                <option value="private">Privat</option>
                <option value="public">Publik</option>
              </select>

              <select
                aria-label="Urutkan notebook"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "updated" | "title" | "versions")}
                className="min-h-[34px] rounded-[8px] border border-subtle bg-surface px-2.5 text-[12px] text-ink"
              >
                <option value="updated">Terakhir Diperbarui</option>
                <option value="title">Judul A - Z</option>
                <option value="versions">Jumlah Versi</option>
              </select>
            </div>
          </div>
        )}
      </section>

      {/* Content Grid */}
      {viewMode === "mine" ? (
        loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-56 animate-pulse rounded-[14px] border border-subtle bg-surface" />
            ))}
          </div>
        ) : filteredNotebooks.length === 0 ? (
          <div className="rounded-[16px] border border-dashed border-strong bg-surface p-10 text-center">
            <h2 className="text-[20px] font-medium text-ink">Belum ada notebook pada filter ini</h2>
            <p className="mx-auto mt-2 max-w-[46ch] text-[14px] text-ink-secondary">
              Buat notebook baru dari nol, impor berkas <code className="font-mono">.ipynb</code> dari komputer Anda, atau kloning salah satu referensi kurikulum.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setEditingNotebook(null);
                  setModalMode("create");
                  setModalOpen(true);
                }}
                className="epoch-btn-primary min-h-[40px] px-5 text-[13px]"
              >
                + Buat Notebook Baru
              </button>
              <button
                type="button"
                onClick={() => setViewMode("library")}
                className="epoch-btn-secondary min-h-[40px] px-4 text-[13px]"
              >
                Lihat Referensi Kurikulum
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredNotebooks.map((nb) => (
              <NotebookCard
                key={nb.id}
                notebook={nb}
                onEdit={(target) => {
                  setEditingNotebook(target);
                  setModalMode("edit");
                  setModalOpen(true);
                }}
                onDuplicate={(target) => void handleDuplicate(target)}
                onExportIpynb={(target) => downloadNotebookIpynb(target)}
                onDelete={(target) => void handleDelete(target)}
              />
            ))}
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredReferences.map((refNb) => (
            <article
              key={refNb.id}
              className="flex flex-col justify-between rounded-[14px] border border-subtle bg-surface p-5 transition-colors hover:border-strong"
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-ink-muted">
                  <span>{refNb.category}</span>
                  <span>{refNb.difficulty}</span>
                </div>
                <h3 className="mt-2 line-clamp-2 text-[17px] font-semibold text-ink">
                  {refNb.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-[13px] text-ink-secondary">{refNb.summary}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {refNb.detectedLibraries.slice(0, 4).map((lib) => (
                    <span
                      key={lib}
                      className="rounded-[6px] bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-muted"
                    >
                      {lib}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-subtle pt-3">
                <button
                  type="button"
                  onClick={() => void handleCloneReference(refNb)}
                  className="epoch-btn-primary min-h-[36px] flex-1 px-3 text-[12px]"
                >
                  Kloning &amp; Buka Editor
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewRefNotebook(refNb)}
                  className="epoch-btn-secondary min-h-[36px] px-3 text-[12px]"
                >
                  Pratinjau
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <EditNotebookModal
        open={modalOpen}
        mode={modalMode}
        initialNotebook={editingNotebook}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreateOrEdit}
      />
    </div>
  );
};
