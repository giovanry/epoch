"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useTranslation } from "@/lib/i18n";
import { useEpochStore } from "@/store/useEpochStore";
import { EPOCH_MODULES } from "@/data/curriculum";
import { TodaysEpochCard } from "@/components/roadmap/TodaysEpochCard";
import { BranchingRoadmap } from "@/components/roadmap/BranchingRoadmap";
import { SPRING_CRISP, STAGGER_CONTAINER, STAGGER_ITEM } from "@/lib/motion";

/** Studio workspace hub preserving Today's Epoch, quick workspace pills, and branching curriculum graph. */
export const StudioHome: React.FC = () => {
  const { dict, locale } = useTranslation();
  const isId = locale === "id";
  const completedModules = useEpochStore((s) => s.completedModules);
  const solvedProblems = useEpochStore((s) => s.solvedProblems);

  const completedCount = EPOCH_MODULES.filter((m) =>
    completedModules.includes(m.slug)
  ).length;
  const solvedCount = Object.keys(solvedProblems).length;

  const quickLinks = [
    { href: "/dashboard", label: dict.nav.dashboard },
    { href: "/kurikulum", label: dict.nav.curriculum },
    { href: "/notebooks", label: dict.nav.notebooks },
    { href: "/datasets", label: dict.nav.datasets },
    { href: "/roadmap", label: dict.nav.roadmap },
    { href: "/labs", label: dict.nav.labs },
    { href: "/arena", label: dict.nav.arena },
    { href: "/toolbox", label: dict.nav.toolbox },
  ];

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12 space-y-10">
      <header className="flex flex-col gap-6 border-b border-subtle pb-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-2">
          <p className="epoch-meta-tag text-forest-ink">{dict.brand.tagline}</p>
          <h1 className="text-[38px] font-normal sm:text-[48px]">
            {dict.roadmap.heading}
          </h1>
          <p className="text-[16px] text-ink-secondary">{dict.roadmap.lead}</p>
        </div>

        <div className="flex gap-8">
          <div>
            <p className="epoch-meta-tag text-ink-muted">Modules</p>
            <p className="font-serif-num text-[32px] text-ink">
              {completedCount} / {EPOCH_MODULES.length}
            </p>
          </div>
          <div>
            <p className="epoch-meta-tag text-ink-muted">Solved</p>
            <p className="font-serif-num text-[32px] text-ink">{solvedCount}</p>
          </div>
        </div>
      </header>

      <TodaysEpochCard />

      <motion.section
        variants={STAGGER_CONTAINER}
        initial="hidden"
        animate="visible"
        aria-label={isId ? "Pintasan ruang kerja" : "Quick workspaces"}
        className="flex flex-wrap gap-2"
      >
        {quickLinks.map((item) => (
          <motion.div
            key={item.href}
            variants={STAGGER_ITEM}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={SPRING_CRISP}
          >
            <Link
              href={item.href}
              className="inline-flex min-h-[40px] items-center rounded-[12px] border border-subtle bg-surface px-4 py-2 text-[13px] font-medium text-ink-secondary no-underline hover:border-accent-border hover:text-ink"
            >
              {item.label}
            </Link>
          </motion.div>
        ))}
      </motion.section>

      <BranchingRoadmap />
    </div>
  );
};
