"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEpochStore } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import { EPOCH_MODULES } from "@/data/curriculum";
import { PROBLEM_BANK, PROBLEM_BY_ID } from "@/data/problemBank";
import { executePythonCell } from "@/lib/kernelClient";
import { EASE_OUT_EXPO, PANEL_REVEAL, SPRING_CRISP } from "@/lib/motion";

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export const TodaysEpochCard: React.FC = () => {
  const { dict, locale } = useTranslation();
  const completedModules = useEpochStore((s) => s.completedModules);
  const solvedProblems = useEpochStore((s) => s.solvedProblems);
  const reviewQueue = useEpochStore((s) => s.reviewQueue);
  const kernelUrl = useEpochStore((s) => s.kernelUrl);

  const [skippedSlugs, setSkippedSlugs] = useState<string[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [drillOutput, setDrillOutput] = useState<string | null>(null);
  const [drillRunning, setDrillRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const activeModule = useMemo(() => {
    const candidate =
      EPOCH_MODULES.find(
        (m) => !completedModules.includes(m.slug) && !skippedSlugs.includes(m.slug)
      ) ??
      EPOCH_MODULES.find((m) => !completedModules.includes(m.slug)) ??
      EPOCH_MODULES[0];
    return candidate;
  }, [completedModules, skippedSlugs]);

  const reviewProblems = useMemo(() => {
    const now = Date.now();
    const due = reviewQueue
      .filter((item) => new Date(item.nextReviewAt).getTime() <= now)
      .map((item) => PROBLEM_BY_ID[item.problemId])
      .filter(Boolean);

    if (due.length >= 2) return due.slice(0, 2);

    const moduleUnsolved = PROBLEM_BANK.filter(
      (p) =>
        p.moduleSlug === activeModule.slug &&
        !solvedProblems[p.id] &&
        !due.some((d) => d.id === p.id)
    );
    const trackUnsolved = PROBLEM_BANK.filter(
      (p) =>
        p.track === activeModule.track &&
        !solvedProblems[p.id] &&
        !due.some((d) => d.id === p.id) &&
        !moduleUnsolved.some((m) => m.id === p.id)
    );

    return [...due, ...moduleUnsolved, ...trackUnsolved].slice(0, 2);
  }, [reviewQueue, activeModule, solvedProblems]);

  const handleRunMiniDrill = async () => {
    setDrillRunning(true);
    const res = await executePythonCell(kernelUrl, {
      session_id: "todays-epoch-drill",
      code: activeModule.miniDrill.starterCode,
      timeout_sec: 10,
    });
    if (res.status === "ok") {
      setDrillOutput(res.stdout || activeModule.miniDrill.expectedNote);
    } else {
      setDrillOutput(`${res.stderr}\nExpected: ${activeModule.miniDrill.expectedNote}`);
    }
    setDrillRunning(false);
  };

  const allCompleted = completedModules.length >= EPOCH_MODULES.length;

  return (
    <motion.section
      aria-label={dict.roadmap.todaysEpoch}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
      className="rounded-[16px] border border-subtle bg-surface p-5 sm:p-7"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="epoch-meta-tag rounded-[8px] bg-forest px-2.5 py-1 text-[#FAF7F2]">
              {dict.roadmap.todaysEpoch}
            </span>
            <span className="epoch-meta-tag text-ink-muted">{dict.roadmap.dailyFocus}</span>
          </div>
          <h2 className="text-[28px] font-normal text-ink">
            {locale === "id" ? activeModule.titleId : activeModule.title}
          </h2>
          <p className="max-w-2xl text-[15px] text-ink-secondary">
            {allCompleted
              ? dict.roadmap.allModulesCleared
              : locale === "id"
              ? activeModule.summaryId
              : activeModule.summary}
          </p>
        </div>

        {/* 25-minute Pomodoro readout and actions */}
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <div
            aria-label="Session countdown"
            className="rounded-[12px] border border-subtle bg-canvas px-4 py-2 font-serif-num text-[32px] leading-none text-ink"
          >
            {formatClock(secondsLeft)}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            transition={SPRING_CRISP}
            onClick={() => {
              if (secondsLeft === 0) setSecondsLeft(25 * 60);
              setTimerRunning((r) => !r);
            }}
            className="epoch-btn-primary"
          >
            {timerRunning ? dict.roadmap.pauseSession : dict.roadmap.startSession}
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            transition={SPRING_CRISP}
            onClick={() => {
              setTimerRunning(false);
              setSecondsLeft(25 * 60);
              setDrillOutput(null);
              setSkippedSlugs((prev) => [...prev, activeModule.slug]);
            }}
            className="epoch-btn-ghost"
          >
            {dict.roadmap.skip}
          </motion.button>
        </div>
      </div>

      {/* Three structured daily elements */}
      <div className="mt-6 grid grid-cols-1 gap-4 border-t border-subtle pt-5 md:grid-cols-3">
        {/* 1. Reading Segment */}
        <div className="rounded-[12px] border border-subtle bg-canvas p-4">
          <p className="epoch-meta-tag text-ink-muted">1 · {dict.roadmap.readingSegment}</p>
          <p className="mt-2 font-serif text-[18px] text-ink">
            EPOCH {String(activeModule.epochNumber).padStart(2, "0")}
          </p>
          <p className="mt-1 text-[13px] text-ink-secondary">
            {activeModule.readingMinutes} min read
          </p>
          <Link
            href={`/epoch/${activeModule.slug}`}
            className="epoch-link mt-3 inline-block text-[13px]"
          >
            {dict.roadmap.openModule}
          </Link>
        </div>

        {/* 2. Review Problems */}
        <div className="rounded-[12px] border border-subtle bg-canvas p-4">
          <p className="epoch-meta-tag text-ink-muted">2 · {dict.roadmap.reviewProblems}</p>
          <ul className="mt-2 space-y-2">
            {reviewProblems.map((prob) => (
              <li key={prob.id} className="text-[13px]">
                <Link
                  href={`/problems?id=${encodeURIComponent(prob.id)}`}
                  className="epoch-link"
                >
                  {prob.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* 3. Mini Code Cell */}
        <div className="rounded-[12px] border border-subtle bg-canvas p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="epoch-meta-tag text-ink-muted">3 · {dict.roadmap.miniCodeCell}</p>
            <button
              type="button"
              onClick={handleRunMiniDrill}
              disabled={drillRunning}
              className="text-[12px] font-medium text-accent-ink hover:underline"
            >
              {drillRunning ? dict.lab.running : dict.roadmap.runDrill}
            </button>
          </div>
          <pre className="mt-2 max-h-24 overflow-x-auto font-mono text-[12px] leading-[1.45] text-ink-secondary">
            {activeModule.miniDrill.starterCode}
          </pre>
          <AnimatePresence>
            {drillOutput && (
              <motion.pre
                {...PANEL_REVEAL}
                className="mt-2 overflow-x-auto border-t border-subtle pt-2 font-mono text-[11px] text-forest-ink"
              >
                {drillOutput}
              </motion.pre>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.section>
  );
};
