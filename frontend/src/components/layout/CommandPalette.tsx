"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEpochStore } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import { EPOCH_MODULES } from "@/data/curriculum";
import { PROBLEM_BANK } from "@/data/problemBank";
import { GLOSSARY_TERMS } from "@/data/glossary";
import { CloseMark, SearchMark } from "@/lib/icons";
import { MODAL_BACKDROP, MODAL_SURFACE } from "@/lib/motion";

interface PaletteItem {
  id: string;
  category: string;
  label: string;
  sublabel: string;
  onSelect: () => void;
}

export const CommandPalette: React.FC = () => {
  const router = useRouter();
  const { dict, locale } = useTranslation();
  const isOpen = useEpochStore((s) => s.isCommandPaletteOpen);
  const setOpen = useEpochStore((s) => s.setCommandPaletteOpen);
  const toggleTheme = useEpochStore((s) => s.toggleTheme);
  const toggleLocale = useEpochStore((s) => s.toggleLocale);
  const openGlossary = useEpochStore((s) => s.openGlossary);
  const setDropzoneOpen = useEpochStore((s) => s.setDropzoneOpen);

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [isOpen]);

  const items = useMemo<PaletteItem[]>(() => {
    const actions: PaletteItem[] = [
      {
        id: "act-studio",
        category: "Action",
        label: "Open Epoch Studio Hub",
        sublabel: "Go to Today's Epoch and the branching curriculum roadmap",
        onSelect: () => {
          setOpen(false);
          router.push("/studio");
        },
      },
      {
        id: "act-theme",
        category: "Action",
        label: "Toggle Theme (Dark / Light)",
        sublabel: "Switch Warm Editorial appearance immediately",
        onSelect: () => {
          toggleTheme();
          setOpen(false);
        },
      },
      {
        id: "act-lang",
        category: "Action",
        label: "Switch Language (English / Bahasa Indonesia)",
        sublabel: "Translate interface chrome without reload",
        onSelect: () => {
          toggleLocale();
          setOpen(false);
        },
      },
      {
        id: "act-queue",
        category: "Action",
        label: "Open Review Queue",
        sublabel: "Inspect due spaced repetition problems",
        onSelect: () => {
          setOpen(false);
          router.push("/problems?view=queue");
        },
      },
      {
        id: "act-useful-links",
        category: "Action",
        label: "Open Useful Links Directory",
        sublabel: "Browse curated GitHub, Notion, Pirknn, and playlist resources",
        onSelect: () => {
          setOpen(false);
          router.push("/useful-links");
        },
      },
      {
        id: "act-companion",
        category: "Action",
        label: "Setup Epoch Companion App (Local Engine)",
        sublabel: "Connect 127.0.0.1:8765 GPU/CPU compute runtime",
        onSelect: () => {
          setOpen(false);
          router.push("/companion");
        },
      },
      {
        id: "act-profile",
        category: "Action",
        label: "Open Learner Profile & Google Drive Sync",
        sublabel: "Manage Google SSO, Drive workspace, paired devices & public portfolio",
        onSelect: () => {
          setOpen(false);
          router.push("/profile");
        },
      },
      {
        id: "act-dropzone",
        category: "Action",
        label: "Open Smart Dropzone",
        sublabel: "Import .zip deck, .json problems, or .epoch.json backup",
        onSelect: () => {
          setOpen(false);
          setDropzoneOpen(true);
        },
      },
    ];

    const moduleItems: PaletteItem[] = EPOCH_MODULES.map((m) => ({
      id: `mod-${m.slug}`,
      category: `EPOCH ${String(m.epochNumber).padStart(2, "0")}`,
      label: locale === "id" ? m.titleId : m.title,
      sublabel: locale === "id" ? m.summaryId : m.summary,
      onSelect: () => {
        setOpen(false);
        router.push(`/epoch/${m.slug}`);
      },
    }));

    const problemItems: PaletteItem[] = PROBLEM_BANK.map((p) => ({
      id: `prob-${p.id}`,
      category: `Problem · ${p.kind.toUpperCase()}`,
      label: p.title,
      sublabel: `${p.track} · ${p.difficulty}`,
      onSelect: () => {
        setOpen(false);
        router.push(`/problems?id=${encodeURIComponent(p.id)}`);
      },
    }));

    const glossaryItems: PaletteItem[] = GLOSSARY_TERMS.map((g) => ({
      id: `gloss-${g.id}`,
      category: "Glossary",
      label: g.term,
      sublabel: g.definition,
      onSelect: () => {
        setOpen(false);
        openGlossary(g.id);
      },
    }));

    const all = [...actions, ...moduleItems, ...problemItems, ...glossaryItems];
    const q = query.trim().toLowerCase();
    if (!q) return all.slice(0, 14);

    return all
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.sublabel.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      )
      .slice(0, 16);
  }, [query, locale, router, setOpen, toggleTheme, toggleLocale, openGlossary, setDropzoneOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (items.length ? (i + 1) % items.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
      } else if (e.key === "Enter" && items[activeIndex]) {
        e.preventDefault();
        items[activeIndex].onSelect();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, items, activeIndex, setOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={dict.tools.palettePlaceholder}
          {...MODAL_BACKDROP}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[10vh]"
          onClick={() => setOpen(false)}
        >
          <motion.div
            {...MODAL_SURFACE}
            className="epoch-card-elevated w-full max-w-2xl overflow-hidden bg-surface"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-subtle px-5 py-3">
              <SearchMark className="h-4 w-4 shrink-0 text-ink-muted" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={dict.tools.palettePlaceholder}
                aria-label={dict.tools.palettePlaceholder}
                className="w-full bg-transparent py-2 text-[15px] text-ink placeholder:text-ink-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close search palette"
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[8px] text-ink-muted hover:text-ink"
              >
                <CloseMark className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[420px] overflow-y-auto p-2">
              {items.length === 0 ? (
                <p className="p-6 text-center text-[14px] text-ink-muted">
                  {dict.tools.paletteEmpty}
                </p>
              ) : (
                <ul className="space-y-1">
                  {items.map((item, idx) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={item.onSelect}
                        onMouseEnter={() => setActiveIndex(idx)}
                        className={`flex w-full items-start justify-between gap-4 rounded-[12px] px-4 py-3 text-left transition-colors ${
                          idx === activeIndex ? "bg-elevated" : "hover:bg-elevated"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-medium text-ink">{item.label}</p>
                          <p className="truncate text-[12px] text-ink-muted">{item.sublabel}</p>
                        </div>
                        <span className="shrink-0 epoch-meta-tag text-forest-ink">
                          {item.category}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
