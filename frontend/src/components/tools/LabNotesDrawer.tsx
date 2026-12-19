"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useEpochStore } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import { EPOCH_MODULE_BY_SLUG } from "@/data/curriculum";
import { CloseMark } from "@/lib/icons";
import { MarkdownMath } from "@/components/reading/MarkdownMath";
import { DRAWER_RIGHT, MODAL_BACKDROP } from "@/lib/motion";

export const LabNotesDrawer: React.FC = () => {
  const { dict } = useTranslation();
  const isOpen = useEpochStore((s) => s.isLabNotesOpen);
  const slug = useEpochStore((s) => s.labNotesModuleSlug);
  const storedNote = useEpochStore((s) => s.labNotes[slug] ?? "");
  const saveLabNote = useEpochStore((s) => s.saveLabNote);
  const closeLabNotes = useEpochStore((s) => s.closeLabNotes);

  const [draft, setDraft] = useState(storedNote);
  const [previewMode, setPreviewMode] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraft(storedNote);
  }, [slug, storedNote]);

  useEffect(() => {
    if (!isOpen) return;
    if (draft === storedNote) return;
    const timer = window.setTimeout(() => {
      saveLabNote(slug, draft);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 1200);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [draft, storedNote, slug, saveLabNote, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLabNotes();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeLabNotes]);

  const moduleMeta = EPOCH_MODULE_BY_SLUG[slug];

  const handleDownload = () => {
    saveLabNote(slug, draft);
    const blob = new Blob([`# ${moduleMeta?.title || slug}\n\n${draft}`], {
      type: "text/markdown",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `epoch-notes-${slug}.md`;
    document.body.appendChild(anchor);
    anchor.click();
    URL.revokeObjectURL(url);
    anchor.remove();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={dict.tools.notesTitle}
          {...MODAL_BACKDROP}
          className="fixed inset-0 z-50 flex justify-end bg-black/50"
          onClick={closeLabNotes}
        >
          <motion.aside
            {...DRAWER_RIGHT}
            className="epoch-card-elevated flex h-full w-full max-w-lg flex-col rounded-none border-l border-subtle bg-surface p-6"
            onClick={(e) => e.stopPropagation()}
          >
        <div className="flex items-start justify-between gap-3 border-b border-subtle pb-3">
          <div>
            <p className="epoch-meta-tag text-ink-muted">
              {moduleMeta ? `EPOCH ${String(moduleMeta.epochNumber).padStart(2, "0")}` : slug}
            </p>
            <h2 className="mt-1 text-[22px] font-normal text-ink">
              {dict.tools.notesTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeLabNotes}
            aria-label="Close lab notes"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[12px] text-ink-muted hover:text-ink"
          >
            <CloseMark className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPreviewMode(false)}
              className={`min-h-[38px] rounded-[8px] px-3 py-1.5 text-[12px] font-medium ${
                !previewMode
                  ? "bg-accent text-white"
                  : "border border-subtle text-ink-secondary hover:text-ink"
              }`}
            >
              {dict.tools.notesEdit}
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode(true)}
              className={`min-h-[38px] rounded-[8px] px-3 py-1.5 text-[12px] font-medium ${
                previewMode
                  ? "bg-accent text-white"
                  : "border border-subtle text-ink-secondary hover:text-ink"
              }`}
            >
              {dict.tools.notesPreview}
            </button>
          </div>

          <div className="flex items-center gap-3">
            {savedNotice && (
              <span className="text-[12px] text-forest-ink">{dict.tools.notesSaved}</span>
            )}
            <button
              type="button"
              onClick={handleDownload}
              className="epoch-btn-secondary py-2 px-3 text-[12px]"
            >
              {dict.tools.notesDownload}
            </button>
          </div>
        </div>

        <div className="mt-4 flex-1 overflow-y-auto">
          {previewMode ? (
            <div className="rounded-[12px] border border-subtle bg-canvas p-4">
              {draft.trim() ? (
                <MarkdownMath content={draft} />
              ) : (
                <p className="text-[14px] text-ink-muted">{dict.tools.notesPlaceholder}</p>
              )}
            </div>
          ) : (
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={dict.tools.notesPlaceholder}
              aria-label={dict.tools.notesTitle}
              className="h-full min-h-[340px] w-full resize-none rounded-[12px] border border-subtle bg-canvas p-4 font-mono text-[14px] leading-[1.6] text-ink placeholder:text-ink-muted focus:border-accent-border focus:outline-none"
            />
          )}
        </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
