"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useEpochStore, type ImportedExamProblem } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import { PROBLEM_BANK, PROBLEM_BY_ID, type EpochProblem } from "@/data/problemBank";
import { MarkdownMath } from "@/components/reading/MarkdownMath";
import { SvgDiagramBlock } from "@/components/reading/SvgDiagramBlock";
import { LatexScratchpad } from "@/components/problems/LatexScratchpad";
import { SmartDropzonePanel } from "@/components/tools/SmartDropzone";

type AnyProblem = EpochProblem | ImportedExamProblem;

export const TimedExamShell: React.FC = () => {
  const { dict } = useTranslation();
  const activeSession = useEpochStore((s) => s.activeExamSession);
  const importedDecks = useEpochStore((s) => s.importedDecks);
  const startExamSession = useEpochStore((s) => s.startExamSession);
  const updateExamAnswer = useEpochStore((s) => s.updateExamAnswer);
  const setExamCurrentIndex = useEpochStore((s) => s.setExamCurrentIndex);
  const finishExamSession = useEpochStore((s) => s.finishExamSession);
  const clearExamSession = useEpochStore((s) => s.clearExamSession);
  const addMissedToReviewQueue = useEpochStore((s) => s.addMissedToReviewQueue);

  const [selectedDeckId, setSelectedDeckId] = useState("built-in-all");
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [strictMode, setStrictMode] = useState(true);
  const [queueFeedback, setQueueFeedback] = useState(false);

  const allAvailableProblems = useMemo(() => {
    const map: Record<string, AnyProblem> = { ...PROBLEM_BY_ID };
    for (const deck of importedDecks) {
      for (const p of deck.problems) {
        map[p.id] = p;
      }
    }
    return map;
  }, [importedDecks]);

  const deckOptions = useMemo(
    () => [
      { id: "built-in-all", title: dict.exam.builtInAll, problemIds: PROBLEM_BANK.map((p) => p.id) },
      {
        id: "built-in-python",
        title: dict.exam.builtInPython,
        problemIds: PROBLEM_BANK.filter((p) => p.track === "explore-python").map((p) => p.id),
      },
      {
        id: "built-in-optimize",
        title: dict.exam.builtInOptimize,
        problemIds: PROBLEM_BANK.filter((p) => p.track === "optimize-code").map((p) => p.id),
      },
      {
        id: "built-in-harness",
        title: dict.exam.builtInHarness,
        problemIds: PROBLEM_BANK.filter((p) => p.track === "harness-ai").map((p) => p.id),
      },
      ...importedDecks.map((d) => ({
        id: d.id,
        title: `${d.title} (${d.problems.length})`,
        problemIds: d.problems.map((p) => p.id),
      })),
    ],
    [dict, importedDecks]
  );

  // Guard tab close during strict exam
  useEffect(() => {
    if (!activeSession || activeSession.submitted || !activeSession.strictMode) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [activeSession]);

  // Auto-submit on timer expiration
  useEffect(() => {
    if (!activeSession || activeSession.submitted) return;
    const msLeft = new Date(activeSession.endsAt).getTime() - Date.now();
    if (msLeft <= 0) {
      finishExamSession();
      return;
    }
    const timer = window.setTimeout(() => {
      finishExamSession();
    }, msLeft);
    return () => window.clearTimeout(timer);
  }, [activeSession, finishExamSession]);

  const handleStart = () => {
    const deck = deckOptions.find((d) => d.id === selectedDeckId) ?? deckOptions[0];
    const now = new Date();
    const endsAt = new Date(now.getTime() + Math.max(5, durationMinutes) * 60_000);
    setQueueFeedback(false);
    startExamSession({
      deckId: deck.id,
      deckTitle: deck.title,
      strictMode,
      durationMinutes,
      startedAt: now.toISOString(),
      endsAt: endsAt.toISOString(),
      currentIndex: 0,
      problemIds: deck.problemIds,
      answers: {},
      submitted: false,
    });
  };

  const evaluateProblem = useCallback(
    (prob: AnyProblem): boolean => {
      const ans = activeSession?.answers[prob.id];
      if (!ans) return false;
      if (prob.kind === "mcq") {
        return ans.selectedOptionId === prob.correctOptionId;
      }
      if (prob.kind === "math-derivation") {
        const num = Number((ans.numericValue || "").trim());
        if (!Number.isFinite(num) || typeof prob.expectedNumericValue !== "number") return false;
        return Math.abs(num - prob.expectedNumericValue) <= (prob.tolerance ?? 1e-4);
      }
      // Coding problems in offline exam check non-empty implementation beyond stub
      const code = (ans.code || "").trim();
      return code.length > 0 && code !== (prob.starterCode || "").trim() && !code.endsWith("pass");
    },
    [activeSession]
  );

  // Setup screen
  if (!activeSession) {
    return (
      <div className="mx-auto max-w-[920px] space-y-8">
        <header className="border-b border-subtle pb-6">
          <p className="epoch-meta-tag text-forest-ink">OSN AI · IOAI Simulation</p>
          <h1 className="mt-2 text-[40px] font-normal text-ink">{dict.exam.heading}</h1>
          <p className="mt-2 text-[16px] text-ink-secondary">{dict.exam.lead}</p>
        </header>

        <section className="epoch-card space-y-6">
          <div>
            <label htmlFor="exam-deck" className="epoch-meta-tag block text-ink-muted">
              {dict.exam.selectDeck}
            </label>
            <select
              id="exam-deck"
              value={selectedDeckId}
              onChange={(e) => setSelectedDeckId(e.target.value)}
              className="mt-2 w-full rounded-[12px] border border-subtle bg-canvas px-4 py-3 text-[14px] text-ink"
            >
              {deckOptions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="exam-duration" className="epoch-meta-tag block text-ink-muted">
                {dict.exam.durationMinutes}
              </label>
              <input
                id="exam-duration"
                type="number"
                min={5}
                max={240}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value) || 60)}
                className="epoch-input-underline font-serif-num text-[20px]"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="flex cursor-pointer items-start gap-3 text-[14px] text-ink-secondary">
                <input
                  type="checkbox"
                  checked={strictMode}
                  onChange={(e) => setStrictMode(e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-[#C0512F]"
                />
                <span>{dict.exam.strictModeLabel}</span>
              </label>
            </div>
          </div>

          <button type="button" onClick={handleStart} className="epoch-btn-primary">
            {dict.exam.startExam}
          </button>
        </section>

        <section className="epoch-card space-y-4">
          <h2 className="text-[22px] font-normal text-ink">{dict.exam.importDeckPrompt}</h2>
          <SmartDropzonePanel
            onImportedDeck={(deck) => {
              setSelectedDeckId(deck.id);
            }}
          />
        </section>
      </div>
    );
  }

  const sessionProblems = activeSession.problemIds
    .map((id) => allAvailableProblems[id])
    .filter((p): p is AnyProblem => Boolean(p));

  // Post-exam report
  if (activeSession.submitted) {
    const scored = sessionProblems.map((prob) => ({
      prob,
      correct: evaluateProblem(prob),
    }));
    const correctCount = scored.filter((s) => s.correct).length;
    const scorePct =
      scored.length > 0 ? Math.round((correctCount / scored.length) * 100) : 0;
    const missed = scored.filter((s) => !s.correct);

    const byTrack: Record<string, { total: number; correct: number }> = {};
    for (const item of scored) {
      const tr = item.prob.track || "imported";
      if (!byTrack[tr]) byTrack[tr] = { total: 0, correct: 0 };
      byTrack[tr].total += 1;
      if (item.correct) byTrack[tr].correct += 1;
    }

    return (
      <div className="mx-auto max-w-[960px] space-y-8">
        <header className="epoch-card flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="epoch-meta-tag text-forest-ink">{activeSession.deckTitle}</p>
            <h1 className="mt-1 text-[36px] font-normal text-ink">
              {dict.exam.reportHeading}
            </h1>
            <p className="mt-2 text-[14px] text-ink-secondary">
              {correctCount} / {scored.length} correct
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="epoch-meta-tag text-ink-muted">{dict.exam.finalScore}</p>
            <p className="font-serif-num text-[56px] leading-none text-accent-ink">
              {scorePct}%
            </p>
          </div>
        </header>

        <section className="epoch-card space-y-4">
          <h2 className="text-[22px] font-normal text-ink">{dict.exam.trackBreakdown}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {Object.entries(byTrack).map(([tr, stat]) => (
              <div key={tr} className="rounded-[12px] border border-subtle bg-canvas p-4">
                <p className="epoch-meta-tag text-forest-ink">{tr}</p>
                <p className="mt-2 font-serif-num text-[26px] text-ink">
                  {stat.correct} / {stat.total}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {missed.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  addMissedToReviewQueue(
                    missed.map((m) => ({
                      problemId: m.prob.id,
                      moduleSlug: m.prob.moduleSlug || "exam",
                      errorSummary: `Missed during ${activeSession.deckTitle}`,
                    }))
                  );
                  setQueueFeedback(true);
                }}
                className="epoch-btn-primary"
              >
                {dict.exam.addMissedToQueue} ({missed.length})
              </button>
            )}
            <button type="button" onClick={clearExamSession} className="epoch-btn-secondary">
              {dict.exam.retakeExam}
            </button>
          </div>

          {queueFeedback && (
            <p role="status" className="text-[13px] text-forest-ink">
              {dict.exam.addedToQueue}
            </p>
          )}
        </section>

        <section className="space-y-4">
          {scored.map(({ prob, correct }, idx) => (
            <div key={prob.id} className="epoch-card space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-serif text-[20px] text-ink">
                  {idx + 1}. {prob.title}
                </p>
                <span
                  className={`epoch-meta-tag rounded-[8px] px-2.5 py-1 ${
                    correct ? "bg-forest text-[#FAF7F2]" : "bg-accent text-white"
                  }`}
                >
                  {correct ? dict.problems.passedLabel : dict.problems.failedLabel}
                </span>
              </div>
              <MarkdownMath content={prob.promptMarkdown} className="text-[14px]" />
              {prob.explanationMarkdown && (
                <div className="border-t border-subtle pt-3">
                  <p className="epoch-meta-tag text-ink-muted">{dict.problems.explanation}</p>
                  <MarkdownMath content={prob.explanationMarkdown} className="mt-1 text-[14px]" />
                </div>
              )}
            </div>
          ))}
        </section>
      </div>
    );
  }

  const currentProb =
    sessionProblems[activeSession.currentIndex] ?? sessionProblems[0];
  const currentAnswer = currentProb
    ? activeSession.answers[currentProb.id] ?? {}
    : {};

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left 8 columns: Active Exam Question */}
      <div className="space-y-6 lg:col-span-8">
        {currentProb && (
          <section className="epoch-card space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-subtle pb-3">
              <span className="font-mono text-[12px] text-ink-muted">
                Question {activeSession.currentIndex + 1} of {sessionProblems.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  updateExamAnswer(currentProb.id, {
                    flagged: !currentAnswer.flagged,
                  })
                }
                className="epoch-btn-secondary py-1.5 px-3 text-[12px] min-h-[38px]"
              >
                {currentAnswer.flagged ? dict.exam.unflagQuestion : dict.exam.flagQuestion}
              </button>
            </div>

            <h2 className="text-[26px] font-normal text-ink">{currentProb.title}</h2>
            <MarkdownMath content={currentProb.promptMarkdown} />
            {currentProb.diagram && (
              <SvgDiagramBlock
                caption={currentProb.diagram.caption}
                svgMarkup={currentProb.diagram.svgMarkup}
              />
            )}

            {currentProb.kind === "mcq" && currentProb.options && (
              <div className="space-y-2.5">
                {currentProb.options.map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex min-h-[48px] cursor-pointer items-start gap-3 rounded-[12px] border p-4 ${
                      currentAnswer.selectedOptionId === opt.id
                        ? "border-accent-border bg-elevated"
                        : "border-subtle bg-canvas"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`exam-${currentProb.id}`}
                      checked={currentAnswer.selectedOptionId === opt.id}
                      onChange={() =>
                        updateExamAnswer(currentProb.id, { selectedOptionId: opt.id })
                      }
                      className="mt-1 h-4 w-4 accent-[#C0512F]"
                    />
                    <div className="flex-1 text-[14px]">
                      <MarkdownMath content={opt.labelMarkdown} />
                    </div>
                  </label>
                ))}
              </div>
            )}

            {currentProb.kind === "math-derivation" && (
              <LatexScratchpad
                key={currentProb.id}
                examMode
                initialLatex={currentAnswer.latexWork || ""}
                initialNumeric={currentAnswer.numericValue || ""}
                onChangeWork={(latexWork, numericValue) =>
                  updateExamAnswer(currentProb.id, { latexWork, numericValue })
                }
              />
            )}

            {currentProb.kind === "coding" && (
              <textarea
                value={currentAnswer.code ?? currentProb.starterCode ?? ""}
                onChange={(e) =>
                  updateExamAnswer(currentProb.id, { code: e.target.value })
                }
                rows={10}
                spellCheck={false}
                aria-label="Exam Python solution"
                className="w-full rounded-[12px] border border-subtle bg-canvas p-4 font-mono text-[14px] leading-[1.5] text-ink focus:border-accent-border focus:outline-none"
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-subtle pt-4">
              <button
                type="button"
                disabled={activeSession.currentIndex === 0}
                onClick={() => setExamCurrentIndex(activeSession.currentIndex - 1)}
                className="epoch-btn-secondary disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={activeSession.currentIndex >= sessionProblems.length - 1}
                onClick={() => setExamCurrentIndex(activeSession.currentIndex + 1)}
                className="epoch-btn-secondary disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </section>
        )}
      </div>

      {/* Right 4 columns: Question Navigator Strip */}
      <aside className="lg:col-span-4">
        <div className="epoch-card space-y-5 lg:sticky lg:top-24">
          <div className="flex items-center justify-between border-b border-subtle pb-3">
            <h3 className="text-[16px] font-semibold text-ink">
              {dict.exam.navigatorTitle}
            </h3>
            <span className="font-mono text-[12px] text-ink-muted">
              {activeSession.strictMode ? "Strict Lock" : "Open"}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2 sm:grid-cols-6">
            {sessionProblems.map((p, idx) => {
              const ans = activeSession.answers[p.id];
              const answered = Boolean(
                ans?.selectedOptionId ||
                  ans?.numericValue?.trim() ||
                  (ans?.code && ans.code.trim() !== (p.starterCode || "").trim())
              );
              const isCurrent = idx === activeSession.currentIndex;

              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setExamCurrentIndex(idx)}
                  className={`min-h-[44px] rounded-[8px] border font-serif-num text-[15px] transition-colors ${
                    isCurrent
                      ? "border-accent-border bg-accent text-white"
                      : ans?.flagged
                      ? "border-accent-border bg-canvas text-accent-ink"
                      : answered
                      ? "border-subtle bg-forest text-[#FAF7F2]"
                      : "border-subtle bg-canvas text-ink-secondary"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={finishExamSession}
            className="epoch-btn-primary w-full"
          >
            {dict.exam.submitExam}
          </button>
        </div>
      </aside>
    </div>
  );
};
