"use client";

import React, { useRef, useState } from "react";
import { useTranslation } from "@/lib/i18n";
import { MarkdownMath } from "@/components/reading/MarkdownMath";
import { AlertMark, CheckMark } from "@/lib/icons";

const QUICK_SYMBOLS = [
  { label: "\\nabla", insert: "\\nabla " },
  { label: "\\sum", insert: "\\sum_{i=1}^{N} " },
  { label: "\\frac{}{}", insert: "\\frac{}{}" },
  { label: "\\partial", insert: "\\partial " },
  { label: "\\theta", insert: "\\theta" },
  { label: "\\eta", insert: "\\eta" },
  { label: "\\mathbf{W}", insert: "\\mathbf{W}" },
];

interface LatexScratchpadProps {
  expectedNumericValue?: number;
  tolerance?: number;
  initialLatex?: string;
  initialNumeric?: string;
  examMode?: boolean;
  onChangeWork?: (latex: string, numeric: string) => void;
  onEvaluate?: (passed: boolean, numericValue: number) => void;
}

export const LatexScratchpad: React.FC<LatexScratchpadProps> = ({
  expectedNumericValue,
  tolerance = 1e-4,
  initialLatex = "",
  initialNumeric = "",
  examMode = false,
  onChangeWork,
  onEvaluate,
}) => {
  const { dict } = useTranslation();
  const [latexText, setLatexText] = useState(initialLatex);
  const [numericText, setNumericText] = useState(initialNumeric);
  const [feedback, setFeedback] = useState<{ passed: boolean; message: string } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertToken = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      const next = `${latexText}${snippet}`;
      setLatexText(next);
      onChangeWork?.(next, numericText);
      return;
    }
    const start = el.selectionStart ?? latexText.length;
    const end = el.selectionEnd ?? latexText.length;
    const next = `${latexText.slice(0, start)}${snippet}${latexText.slice(end)}`;
    setLatexText(next);
    onChangeWork?.(next, numericText);
    window.requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleCheckNumeric = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(numericText.trim());
    if (!Number.isFinite(parsed)) {
      setFeedback({
        passed: false,
        message: "Enter a valid finite decimal number before checking.",
      });
      return;
    }

    if (typeof expectedNumericValue !== "number") {
      setFeedback({ passed: true, message: "Derivation recorded." });
      onEvaluate?.(true, parsed);
      return;
    }

    const diff = Math.abs(parsed - expectedNumericValue);
    const passed = diff <= tolerance;
    setFeedback({
      passed,
      message: passed
        ? `${dict.problems.passedLabel}: |${parsed} - ${expectedNumericValue}| <= ${tolerance}`
        : `${dict.problems.failedLabel}: difference ${diff.toFixed(5)} exceeds tolerance +/-${tolerance}.`,
    });
    onEvaluate?.(passed, parsed);
  };

  return (
    <div className="space-y-4 rounded-[16px] border border-subtle bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-subtle pb-3">
        <h3 className="text-[16px] font-semibold text-ink">{dict.problems.scratchpadTitle}</h3>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_SYMBOLS.map((sym) => (
            <button
              key={sym.label}
              type="button"
              onClick={() => insertToken(sym.insert)}
              className="min-h-[34px] rounded-[8px] border border-subtle bg-canvas px-2.5 py-1 font-mono text-[12px] text-ink-secondary hover:border-ink-muted hover:text-ink"
            >
              {sym.label}
            </button>
          ))}
        </div>
      </div>

      {/* Split scratchpad */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <textarea
          ref={textareaRef}
          value={latexText}
          onChange={(e) => {
            setLatexText(e.target.value);
            onChangeWork?.(e.target.value, numericText);
          }}
          rows={5}
          placeholder="Write intermediate steps, e.g. \frac{dL}{dw} = 2(w - 3) + 2\lambda w"
          aria-label="LaTeX derivation scratchpad"
          className="w-full resize-y rounded-[12px] border border-subtle bg-canvas p-3.5 font-mono text-[13px] leading-[1.5] text-ink placeholder:text-ink-muted focus:border-accent-border focus:outline-none"
        />

        <div className="min-h-[120px] rounded-[12px] border border-subtle bg-canvas p-3.5">
          {latexText.trim() ? (
            <MarkdownMath
              content={
                latexText.includes("$") ? latexText : `$$${latexText}$$`
              }
            />
          ) : (
            <p className="text-[13px] text-ink-muted">
              Live KaTeX derivation preview renders here as you type.
            </p>
          )}
        </div>
      </div>

      {/* Numeric tolerance evaluator */}
      <form
        onSubmit={handleCheckNumeric}
        className="flex flex-col gap-4 border-t border-subtle pt-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label htmlFor="numeric-answer" className="epoch-meta-tag text-ink-muted">
            {dict.problems.numericAnswerLabel}
          </label>
          <input
            id="numeric-answer"
            type="text"
            inputMode="decimal"
            value={numericText}
            onChange={(e) => {
              setNumericText(e.target.value);
              onChangeWork?.(latexText, e.target.value);
            }}
            placeholder={dict.problems.numericPlaceholder}
            className="epoch-input-underline font-mono"
          />
        </div>
        {!examMode && (
          <button type="submit" className="epoch-btn-primary shrink-0">
            {dict.problems.checkNumeric}
          </button>
        )}
      </form>

      {feedback && !examMode && (
        <div
          role="status"
          className={`flex items-center gap-2.5 rounded-[12px] border p-3 text-[13px] ${
            feedback.passed
              ? "border-subtle bg-canvas text-forest-ink"
              : "border-accent-border bg-canvas text-accent-ink"
          }`}
        >
          {feedback.passed ? (
            <CheckMark className="h-4 w-4 shrink-0" />
          ) : (
            <AlertMark className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}
    </div>
  );
};
