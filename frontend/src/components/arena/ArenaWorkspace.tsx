"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useEpochStore, type TrackId } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import { PROBLEM_BANK, type DifficultyLevel, type ProblemKind } from "@/data/problemBank";
import { ProblemRunner } from "@/components/problems/ProblemRunner";
import { ReviewQueuePanel } from "@/components/problems/ReviewQueuePanel";
import { TimedExamShell } from "@/components/problems/TimedExamShell";
import { Numpy100Pack } from "@/components/arena/Numpy100Pack";
import Link from "next/link";
import { SPRING_CRISP, TAB_CONTENT_TRANSITION } from "@/lib/motion";

type ArenaTab = "bank" | "numpy100" | "queue" | "exam";

interface ArenaWorkspaceProps {
  initialTab?: ArenaTab;
  initialProblemId?: string | null;
}

export const ArenaWorkspace: React.FC<ArenaWorkspaceProps> = ({
  initialTab = "bank",
  initialProblemId,
}) => {
  const { dict, locale } = useTranslation();
  const isId = locale === "id";

  const solvedProblems = useEpochStore((s) => s.solvedProblems);
  const importedDecks = useEpochStore((s) => s.importedDecks);
  const reviewQueue = useEpochStore((s) => s.reviewQueue);

  const [tab, setTab] = useState<ArenaTab>(initialTab);
  const [trackFilter, setTrackFilter] = useState<TrackId | "all">("all");
  const [kindFilter, setKindFilter] = useState<ProblemKind | "all">("all");
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | "all">("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(initialProblemId || PROBLEM_BANK[0].id);

  const allProblems = useMemo(() => {
    const imported = importedDecks.flatMap((d) => d.problems);
    return [...PROBLEM_BANK, ...imported];
  }, [importedDecks]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allProblems.filter((p) => {
      if (trackFilter !== "all" && p.track !== trackFilter) return false;
      if (kindFilter !== "all" && p.kind !== kindFilter) return false;
      if (difficultyFilter !== "all" && p.difficulty !== difficultyFilter) return false;
      if (q && !p.title.toLowerCase().includes(q) && !p.promptMarkdown.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allProblems, trackFilter, kindFilter, difficultyFilter, search]);

  const activeProblem =
    allProblems.find((p) => p.id === selectedId) ?? filtered[0] ?? PROBLEM_BANK[0];

  const tabs: { id: ArenaTab; label: string }[] = [
    { id: "bank", label: `${dict.nav.problems} (${allProblems.length})` },
    { id: "numpy100", label: "100 Latihan NumPy" },
    { id: "queue", label: `${dict.tools.sidebarQueue} (${reviewQueue.length})` },
    { id: "exam", label: dict.nav.exam },
  ];

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 space-y-6">
      <header className="flex flex-col gap-4 border-b border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-1.5">
          <p className="epoch-meta-tag text-forest-ink">24 Seeded Problems + Imported Decks</p>
          <h1 className="text-[36px] font-normal">{dict.nav.arena}</h1>
          <p className="text-[15px] text-ink-secondary">
            {isId
              ? "Latihan MCQ, derivasi matematis LaTeX, uji unit Python, antrean tinjauan berkala, dan ujian simulasi."
              : dict.problems.lead}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`relative min-h-[42px] rounded-[12px] px-4 py-2 text-[13px] transition-colors ${
                  active
                    ? "text-white font-semibold"
                    : "border border-subtle bg-surface text-ink-secondary hover:text-ink"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="arena-tab-pill"
                    transition={SPRING_CRISP}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[12px] bg-accent"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            );
          })}
          <Link
            href="/arena/ioai"
            className="inline-flex min-h-[42px] items-center rounded-[12px] border border-accent-border bg-surface px-4 py-2 text-[13px] font-medium text-accent-ink no-underline hover:bg-elevated"
          >
            Arsip EKKA &amp; IOAI
          </Link>
        </div>
      </header>

      <AnimatePresence mode="wait">
        <motion.div key={tab} {...TAB_CONTENT_TRANSITION}>
          {tab === "numpy100" ? (
            <Numpy100Pack />
          ) : tab === "queue" ? (
            <ReviewQueuePanel
              onSelectProblem={(pid) => {
                setSelectedId(pid);
                setTab("bank");
              }}
            />
          ) : tab === "exam" ? (
            <TimedExamShell />
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <aside className="lg:col-span-4 space-y-4">
                <div className="epoch-card space-y-4 p-4">
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={dict.problems.searchPlaceholder}
                    aria-label={dict.problems.searchPlaceholder}
                    className="epoch-input-underline py-2"
                  />

                  <select
                    value={trackFilter}
                    onChange={(e) => setTrackFilter(e.target.value as TrackId | "all")}
                    aria-label={dict.problems.allTracks}
                    className="w-full rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-[13px] text-ink"
                  >
                    <option value="all">{dict.problems.allTracks}</option>
                    <option value="explore-python">{dict.tracks["explore-python"].title}</option>
                    <option value="optimize-code">{dict.tracks["optimize-code"].title}</option>
                    <option value="harness-ai">{dict.tracks["harness-ai"].title}</option>
                  </select>

                  <select
                    value={kindFilter}
                    onChange={(e) => setKindFilter(e.target.value as ProblemKind | "all")}
                    aria-label={dict.problems.allKinds}
                    className="w-full rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-[13px] text-ink"
                  >
                    <option value="all">{dict.problems.allKinds}</option>
                    <option value="mcq">MCQ</option>
                    <option value="math-derivation">Math / LaTeX</option>
                    <option value="coding">Python Coding</option>
                  </select>

                  <select
                    value={difficultyFilter}
                    onChange={(e) => setDifficultyFilter(e.target.value as DifficultyLevel | "all")}
                    aria-label={dict.problems.allDifficulties}
                    className="w-full rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-[13px] text-ink"
                  >
                    <option value="all">{dict.problems.allDifficulties}</option>
                    <option value="foundational">Foundational</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="olympiad">Olympiad</option>
                  </select>
                </div>

                <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
                  {filtered.map((p) => {
                    const active = p.id === activeProblem.id;
                    const solved = Boolean(solvedProblems[p.id]);
                    return (
                      <motion.button
                        key={p.id}
                        type="button"
                        whileHover={{ x: 2 }}
                        transition={SPRING_CRISP}
                        onClick={() => setSelectedId(p.id)}
                        className={`w-full rounded-[12px] border p-3.5 text-left transition-colors ${
                          active
                            ? "border-accent-border bg-surface"
                            : "border-subtle bg-canvas hover:bg-surface"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="epoch-meta-tag text-ink-muted">{p.kind}</span>
                          {solved && (
                            <span className="font-mono text-[11px] text-forest-ink">Solved</span>
                          )}
                        </div>
                        <p className="mt-1 text-[14px] font-medium text-ink">{p.title}</p>
                      </motion.button>
                    );
                  })}
                </div>
              </aside>

              <section className="lg:col-span-8">
                <div className="epoch-card">
                  <ProblemRunner problem={activeProblem} />
                </div>
              </section>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
