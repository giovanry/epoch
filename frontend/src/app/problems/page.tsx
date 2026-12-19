"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEpochStore, type TrackId } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import { PROBLEM_BANK, type DifficultyLevel, type ProblemKind } from "@/data/problemBank";
import { ProblemRunner } from "@/components/problems/ProblemRunner";
import { ReviewQueuePanel } from "@/components/problems/ReviewQueuePanel";
import { SPRING_CRISP, TAB_CONTENT_TRANSITION } from "@/lib/motion";

function ProblemsPageInner() {
  const searchParams = useSearchParams();
  const { dict } = useTranslation();
  const solvedProblems = useEpochStore((s) => s.solvedProblems);
  const importedDecks = useEpochStore((s) => s.importedDecks);
  const reviewQueue = useEpochStore((s) => s.reviewQueue);

  const requestedId = searchParams.get("id");
  const requestedTrack = searchParams.get("track");
  const requestedView = searchParams.get("view");

  const [viewMode, setViewMode] = useState<"bank" | "queue">(
    requestedView === "queue" ? "queue" : "bank"
  );
  const [trackFilter, setTrackFilter] = useState<TrackId | "all">(
    requestedTrack === "explore-python" ||
      requestedTrack === "optimize-code" ||
      requestedTrack === "harness-ai"
      ? requestedTrack
      : "all"
  );
  const [kindFilter, setKindFilter] = useState<ProblemKind | "all">("all");
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | "all">("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(
    requestedId || PROBLEM_BANK[0].id
  );

  useEffect(() => {
    if (requestedId) {
      setSelectedId(requestedId);
      setViewMode("bank");
    }
  }, [requestedId]);

  useEffect(() => {
    if (requestedView === "queue") setViewMode("queue");
  }, [requestedView]);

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

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12 space-y-8">
      <header className="flex flex-col gap-4 border-b border-subtle pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-2">
          <p className="epoch-meta-tag text-forest-ink">24 Seeded Problems + Imported Decks</p>
          <h1 className="text-[40px] font-normal">{dict.problems.heading}</h1>
          <p className="text-[16px] text-ink-secondary">{dict.problems.lead}</p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setViewMode("bank")}
            className={`relative min-h-[44px] rounded-[12px] px-4 py-2 text-[14px] transition-colors ${
              viewMode === "bank"
                ? "text-white font-semibold"
                : "border border-subtle bg-surface text-ink-secondary"
            }`}
          >
            {viewMode === "bank" && (
              <motion.span
                layoutId="problems-view-pill"
                transition={SPRING_CRISP}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[12px] bg-accent"
              />
            )}
            <span className="relative z-10">{dict.nav.problems}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("queue")}
            className={`relative min-h-[44px] rounded-[12px] px-4 py-2 text-[14px] transition-colors ${
              viewMode === "queue"
                ? "text-white font-semibold"
                : "border border-subtle bg-surface text-ink-secondary"
            }`}
          >
            {viewMode === "queue" && (
              <motion.span
                layoutId="problems-view-pill"
                transition={SPRING_CRISP}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[12px] bg-accent"
              />
            )}
            <span className="relative z-10">
              {dict.tools.sidebarQueue} ({reviewQueue.length})
            </span>
          </button>
        </div>
      </header>

      <AnimatePresence mode="wait">
        <motion.div key={viewMode} {...TAB_CONTENT_TRANSITION}>

      {viewMode === "queue" ? (
        <ReviewQueuePanel
          onSelectProblem={(pid) => {
            setSelectedId(pid);
            setViewMode("bank");
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 4 columns: Problem list & filters */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="epoch-card space-y-3">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={dict.problems.searchPlaceholder}
                className="epoch-input-underline py-2"
              />

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">
                <select
                  aria-label="Filter by track"
                  value={trackFilter}
                  onChange={(e) => setTrackFilter(e.target.value as TrackId | "all")}
                  className="rounded-[8px] border border-subtle bg-canvas px-3 py-2 text-[13px] text-ink"
                >
                  <option value="all">{dict.problems.allTracks}</option>
                  <option value="explore-python">Track 01 · Explore Python</option>
                  <option value="optimize-code">Track 02 · Optimize Code</option>
                  <option value="harness-ai">Track 03 · Harness AI</option>
                </select>

                <select
                  aria-label="Filter by kind"
                  value={kindFilter}
                  onChange={(e) => setKindFilter(e.target.value as ProblemKind | "all")}
                  className="rounded-[8px] border border-subtle bg-canvas px-3 py-2 text-[13px] text-ink"
                >
                  <option value="all">{dict.problems.allKinds}</option>
                  <option value="mcq">MCQ</option>
                  <option value="math-derivation">Math / LaTeX</option>
                  <option value="coding">Python Coding</option>
                </select>

                <select
                  aria-label="Filter by difficulty"
                  value={difficultyFilter}
                  onChange={(e) =>
                    setDifficultyFilter(e.target.value as DifficultyLevel | "all")
                  }
                  className="rounded-[8px] border border-subtle bg-canvas px-3 py-2 text-[13px] text-ink"
                >
                  <option value="all">{dict.problems.allDifficulties}</option>
                  <option value="foundational">Foundational</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="olympiad">Olympiad</option>
                </select>
              </div>
            </div>

            <div className="max-h-[580px] space-y-2 overflow-y-auto pr-1">
              {filtered.length === 0 ? (
                <p className="epoch-card text-[14px] text-ink-muted">
                  {dict.problems.emptyFilter}
                </p>
              ) : (
                filtered.map((p) => {
                  const isSolved = Boolean(solvedProblems[p.id]);
                  const isSelected = p.id === activeProblem.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedId(p.id)}
                      className={`w-full rounded-[12px] border p-3.5 text-left transition-colors ${
                        isSelected
                          ? "border-accent-border bg-surface"
                          : "border-subtle bg-canvas hover:bg-surface"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] uppercase text-ink-muted">
                          {p.kind}
                        </span>
                        {isSolved && (
                          <span className="font-mono text-[11px] text-forest-ink">
                            Solved
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-serif text-[16px] text-ink">{p.title}</p>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Right 8 columns: Active Problem Runner */}
          <div className="lg:col-span-8">
            <div className="epoch-card">
              <ProblemRunner problem={activeProblem} />
            </div>
          </div>
        </div>
      )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function ProblemsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1200px] px-4 py-12 text-[14px] text-ink-muted">
          Loading Problem Bank...
        </div>
      }
    >
      <ProblemsPageInner />
    </Suspense>
  );
}
