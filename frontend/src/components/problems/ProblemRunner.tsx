"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { EpochProblem } from "@/data/problemBank";
import { useEpochStore, type ImportedExamProblem } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import { gradePythonCode, type GradeCodeResponse } from "@/lib/kernelClient";
import { MarkdownMath } from "@/components/reading/MarkdownMath";
import { SvgDiagramBlock } from "@/components/reading/SvgDiagramBlock";
import { LatexScratchpad } from "@/components/problems/LatexScratchpad";
import { HintLadder } from "@/components/problems/HintLadder";
import { AlertMark, CheckMark } from "@/lib/icons";
import { PANEL_REVEAL, SPRING_CRISP } from "@/lib/motion";

interface ProblemRunnerProps {
  problem: EpochProblem | ImportedExamProblem;
}

export const ProblemRunner: React.FC<ProblemRunnerProps> = ({ problem }) => {
  const { dict } = useTranslation();
  const kernelUrl = useEpochStore((s) => s.kernelUrl);
  const solvedInfo = useEpochStore((s) => s.solvedProblems[problem.id]);
  const recordProblemAttempt = useEpochStore((s) => s.recordProblemAttempt);

  const [selectedOption, setSelectedOption] = useState<string>("");
  const [mcqStatus, setMcqStatus] = useState<{ passed: boolean; message: string } | null>(null);
  const [code, setCode] = useState(problem.starterCode || "");
  const [grading, setGrading] = useState(false);
  const [gradeResult, setGradeResult] = useState<GradeCodeResponse | null>(null);
  const [tier3Viewed, setTier3Viewed] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  useEffect(() => {
    setSelectedOption("");
    setMcqStatus(null);
    setCode(problem.starterCode || "");
    setGradeResult(null);
    setTier3Viewed(false);
    setShowExplanation(false);
  }, [problem.id, problem.starterCode]);

  const moduleSlug = problem.moduleSlug || "general";

  const handleSubmitMcq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOption) return;
    const passed = selectedOption === problem.correctOptionId;
    setMcqStatus({
      passed,
      message: passed ? dict.problems.passedLabel : dict.problems.failedLabel,
    });
    setShowExplanation(true);
    recordProblemAttempt({
      problemId: problem.id,
      moduleSlug,
      passed,
      assisted: tier3Viewed,
      errorSummary: passed ? undefined : `Selected incorrect MCQ option '${selectedOption}'`,
    });
  };

  const handleGradeCode = async () => {
    setGrading(true);
    const cases = (problem.testCases || []).map((tc) => ({
      id: tc.id,
      input_code: tc.assertionCode,
    }));
    const res = await gradePythonCode(kernelUrl, {
      problem_id: problem.id,
      user_code: code,
      test_cases: cases,
    });
    setGradeResult(res);
    setGrading(false);
    if (res.passed) {
      setShowExplanation(true);
    }
    const firstFailure = res.results.find((r) => !r.passed)?.message;
    recordProblemAttempt({
      problemId: problem.id,
      moduleSlug,
      passed: res.passed,
      assisted: tier3Viewed,
      errorSummary: res.passed ? undefined : firstFailure || "Failed unit assertions",
    });
  };

  return (
    <article className="space-y-6">
      {/* Header */}
      <header className="border-b border-subtle pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="epoch-meta-tag rounded-[8px] bg-forest px-2.5 py-1 text-[#FAF7F2]">
              {problem.track || "harness-ai"}
            </span>
            <span className="epoch-meta-tag rounded-[8px] border border-subtle px-2.5 py-1 text-ink-secondary">
              {problem.kind}
            </span>
            {problem.difficulty && (
              <span className="epoch-meta-tag text-ink-muted">{problem.difficulty}</span>
            )}
          </div>

          {solvedInfo && (
            <span className="epoch-meta-tag text-forest-ink">
              {solvedInfo.assisted ? dict.problems.assistedBadge : dict.problems.unaidedBadge}
            </span>
          )}
        </div>

        <h2 className="mt-3 text-[28px] font-normal text-ink">{problem.title}</h2>
      </header>

      <MarkdownMath content={problem.promptMarkdown} />

      {problem.diagram && (
        <SvgDiagramBlock
          caption={problem.diagram.caption}
          svgMarkup={problem.diagram.svgMarkup}
        />
      )}

      {/* MCQ Engine */}
      {problem.kind === "mcq" && problem.options && (
        <form onSubmit={handleSubmitMcq} className="space-y-4">
          <p className="text-[14px] text-ink-secondary">{dict.problems.mcqPrompt}</p>
          <div className="space-y-2.5">
            {problem.options.map((opt) => {
              const chosen = selectedOption === opt.id;
              return (
                <label
                  key={opt.id}
                  className={`flex min-h-[48px] cursor-pointer items-start gap-3 rounded-[12px] border p-4 transition-colors ${
                    chosen
                      ? "border-accent-border bg-surface"
                      : "border-subtle bg-canvas hover:bg-surface"
                  }`}
                >
                  <input
                    type="radio"
                    name={`mcq-${problem.id}`}
                    value={opt.id}
                    checked={chosen}
                    onChange={() => setSelectedOption(opt.id)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#C0512F]"
                  />
                  <div className="flex-1 text-[14px]">
                    <MarkdownMath content={opt.labelMarkdown} />
                  </div>
                </label>
              );
            })}
          </div>

          <button
            type="submit"
            disabled={!selectedOption}
            className="epoch-btn-primary disabled:opacity-40"
          >
            {dict.problems.submitAnswer}
          </button>

          <AnimatePresence>
            {mcqStatus && (
              <motion.div
                {...PANEL_REVEAL}
                role="status"
                className={`flex items-center gap-2 overflow-hidden rounded-[12px] border p-3 text-[14px] ${
                  mcqStatus.passed
                    ? "border-subtle bg-surface text-forest-ink"
                    : "border-accent-border bg-surface text-accent-ink"
                }`}
              >
                {mcqStatus.passed ? (
                  <CheckMark className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertMark className="h-4 w-4 shrink-0" />
                )}
                <span>{mcqStatus.message}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      )}

      {/* Math Derivation Engine */}
      {problem.kind === "math-derivation" && (
        <LatexScratchpad
          expectedNumericValue={problem.expectedNumericValue}
          tolerance={problem.tolerance ?? 1e-4}
          onEvaluate={(passed, val) => {
            if (passed) setShowExplanation(true);
            recordProblemAttempt({
              problemId: problem.id,
              moduleSlug,
              passed,
              assisted: tier3Viewed,
              errorSummary: passed
                ? undefined
                : `Submitted ${val} vs expected ${problem.expectedNumericValue}`,
            });
          }}
        />
      )}

      {/* Coding Problem Engine */}
      {problem.kind === "coding" && (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-[16px] border border-subtle bg-surface">
            <div className="flex items-center justify-between border-b border-subtle bg-elevated px-4 py-2.5">
              <span className="font-mono text-[12px] text-ink-muted">solution.py</span>
              <button
                type="button"
                onClick={handleGradeCode}
                disabled={grading}
                className="epoch-btn-primary py-2 px-4 text-[13px] min-h-[38px]"
              >
                {grading ? dict.problems.grading : dict.problems.gradeCode}
              </button>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Tab") {
                  e.preventDefault();
                  const el = e.currentTarget;
                  const s = el.selectionStart;
                  const end = el.selectionEnd;
                  setCode(`${code.slice(0, s)}    ${code.slice(end)}`);
                  window.requestAnimationFrame(() => {
                    el.selectionStart = s + 4;
                    el.selectionEnd = s + 4;
                  });
                }
              }}
              spellCheck={false}
              rows={Math.max(8, code.split("\n").length + 2)}
              aria-label="Python solution editor"
              className="w-full resize-y bg-surface p-4 font-mono text-[14px] leading-[1.5] text-ink focus:outline-none"
            />
          </div>

          <AnimatePresence>
            {gradeResult && (
              <motion.div
                {...PANEL_REVEAL}
                className="overflow-hidden rounded-[12px] border border-subtle bg-surface p-4 space-y-2.5"
              >
              <div className="flex items-center justify-between">
                <span
                  className={`flex items-center gap-2 text-[14px] font-medium ${
                    gradeResult.passed ? "text-forest-ink" : "text-accent-ink"
                  }`}
                >
                  {gradeResult.passed ? (
                    <CheckMark className="h-4 w-4" />
                  ) : (
                    <AlertMark className="h-4 w-4" />
                  )}
                  {gradeResult.passed ? dict.problems.passedLabel : dict.problems.failedLabel}
                </span>
                <span className="font-serif-num text-[18px] text-ink">
                  {gradeResult.passed_count} / {gradeResult.total_count}
                </span>
              </div>

              <ul className="space-y-2">
                {gradeResult.results.map((r) => {
                  const meta = problem.testCases?.find((t) => t.id === r.id);
                  return (
                    <li
                      key={r.id}
                      className="rounded-[8px] border border-subtle bg-canvas px-3 py-2 font-mono text-[12px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-ink">
                          {r.id}: {meta?.hidden ? "Hidden test case" : meta?.description || r.id}
                        </span>
                        <span className={r.passed ? "text-forest-ink" : "text-accent-ink"}>
                          {r.passed ? "PASS" : "FAIL"}
                        </span>
                      </div>
                      {!r.passed && (
                        <p className="mt-1 text-accent-ink">{r.message}</p>
                      )}
                    </li>
                  );
                })}
              </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* 3-Tier Hint Ladder */}
      {problem.hints && (
        <HintLadder
          key={problem.id}
          hints={problem.hints}
          userCode={code}
          onUnlockTier3={() => setTier3Viewed(true)}
        />
      )}

      {/* Explanation */}
      <AnimatePresence>
        {showExplanation && problem.explanationMarkdown && (
          <motion.section
            {...PANEL_REVEAL}
            transition={SPRING_CRISP}
            className="overflow-hidden rounded-[16px] border border-subtle bg-surface p-5"
          >
            <p className="epoch-meta-tag text-forest-ink">{dict.problems.explanation}</p>
            <MarkdownMath content={problem.explanationMarkdown} className="mt-2" />
          </motion.section>
        )}
      </AnimatePresence>
    </article>
  );
};
