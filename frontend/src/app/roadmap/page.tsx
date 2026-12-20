"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTranslation } from "@/lib/i18n";
import { useEpochStore } from "@/store/useEpochStore";
import { EPOCH_MODULES } from "@/data/curriculum";
import { BranchingRoadmap } from "@/components/roadmap/BranchingRoadmap";

function RoadmapInner() {
  const { dict } = useTranslation();
  const searchParams = useSearchParams();
  const nodeParam = searchParams.get("node");
  const completedModules = useEpochStore((s) => s.completedModules);
  const completedCount = EPOCH_MODULES.filter((m) =>
    completedModules.includes(m.slug)
  ).length;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 space-y-8">
      <header className="flex flex-col gap-4 border-b border-subtle pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-2">
          <p className="epoch-meta-tag text-forest-ink">{dict.brand.tagline}</p>
          <h1 className="text-[36px] font-normal sm:text-[44px]">{dict.nav.roadmap}</h1>
          <p className="text-[15px] text-ink-secondary">{dict.roadmap.lead}</p>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <nav aria-label="Pilih Track Roadmap" className="flex flex-wrap gap-1.5 rounded-[12px] border border-subtle bg-surface p-1">
            <Link
              href="/roadmap"
              className="rounded-[8px] px-3 py-1.5 text-[12px] font-medium no-underline"
              style={{ backgroundColor: "rgba(192, 81, 47, 0.08)", color: "#C0512F" }}
            >
              Epoch Core
            </Link>
            <Link href="/ioai/silabus" className="rounded-[8px] px-3 py-1.5 text-[12px] text-ink-secondary no-underline hover:text-ink">
              IOAI 2027
            </Link>
            <Link href="/ms-dsfb/roadmap" className="rounded-[8px] px-3 py-1.5 text-[12px] text-ink-secondary no-underline hover:text-ink">
              Microsoft DS for Beginners
            </Link>
          </nav>
          <div className="sm:text-right">
            <p className="epoch-meta-tag text-ink-muted">{dict.roadmap.epochProgress}</p>
            <p className="font-serif-num text-[32px] text-ink">
              {completedCount} / {EPOCH_MODULES.length}
            </p>
          </div>
        </div>
      </header>

      <BranchingRoadmap initialNodeParam={nodeParam} />
    </div>
  );
}

export default function RoadmapPage() {
  return (
    <Suspense fallback={<div className="p-8 text-[14px] text-ink-muted">Loading roadmap...</div>}>
      <RoadmapInner />
    </Suspense>
  );
}
