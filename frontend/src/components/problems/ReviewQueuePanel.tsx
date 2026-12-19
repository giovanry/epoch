"use client";

import React from "react";
import { useEpochStore } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import { PROBLEM_BY_ID } from "@/data/problemBank";

interface ReviewQueuePanelProps {
  onSelectProblem: (problemId: string) => void;
}

export const ReviewQueuePanel: React.FC<ReviewQueuePanelProps> = ({
  onSelectProblem,
}) => {
  const { dict } = useTranslation();
  const reviewQueue = useEpochStore((s) => s.reviewQueue);

  const nowMs = Date.now();
  const sorted = [...reviewQueue].sort(
    (a, b) => new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime()
  );

  return (
    <section className="epoch-card space-y-4">
      <div className="flex items-center justify-between border-b border-subtle pb-3">
        <h2 className="text-[22px] font-normal text-ink">{dict.tools.sidebarQueue}</h2>
        <span className="font-serif-num text-[22px] text-ink">{sorted.length}</span>
      </div>

      {sorted.length === 0 ? (
        <p className="text-[14px] text-ink-muted">{dict.problems.queueEmpty}</p>
      ) : (
        <ul className="divide-y divide-[var(--border-subtle)]">
          {sorted.map((item) => {
            const prob = PROBLEM_BY_ID[item.problemId];
            const isDue = new Date(item.nextReviewAt).getTime() <= nowMs;
            return (
              <li
                key={item.problemId}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`epoch-meta-tag rounded-[8px] px-2 py-0.5 ${
                        isDue
                          ? "bg-accent text-white"
                          : "border border-subtle text-ink-muted"
                      }`}
                    >
                      {isDue ? dict.problems.dueForReview : `Interval ${item.intervalDays}d`}
                    </span>
                    <span className="font-mono text-[11px] text-ink-muted">
                      Attempts failed: {item.failedCount}
                    </span>
                  </div>
                  <p className="font-serif text-[18px] text-ink">
                    {prob?.title || item.problemId}
                  </p>
                  <p className="font-mono text-[12px] text-ink-secondary">
                    {item.lastErrorSummary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectProblem(item.problemId)}
                  className="epoch-btn-secondary shrink-0 py-2 px-4 text-[13px]"
                >
                  {dict.problems.markReviewed}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
