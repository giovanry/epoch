"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useEpochStore } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import { GLOSSARY_TERMS } from "@/data/glossary";
import { CloseMark, SearchMark } from "@/lib/icons";
import { MarkdownMath } from "@/components/reading/MarkdownMath";
import { DRAWER_RIGHT, MODAL_BACKDROP } from "@/lib/motion";

export const GlossaryDrawer: React.FC = () => {
  const { dict } = useTranslation();
  const isOpen = useEpochStore((s) => s.isGlossaryOpen);
  const activeId = useEpochStore((s) => s.activeGlossaryTermId);
  const closeGlossary = useEpochStore((s) => s.closeGlossary);

  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    if (activeId) {
      const matched = GLOSSARY_TERMS.find((t) => t.id === activeId);
      if (matched) setQuery(matched.term);
    } else {
      setQuery("");
    }
  }, [isOpen, activeId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeGlossary();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeGlossary]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOSSARY_TERMS;
    return GLOSSARY_TERMS.filter(
      (item) =>
        item.term.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q) ||
        item.aliases?.some((a) => a.toLowerCase().includes(q))
    );
  }, [query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={dict.tools.glossaryTitle}
          {...MODAL_BACKDROP}
          className="fixed inset-0 z-50 flex justify-end bg-black/50"
          onClick={closeGlossary}
        >
          <motion.aside
            {...DRAWER_RIGHT}
            className="epoch-card-elevated flex h-full w-full max-w-md flex-col rounded-none border-l border-subtle bg-surface p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-subtle pb-3">
              <div>
                <p className="epoch-meta-tag text-forest-ink">{GLOSSARY_TERMS.length} Terms</p>
                <h2 className="mt-1 text-[24px] font-normal text-ink">
                  {dict.tools.glossaryTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeGlossary}
                aria-label="Close glossary drawer"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[12px] text-ink-muted hover:text-ink"
              >
                <CloseMark className="h-4 w-4" />
              </button>
            </div>

            <div className="relative mt-4">
              <SearchMark className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={dict.tools.glossarySearch}
                className="epoch-input-underline pl-6"
              />
            </div>

            <div className="mt-5 flex-1 space-y-4 overflow-y-auto pr-1">
              {filtered.length === 0 ? (
                <p className="text-[14px] text-ink-muted">{dict.tools.glossaryEmpty}</p>
              ) : (
                filtered.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-[12px] border border-subtle bg-canvas p-4 transition-colors hover:border-accent-border"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif text-[18px] text-ink">{item.term}</h3>
                      <span className="epoch-meta-tag rounded-[8px] border border-subtle px-2 py-0.5 text-forest-ink">
                        {item.track}
                      </span>
                    </div>
                    <p className="mt-2 text-[14px] leading-relaxed text-ink-secondary">
                      {item.definition}
                    </p>
                    {item.latex && (
                      <div className="mt-3 overflow-x-auto rounded-[8px] border border-subtle bg-surface px-3 py-2 text-[13px]">
                        <MarkdownMath content={`$$${item.latex}$$`} />
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
