"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useEpochStore, type ImportedExamDeck } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import {
  normalizeImportedDeck,
  parseZipExamArchive,
  validateBackupBundle,
  type EpochBackupBundle,
} from "@/lib/backupBundle";
import { CloseMark } from "@/lib/icons";
import { MODAL_BACKDROP, MODAL_SURFACE } from "@/lib/motion";

interface SmartDropzonePanelProps {
  onImportedDeck?: (deck: ImportedExamDeck) => void;
  onClose?: () => void;
}

export const SmartDropzonePanel: React.FC<SmartDropzonePanelProps> = ({
  onImportedDeck,
  onClose,
}) => {
  const { dict } = useTranslation();
  const addImportedDeck = useEpochStore((s) => s.addImportedDeck);
  const mergeBackupState = useEpochStore((s) => s.mergeBackupState);
  const replaceBackupState = useEpochStore((s) => s.replaceBackupState);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [pendingBackup, setPendingBackup] = useState<EpochBackupBundle | null>(null);
  const [pendingDeck, setPendingDeck] = useState<ImportedExamDeck | null>(null);

  const processFile = async (file: File) => {
    setErrorMsg(null);
    setStatusMsg(null);
    setPendingBackup(null);
    setPendingDeck(null);

    try {
      const lower = file.name.toLowerCase();
      if (lower.endsWith(".zip")) {
        const deck = await parseZipExamArchive(file);
        if (!deck) {
          setErrorMsg(dict.tools.dropzoneInvalid);
          return;
        }
        setPendingDeck(deck);
        return;
      }

      const text = await file.text();
      const parsed = JSON.parse(text);

      const backup = validateBackupBundle(parsed);
      if (backup) {
        setPendingBackup(backup);
        return;
      }

      const deck = normalizeImportedDeck(parsed, file.name);
      if (deck) {
        setPendingDeck(deck);
        return;
      }

      setErrorMsg(dict.tools.dropzoneInvalid);
    } catch {
      setErrorMsg(dict.tools.dropzoneInvalid);
    }
  };

  const handleConfirmDeck = () => {
    if (!pendingDeck) return;
    addImportedDeck(pendingDeck);
    onImportedDeck?.(pendingDeck);
    setStatusMsg(`Imported "${pendingDeck.title}" (${pendingDeck.problems.length} problems).`);
    setPendingDeck(null);
  };

  const handleBackupAction = (mode: "merge" | "replace") => {
    if (!pendingBackup) return;
    if (mode === "merge") {
      mergeBackupState(pendingBackup.state);
      setStatusMsg("Backup merged into current local workspace.");
    } else {
      replaceBackupState(pendingBackup.state);
      setStatusMsg("Local workspace replaced from backup bundle.");
    }
    setPendingBackup(null);
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files?.[0];
          if (f) void processFile(f);
        }}
        className={`rounded-[16px] border border-dashed p-6 text-center transition-colors ${
          dragging ? "border-accent bg-canvas" : "border-subtle bg-canvas"
        }`}
      >
        <p className="text-[14px] text-ink-secondary">{dict.tools.dropzoneHint}</p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".zip,.json,.epoch.json,application/json,application/zip"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void processFile(f);
            e.target.value = "";
          }}
          className="hidden"
          aria-label={dict.tools.dropzoneSelect}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="epoch-btn-secondary mt-4"
        >
          {dict.tools.dropzoneSelect}
        </button>
      </div>

      {errorMsg && (
        <p role="alert" className="rounded-[12px] border border-accent-border p-3 text-[13px] text-accent-ink">
          {errorMsg}
        </p>
      )}

      {statusMsg && (
        <div role="status" className="flex items-center justify-between gap-3 rounded-[12px] border border-subtle bg-canvas p-3 text-[13px] text-forest-ink">
          <span>{statusMsg}</span>
          {onClose && (
            <button type="button" onClick={onClose} className="epoch-btn-ghost py-1 px-2 text-[12px]">
              Done
            </button>
          )}
        </div>
      )}

      {pendingBackup && (
        <div className="rounded-[12px] border border-subtle bg-canvas p-4 space-y-3">
          <p className="epoch-meta-tag text-forest-ink">{dict.tools.dropzonePreview}</p>
          <p className="text-[14px] text-ink">
            <span className="font-serif-num">{pendingBackup.state.completedModules.length}</span> completed modules,{" "}
            <span className="font-serif-num">{Object.keys(pendingBackup.state.solvedProblems).length}</span> solved problems,{" "}
            <span className="font-serif-num">{Object.keys(pendingBackup.state.labNotes).length}</span> lab notes,{" "}
            <span className="font-serif-num">{pendingBackup.state.experimentRuns.length}</span> experiment runs.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleBackupAction("merge")}
              className="epoch-btn-primary"
            >
              {dict.tools.dropzoneMerge}
            </button>
            <button
              type="button"
              onClick={() => handleBackupAction("replace")}
              className="epoch-btn-secondary"
            >
              {dict.tools.dropzoneReplace}
            </button>
          </div>
        </div>
      )}

      {pendingDeck && (
        <div className="rounded-[12px] border border-subtle bg-canvas p-4 space-y-3">
          <p className="epoch-meta-tag text-forest-ink">{dict.tools.dropzonePreview}</p>
          <p className="text-[15px] font-medium text-ink">{pendingDeck.title}</p>
          <p className="text-[13px] text-ink-secondary">
            <span className="font-serif-num">{pendingDeck.problems.length}</span> problems ready for Practice or Timed Mock Exam.
          </p>
          <button type="button" onClick={handleConfirmDeck} className="epoch-btn-primary">
            Add Exam Deck
          </button>
        </div>
      )}
    </div>
  );
};

export const SmartDropzoneModal: React.FC = () => {
  const { dict } = useTranslation();
  const isOpen = useEpochStore((s) => s.isDropzoneOpen);
  const setOpen = useEpochStore((s) => s.setDropzoneOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, setOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={dict.tools.dropzoneTitle}
          {...MODAL_BACKDROP}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
          onClick={() => setOpen(false)}
        >
          <motion.div
            {...MODAL_SURFACE}
            className="epoch-card-elevated w-full max-w-xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-subtle pb-3">
              <h2 className="text-[22px] font-normal text-ink">{dict.tools.dropzoneTitle}</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close dropzone modal"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[12px] text-ink-muted hover:text-ink"
              >
                <CloseMark className="h-4 w-4" />
              </button>
            </div>
            <SmartDropzonePanel onClose={() => setOpen(false)} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
