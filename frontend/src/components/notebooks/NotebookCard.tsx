"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import type { StudioNotebook } from "@/lib/notebooksStore";
import { SPRING_CRISP } from "@/lib/motion";

const CATEGORY_LABELS: Record<StudioNotebook["category"], string> = {
  eksplorasi: "Eksplorasi",
  ioai: "IOAI",
  eksperimen: "Eksperimen",
  kompetisi: "Kompetisi",
};

const RUNTIME_LABELS: Record<StudioNotebook["defaultRuntime"], string> = {
  browser: "Browser WASM",
  companion: "Companion Lokal",
  colab: "Google Colab",
};

function formatRelativeDate(iso: string): string {
  try {
    const dt = new Date(iso);
    const diffMs = Date.now() - dt.getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return "Baru saja";
    if (mins < 60) return `${mins} mnt lalu`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} jam lalu`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} hari lalu`;
    return dt.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return "Baru";
  }
}

interface NotebookCardProps {
  notebook: StudioNotebook;
  onEdit: (nb: StudioNotebook) => void;
  onDuplicate: (nb: StudioNotebook) => void;
  onExportIpynb: (nb: StudioNotebook) => void;
  onDelete: (nb: StudioNotebook) => void;
}

export const NotebookCard: React.FC<NotebookCardProps> = ({
  notebook,
  onEdit,
  onDuplicate,
  onExportIpynb,
  onDelete,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [menuOpen]);

  const latestVersion =
    notebook.versions.length > 0
      ? Math.max(...notebook.versions.map((v) => v.version))
      : 1;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING_CRISP}
      className="group relative flex flex-col justify-between rounded-[14px] border border-subtle bg-surface p-5 transition-all hover:border-strong hover:bg-surface-elevated"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full border border-subtle bg-canvas px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-ink-secondary">
              {CATEGORY_LABELS[notebook.category]}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${
                notebook.defaultRuntime === "companion"
                  ? "border border-forest-border bg-forest-soft text-forest-ink"
                  : "border border-subtle bg-canvas text-ink-muted"
              }`}
            >
              {RUNTIME_LABELS[notebook.defaultRuntime]}
            </span>
            {notebook.isPublicShare && (
              <span className="rounded-full border border-accent-border bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-medium text-accent-ink">
                Publik
              </span>
            )}
          </div>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setMenuOpen((o) => !o);
              }}
              aria-label={`Opsi notebook ${notebook.title}`}
              aria-expanded={menuOpen}
              className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-transparent text-ink-secondary transition-colors hover:border-subtle hover:bg-canvas hover:text-ink"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <circle cx="3" cy="8" r="1.4" />
                <circle cx="8" cy="8" r="1.4" />
                <circle cx="13" cy="8" r="1.4" />
              </svg>
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-9 z-30 w-48 overflow-hidden rounded-[12px] border border-subtle bg-surface-elevated p-1 shadow-lg"
              >
                <Link
                  href={`/notebooks/${encodeURIComponent(notebook.id)}`}
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center rounded-[8px] px-3 py-2 text-[12px] font-medium text-ink no-underline hover:bg-canvas"
                >
                  Buka di Editor Kaggle
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit(notebook);
                  }}
                  className="flex w-full items-center rounded-[8px] px-3 py-2 text-left text-[12px] text-ink-secondary hover:bg-canvas hover:text-ink"
                >
                  Edit Detail &amp; Metadata
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onDuplicate(notebook);
                  }}
                  className="flex w-full items-center rounded-[8px] px-3 py-2 text-left text-[12px] text-ink-secondary hover:bg-canvas hover:text-ink"
                >
                  Duplikat Notebook
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onExportIpynb(notebook);
                  }}
                  className="flex w-full items-center rounded-[8px] px-3 py-2 text-left text-[12px] text-ink-secondary hover:bg-canvas hover:text-ink"
                >
                  Ekspor .ipynb
                </button>
                <div className="my-1 border-t border-subtle" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete(notebook);
                  }}
                  className="flex w-full items-center rounded-[8px] px-3 py-2 text-left text-[12px] font-medium text-danger hover:bg-canvas"
                >
                  Hapus Notebook
                </button>
              </div>
            )}
          </div>
        </div>

        <Link
          href={`/notebooks/${encodeURIComponent(notebook.id)}`}
          className="mt-3 block text-ink no-underline group-hover:text-accent-ink transition-colors"
        >
          <h3 className="line-clamp-2 text-[17px] font-semibold leading-snug tracking-tight">
            {notebook.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 min-h-[38px] text-[13px] leading-relaxed text-ink-secondary">
          {notebook.description || "Notebook kerja Python, NumPy, dan eksperimen AI siap jalan."}
        </p>

        {notebook.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {notebook.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded-[6px] bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-muted"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 border-t border-subtle pt-3.5 space-y-2">
        {notebook.sourceLabel && (
          <div className="flex items-center justify-between gap-2 text-[11px] text-ink-muted">
            <span className="truncate">
              Sumber:{" "}
              {notebook.sourceUrl ? (
                notebook.sourceUrl.startsWith("http") ? (
                  <a
                    href={notebook.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-accent-ink hover:underline"
                  >
                    {notebook.sourceLabel} &#8599;
                  </a>
                ) : (
                  <Link
                    href={notebook.sourceUrl}
                    className="font-medium text-accent-ink hover:underline"
                  >
                    {notebook.sourceLabel}
                  </Link>
                )
              ) : (
                <span className="font-medium text-ink-secondary">{notebook.sourceLabel}</span>
              )}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-ink-muted">
          <div className="flex items-center gap-2.5">
            <span>{notebook.cells.length} sel</span>
            <span>v{latestVersion}</span>
            {notebook.attachedDatasets.length > 0 && (
              <span className="text-forest-ink">
                {notebook.attachedDatasets.length} dataset
              </span>
            )}
          </div>
          <span>{formatRelativeDate(notebook.updatedAt)}</span>
        </div>

        <Link
          href={`/notebooks/${encodeURIComponent(notebook.id)}`}
          className="mt-1 flex min-h-[38px] w-full items-center justify-center rounded-[10px] border border-subtle bg-canvas text-[12px] font-medium text-ink no-underline transition-colors hover:border-accent-border hover:text-accent-ink"
        >
          Buka Editor Kaggle &rarr;
        </Link>
      </div>
    </motion.article>
  );
};
