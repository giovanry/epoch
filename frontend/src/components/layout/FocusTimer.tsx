"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PauseMark, PlayMark, ResetMark } from "@/lib/icons";
import { SPRING_CRISP } from "@/lib/motion";

export const FocusTimer: React.FC = () => {
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div
      className="hidden sm:inline-flex items-center gap-1.5 rounded-[12px] border border-subtle bg-surface px-2.5 py-1 text-[12px]"
      aria-label="Study focus timer"
    >
      <span className="font-serif-num text-[14px] text-ink tabular-nums">
        {mins}:{secs}
      </span>
      <motion.button
        type="button"
        whileTap={{ scale: 0.92 }}
        transition={SPRING_CRISP}
        onClick={() => {
          if (secondsLeft === 0) setSecondsLeft(25 * 60);
          setRunning((r) => !r);
        }}
        aria-label={running ? "Pause focus timer" : "Start focus timer"}
        className="inline-flex h-6 w-6 items-center justify-center rounded-[8px] text-accent-ink hover:bg-elevated"
      >
        {running ? <PauseMark className="h-3 w-3" /> : <PlayMark className="h-3 w-3" />}
      </motion.button>
      <motion.button
        type="button"
        whileTap={{ scale: 0.92 }}
        transition={SPRING_CRISP}
        onClick={() => {
          setRunning(false);
          setSecondsLeft(25 * 60);
        }}
        aria-label="Reset focus timer"
        className="inline-flex h-6 w-6 items-center justify-center rounded-[8px] text-ink-muted hover:bg-elevated hover:text-ink"
      >
        <ResetMark className="h-3 w-3" />
      </motion.button>
    </div>
  );
};
