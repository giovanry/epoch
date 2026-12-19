"use client";

import React from "react";
import Link from "next/link";
import { EPOCH_TRACKS, EPOCH_MODULES } from "@/data/curriculum";
import { useEpochStore } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";

export default function LeaderboardPage() {
  const { locale } = useTranslation();
  const isId = locale === "id";
  const completedModules = useEpochStore((s) => s.completedModules);
  const solvedProblems = useEpochStore((s) => s.solvedProblems);

  return (
    <div className="mx-auto max-w-[960px] px-4 py-8 sm:px-6 space-y-8">
      <header className="border-b border-subtle pb-5 space-y-2">
        <p className="epoch-meta-tag text-forest-ink">Personal Readiness</p>
        <h1 className="text-[34px] font-normal">
          {isId ? "Ringkasan Penguasaan Jalur" : "Track Mastery Benchmark"}
        </h1>
      </header>

      <div className="space-y-4">
        {EPOCH_TRACKS.map((track) => {
          const mods = EPOCH_MODULES.filter((m) => m.track === track.id);
          const done = mods.filter((m) => completedModules.includes(m.slug)).length;
          return (
            <div key={track.id} className="epoch-card flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="epoch-meta-tag text-forest-ink">TRACK {track.code}</p>
                <h2 className="mt-1 text-[22px] font-normal text-ink">{track.labelEn}</h2>
                <p className="text-[14px] text-ink-secondary">
                  {isId ? track.focusId : track.focusEn}
                </p>
              </div>
              <div className="text-right">
                <p className="font-serif-num text-[28px] text-ink">
                  {done} / {mods.length}
                </p>
                <Link href="/kurikulum" className="epoch-link text-[13px]">
                  {isId ? "Lanjutkan" : "Continue"}
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[13px] text-ink-muted">
        Total problems solved locally: {Object.keys(solvedProblems).length}
      </p>
    </div>
  );
}
