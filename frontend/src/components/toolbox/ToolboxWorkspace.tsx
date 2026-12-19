"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "@/lib/i18n";
import { GLOSSARY_TERMS } from "@/data/glossary";
import { RunComparator } from "@/components/lab/RunComparator";
import { HyperparamSandbox } from "@/components/lab/HyperparamSandbox";
import { TensorShapeViz } from "@/components/lab/TensorShapeViz";
import { LatexScratchpad } from "@/components/problems/LatexScratchpad";
import { SmartDropzonePanel } from "@/components/tools/SmartDropzone";
import { MarkdownMath } from "@/components/reading/MarkdownMath";
import { SPRING_CRISP, TAB_CONTENT_TRANSITION } from "@/lib/motion";

type ToolboxTab = "experiments" | "shapes" | "latex" | "glossary" | "dropzone";

interface ToolboxWorkspaceProps {
  initialTab?: ToolboxTab;
}

export const ToolboxWorkspace: React.FC<ToolboxWorkspaceProps> = ({
  initialTab = "experiments",
}) => {
  const { locale } = useTranslation();
  const isId = locale === "id";
  const [tab, setTab] = useState<ToolboxTab>(initialTab);
  const [glossaryQuery, setGlossaryQuery] = useState("");

  const filteredTerms = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return GLOSSARY_TERMS.slice(0, 24);
    return GLOSSARY_TERMS.filter(
      (g) =>
        g.term.toLowerCase().includes(q) ||
        g.definition.toLowerCase().includes(q)
    );
  }, [glossaryQuery]);

  const tabs: { id: ToolboxTab; label: string }[] = [
    { id: "experiments", label: isId ? "Logbook Eksperimen" : "Experiment Logbook" },
    { id: "shapes", label: isId ? "Visualisasi Dimensi Tensor" : "Tensor Shape Reference" },
    { id: "latex", label: isId ? "Evaluator Rumus LaTeX" : "LaTeX Math Evaluator" },
    { id: "glossary", label: isId ? "Glosarium AI (62)" : "AI Glossary (62)" },
    { id: "dropzone", label: isId ? "Impor Materi & Backup" : "Smart Dropzone" },
  ];

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 space-y-6">
      <header className="space-y-3 border-b border-subtle pb-5">
        <p className="epoch-meta-tag text-forest-ink">Engineering Utilities</p>
        <h1 className="text-[36px] font-normal">Toolbox</h1>
        <p className="max-w-2xl text-[15px] text-ink-secondary">
          {isId
            ? "Bandingkan log eksperimen model, uji kalkulasi matematis, telusuri glosarium simbol, dan impor paket latihan."
            : "Compare model experiment logs, verify mathematical expressions, browse 62 AI terms, and import decks."}
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`relative min-h-[40px] rounded-[12px] px-4 py-2 text-[13px] transition-colors ${
                  active
                    ? "text-white font-semibold"
                    : "border border-subtle bg-surface text-ink-secondary hover:text-ink"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="toolbox-tab-pill"
                    transition={SPRING_CRISP}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[12px] bg-accent"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <AnimatePresence mode="wait">
        <motion.div key={tab} {...TAB_CONTENT_TRANSITION}>
          {tab === "experiments" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <RunComparator />
              </div>
              <div className="lg:col-span-5">
                <HyperparamSandbox />
              </div>
            </div>
          )}

          {tab === "shapes" && (
            <div className="space-y-6">
              <TensorShapeViz
                variables={[
                  { name: "X_batch", type: "ndarray", shape: [32, 128], dtype: "float32" },
                  { name: "W_proj", type: "ndarray", shape: [128, 64], dtype: "float32" },
                  { name: "Q_heads", type: "ndarray", shape: [4, 16, 64], dtype: "float32" },
                  { name: "logits", type: "ndarray", shape: [32, 10], dtype: "float32" },
                ]}
                stderr=""
              />
            </div>
          )}

          {tab === "latex" && (
            <div className="max-w-3xl epoch-card">
              <LatexScratchpad
                expectedNumericValue={0.5}
                tolerance={0.01}
                onEvaluate={() => {}}
              />
            </div>
          )}

          {tab === "glossary" && (
            <div className="space-y-4">
              <input
                type="search"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder={isId ? "Cari istilah AI atau matematika..." : "Filter AI or math terms..."}
                className="epoch-input-underline max-w-md py-2"
              />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {filteredTerms.map((item) => (
                  <div key={item.id} className="epoch-card space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-serif text-[20px] text-ink">{item.term}</h2>
                      <span className="epoch-meta-tag text-forest-ink">{item.track}</span>
                    </div>
                    <p className="text-[14px] text-ink-secondary">{item.definition}</p>
                    {item.latex && (
                      <div className="overflow-x-auto rounded-[8px] border border-subtle bg-canvas px-3 py-2">
                        <MarkdownMath content={`$$${item.latex}$$`} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "dropzone" && (
            <div className="max-w-2xl epoch-card">
              <SmartDropzonePanel />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
