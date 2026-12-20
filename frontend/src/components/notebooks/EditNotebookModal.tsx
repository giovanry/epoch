"use client";

import React, { useEffect, useState } from "react";
import { EPOCH_MODULES } from "@/data/curriculum";
import type {
  NotebookCategorySlug,
  NotebookRuntimeTarget,
  StudioNotebook,
} from "@/lib/notebooksStore";

interface EditNotebookModalProps {
  open: boolean;
  mode: "create" | "edit";
  initialNotebook?: StudioNotebook | null;
  onClose: () => void;
  onSubmit: (values: {
    title: string;
    description: string;
    category: NotebookCategorySlug;
    tags: string[];
    isPublicShare: boolean;
    linkedCurriculumId: string | null;
    linkedRoadmapNodeId: string | null;
    defaultRuntime: NotebookRuntimeTarget;
    sourceLabel: string | null;
    sourceUrl: string | null;
  }) => Promise<void> | void;
}

export const EditNotebookModal: React.FC<EditNotebookModalProps> = ({
  open,
  mode,
  initialNotebook,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<NotebookCategorySlug>("eksplorasi");
  const [tagsText, setTagsText] = useState("");
  const [isPublicShare, setIsPublicShare] = useState(false);
  const [showOptional, setShowOptional] = useState(false);
  const [linkedCurriculumId, setLinkedCurriculumId] = useState("");
  const [linkedRoadmapNodeId, setLinkedRoadmapNodeId] = useState("");
  const [defaultRuntime, setDefaultRuntime] = useState<NotebookRuntimeTarget>("browser");
  const [sourceLabel, setSourceLabel] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (mode === "edit" && initialNotebook) {
      setTitle(initialNotebook.title);
      setDescription(initialNotebook.description || "");
      setCategory(initialNotebook.category);
      setTagsText(initialNotebook.tags.join(", "));
      setIsPublicShare(initialNotebook.isPublicShare);
      setLinkedCurriculumId(initialNotebook.linkedCurriculumId || "");
      setLinkedRoadmapNodeId(initialNotebook.linkedRoadmapNodeId || "");
      setDefaultRuntime(initialNotebook.defaultRuntime);
      setSourceLabel(initialNotebook.sourceLabel || "");
      setSourceUrl(initialNotebook.sourceUrl || "");
      setShowOptional(
        Boolean(
          initialNotebook.linkedCurriculumId ||
            initialNotebook.sourceLabel ||
            initialNotebook.sourceUrl
        )
      );
    } else {
      setTitle("");
      setDescription("");
      setCategory("eksplorasi");
      setTagsText("python, numpy");
      setIsPublicShare(false);
      setLinkedCurriculumId("");
      setLinkedRoadmapNodeId("");
      setDefaultRuntime("browser");
      setSourceLabel("");
      setSourceUrl("");
      setShowOptional(false);
    }
  }, [open, mode, initialNotebook]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    try {
      const tags = tagsText
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        category,
        tags,
        isPublicShare,
        linkedCurriculumId: linkedCurriculumId || null,
        linkedRoadmapNodeId: linkedRoadmapNodeId.trim() || null,
        defaultRuntime,
        sourceLabel: sourceLabel.trim() || null,
        sourceUrl: sourceUrl.trim() || null,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nb-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-[580px] overflow-y-auto rounded-[16px] border border-subtle bg-surface-elevated p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-subtle pb-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              {mode === "create" ? "Notebook Baru" : "Pengaturan Notebook"}
            </p>
            <h2 id="nb-modal-title" className="mt-0.5 text-[22px] font-semibold text-ink">
              {mode === "create" ? "Buat Notebook Kerja" : "Edit Detail & Metadata"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-subtle bg-canvas text-[16px] text-ink-secondary hover:text-ink"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="nb-title-input" className="block text-[12px] font-medium text-ink">
              Judul Notebook <span className="text-accent-ink">*</span>
            </label>
            <input
              id="nb-title-input"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Misal: Eksperimen Klasifikasi Random Forest IOAI"
              className="mt-1.5 w-full rounded-[10px] border border-subtle bg-canvas px-3.5 py-2.5 text-[14px] text-ink outline-none focus:border-accent-border"
            />
          </div>

          <div>
            <label htmlFor="nb-desc-input" className="block text-[12px] font-medium text-ink">
              Deskripsi Singkat
            </label>
            <textarea
              id="nb-desc-input"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ringkasan tujuan eksperimen, metrik target, atau catatan dataset..."
              className="mt-1.5 w-full rounded-[10px] border border-subtle bg-canvas px-3.5 py-2 text-[13px] text-ink outline-none focus:border-accent-border"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="nb-cat-select" className="block text-[12px] font-medium text-ink">
                Kategori
              </label>
              <select
                id="nb-cat-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as NotebookCategorySlug)}
                className="mt-1.5 min-h-[42px] w-full rounded-[10px] border border-subtle bg-canvas px-3 text-[13px] text-ink outline-none focus:border-accent-border"
              >
                <option value="eksplorasi">Eksplorasi &amp; EDA</option>
                <option value="ioai">Pelatnas IOAI</option>
                <option value="eksperimen">Eksperimen Model</option>
                <option value="kompetisi">Arsip Kompetisi</option>
              </select>
            </div>

            <div>
              <label htmlFor="nb-vis-select" className="block text-[12px] font-medium text-ink">
                Visibilitas
              </label>
              <select
                id="nb-vis-select"
                value={isPublicShare ? "public" : "private"}
                onChange={(e) => setIsPublicShare(e.target.value === "public")}
                className="mt-1.5 min-h-[42px] w-full rounded-[10px] border border-subtle bg-canvas px-3 text-[13px] text-ink outline-none focus:border-accent-border"
              >
                <option value="private">Privat (Hanya Saya)</option>
                <option value="public">Publik / Tautan Bagikan</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="nb-tags-input" className="block text-[12px] font-medium text-ink">
              Tag (pisahkan dengan koma)
            </label>
            <input
              id="nb-tags-input"
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="pytorch, cnn, kaggle, baseline"
              className="mt-1.5 w-full rounded-[10px] border border-subtle bg-canvas px-3.5 py-2 font-mono text-[12px] text-ink outline-none focus:border-accent-border"
            />
          </div>

          <div className="rounded-[12px] border border-subtle bg-canvas p-3.5">
            <button
              type="button"
              onClick={() => setShowOptional((v) => !v)}
              className="flex w-full items-center justify-between text-left text-[12px] font-medium text-ink"
            >
              <span>Opsi Lanjutan (Kurikulum, Runtime &amp; Atribusi Sumber)</span>
              <span className="font-mono text-[11px] text-ink-muted">
                {showOptional ? "Sembunyikan" : "Tampilkan"}
              </span>
            </button>

            {showOptional && (
              <div className="mt-4 space-y-3 border-t border-subtle pt-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="nb-runtime-select"
                      className="block text-[11px] font-medium text-ink-secondary"
                    >
                      Target Runtime Default
                    </label>
                    <select
                      id="nb-runtime-select"
                      value={defaultRuntime}
                      onChange={(e) => setDefaultRuntime(e.target.value as NotebookRuntimeTarget)}
                      className="mt-1 min-h-[38px] w-full rounded-[8px] border border-subtle bg-surface px-2.5 text-[12px] text-ink"
                    >
                      <option value="browser">Browser Pyodide (WASM)</option>
                      <option value="companion">Epoch Companion (GPU/Lokal)</option>
                      <option value="colab">Google Colab Sync</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="nb-curr-select"
                      className="block text-[11px] font-medium text-ink-secondary"
                    >
                      Tautan Materi Kurikulum
                    </label>
                    <select
                      id="nb-curr-select"
                      value={linkedCurriculumId}
                      onChange={(e) => setLinkedCurriculumId(e.target.value)}
                      className="mt-1 min-h-[38px] w-full rounded-[8px] border border-subtle bg-surface px-2.5 text-[12px] text-ink"
                    >
                      <option value="">Tidak ditautkan</option>
                      {EPOCH_MODULES.map((m) => (
                        <option key={m.slug} value={m.slug}>
                          {m.titleId}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="nb-roadmap-input"
                    className="block text-[11px] font-medium text-ink-secondary"
                  >
                    ID Node Roadmap (Opsional)
                  </label>
                  <input
                    id="nb-roadmap-input"
                    type="text"
                    value={linkedRoadmapNodeId}
                    onChange={(e) => setLinkedRoadmapNodeId(e.target.value)}
                    placeholder="Contoh: python-core, cv-cnn"
                    className="mt-1 w-full rounded-[8px] border border-subtle bg-surface px-3 py-1.5 font-mono text-[12px] text-ink"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="nb-srclabel-input"
                      className="block text-[11px] font-medium text-ink-secondary"
                    >
                      Label Sumber
                    </label>
                    <input
                      id="nb-srclabel-input"
                      type="text"
                      value={sourceLabel}
                      onChange={(e) => setSourceLabel(e.target.value)}
                      placeholder="Misal: Kaggle / Paper arXiv / TOKI"
                      className="mt-1 w-full rounded-[8px] border border-subtle bg-surface px-3 py-1.5 text-[12px] text-ink"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="nb-srcurl-input"
                      className="block text-[11px] font-medium text-ink-secondary"
                    >
                      URL Sumber (Hyperlink)
                    </label>
                    <input
                      id="nb-srcurl-input"
                      type="text"
                      value={sourceUrl}
                      onChange={(e) => setSourceUrl(e.target.value)}
                      placeholder="https://... atau /ioai"
                      className="mt-1 w-full rounded-[8px] border border-subtle bg-surface px-3 py-1.5 font-mono text-[12px] text-ink"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-subtle pt-4">
            <button
              type="button"
              onClick={onClose}
              className="epoch-btn-secondary min-h-[42px] px-4 text-[13px]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!title.trim() || saving}
              className="epoch-btn-primary min-h-[42px] px-5 text-[13px] disabled:opacity-50"
            >
              {saving
                ? "Menyimpan..."
                : mode === "create"
                ? "Buat & Buka Editor"
                : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
