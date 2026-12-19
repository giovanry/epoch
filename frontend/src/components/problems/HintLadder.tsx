"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { HintLadderSpec } from "@/data/problemBank";
import { useTranslation } from "@/lib/i18n";
import { PANEL_REVEAL, SPRING_CRISP } from "@/lib/motion";

interface HintLadderProps {
  hints: HintLadderSpec;
  userCode?: string;
  onUnlockTier3?: () => void;
}

export const HintLadder: React.FC<HintLadderProps> = ({
  hints,
  userCode = "",
  onUnlockTier3,
}) => {
  const { dict } = useTranslation();
  const [unlockedTier, setUnlockedTier] = useState<0 | 1 | 2 | 3>(0);

  const handleRevealNext = () => {
    const next = Math.min(3, unlockedTier + 1) as 0 | 1 | 2 | 3;
    setUnlockedTier(next);
    if (next === 3) {
      onUnlockTier3?.();
    }
  };

  const diffLines = hints.tier3CodeDiff.split("\n");
  const userLinesCount = userCode ? userCode.split("\n").length : 0;

  return (
    <section className="rounded-[16px] border border-subtle bg-surface p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[16px] font-semibold text-ink">{dict.problems.hintLadder}</h3>
          <p className="text-[12px] text-ink-muted">
            Hints unlock sequentially. Viewing Tier 3 records the solve as Assisted.
          </p>
        </div>

        {unlockedTier < 3 && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            transition={SPRING_CRISP}
            onClick={handleRevealNext}
            className="epoch-btn-secondary py-2 px-4 text-[13px]"
          >
            {dict.problems.revealTier} {unlockedTier + 1}
          </motion.button>
        )}
      </div>

      <AnimatePresence>
        {unlockedTier >= 1 && (
          <motion.div
            key="hint-tier-1"
            {...PANEL_REVEAL}
            className="overflow-hidden rounded-[12px] border border-subtle bg-canvas p-4"
          >
            <p className="epoch-meta-tag text-forest-ink">{dict.problems.tier1}</p>
            <p className="mt-2 text-[14px] text-ink-secondary">{hints.tier1Concept}</p>
          </motion.div>
        )}

        {unlockedTier >= 2 && (
          <motion.div
            key="hint-tier-2"
            {...PANEL_REVEAL}
            className="overflow-hidden rounded-[12px] border border-subtle bg-canvas p-4"
          >
            <p className="epoch-meta-tag text-forest-ink">{dict.problems.tier2}</p>
            <pre className="mt-2 overflow-x-auto font-mono text-[13px] leading-[1.5] text-ink">
              {hints.tier2Pseudocode}
            </pre>
          </motion.div>
        )}

        {unlockedTier >= 3 && (
          <motion.div
            key="hint-tier-3"
            {...PANEL_REVEAL}
            className="overflow-hidden rounded-[12px] border border-subtle bg-canvas p-4"
          >
          <div className="flex items-center justify-between gap-2">
            <p className="epoch-meta-tag text-accent-ink">{dict.problems.tier3}</p>
            {userLinesCount > 0 && (
              <span className="font-mono text-[11px] text-ink-muted">
                Comparing against your {userLinesCount} lines
              </span>
            )}
          </div>
          <div className="mt-2 overflow-x-auto rounded-[8px] border border-subtle bg-surface py-2 font-mono text-[12px] leading-[1.5]">
            {diffLines.map((line, idx) => {
              const isAddition = line.startsWith("+");
              const isRemoval = line.startsWith("-");
              return (
                <div
                  key={idx}
                  style={{
                    borderLeft: isAddition
                      ? "3px solid #2F5B4F"
                      : isRemoval
                      ? "3px solid #C0512F"
                      : "3px solid transparent",
                  }}
                  className={`px-3 py-0.5 whitespace-pre ${
                    isAddition
                      ? "text-forest-ink"
                      : isRemoval
                      ? "text-accent-ink"
                      : "text-ink-secondary"
                  }`}
                >
                  {line || " "}
                </div>
              );
            })}
          </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
