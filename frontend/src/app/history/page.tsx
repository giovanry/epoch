"use client";

import React from "react";
import { RunComparator } from "@/components/lab/RunComparator";
import { useEpochStore } from "@/store/useEpochStore";
import { PROBLEM_BY_ID } from "@/data/problemBank";
import { useTranslation } from "@/lib/i18n";

export default function HistoryPage() {
  const { locale } = useTranslation();
  const isId = locale === "id";
  const solvedProblems = useEpochStore((s) => s.solvedProblems);
  const entries = Object.entries(solvedProblems);

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6 space-y-8">
      <header className="border-b border-subtle pb-5 space-y-2">
        <p className="epoch-meta-tag text-forest-ink">Activity Log</p>
        <h1 className="text-[34px] font-normal">
          {isId ? "Riwayat Belajar & Eksperimen" : "Study & Experiment History"}
        </h1>
      </header>

      <RunComparator />

      <section className="epoch-card space-y-4">
        <h2 className="text-[22px] font-normal text-ink">
          {isId ? "Soal yang Diselesaikan" : "Completed Exercises"} ({entries.length})
        </h2>
        {entries.length === 0 ? (
          <p className="text-[14px] text-ink-muted">
            {isId ? "Belum ada riwayat pengerjaan soal." : "No solved exercises recorded yet."}
          </p>
        ) : (
          <ul className="space-y-2">
            {entries.map(([pid, info]) => {
              const prob = PROBLEM_BY_ID[pid];
              return (
                <li
                  key={pid}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-subtle bg-canvas px-4 py-2.5 text-[13px]"
                >
                  <span className="font-medium text-ink">{prob?.title ?? pid}</span>
                  <span className="font-mono text-[12px] text-forest-ink">
                    Score {Math.round(info.score * 100)}% ({info.attempts} attempts)
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
