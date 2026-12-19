"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEpochStore } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import { EPOCH_MODULES, EPOCH_TRACKS } from "@/data/curriculum";
import { PROBLEM_BANK } from "@/data/problemBank";
import { TodaysEpochCard } from "@/components/roadmap/TodaysEpochCard";
import {
  ArenaMark,
  BookMark,
  DatabaseMark,
  LabMark,
  NotebookMark,
  RoadmapMark,
  ToolboxMark,
} from "@/lib/icons";
import { SPRING_CRISP, STAGGER_CONTAINER, STAGGER_ITEM } from "@/lib/motion";

export const DashboardWorkspace: React.FC = () => {
  const { dict, locale } = useTranslation();
  const isId = locale === "id";

  const completedModules = useEpochStore((s) => s.completedModules);
  const solvedProblems = useEpochStore((s) => s.solvedProblems);
  const reviewQueue = useEpochStore((s) => s.reviewQueue);
  const experimentRuns = useEpochStore((s) => s.experimentRuns);

  const completedCount = EPOCH_MODULES.filter((m) =>
    completedModules.includes(m.slug)
  ).length;
  const solvedCount = Object.keys(solvedProblems).length;
  const dueReviews = reviewQueue.filter(
    (q) => new Date(q.nextReviewAt).getTime() <= Date.now()
  ).length;

  const workspaces = [
    {
      href: "/kurikulum",
      title: dict.nav.curriculum,
      desc: isId
        ? "Baca teori Paper-to-Code, diagram SVG, dan notebook terintegrasi."
        : "Sequential Paper-to-Code modules, SVG schematics, and embedded exercises.",
      Icon: BookMark,
    },
    {
      href: "/notebooks",
      title: dict.nav.notebooks,
      desc: isId
        ? "Jalankan sel Python lokal dengan NumPy, Pandas, dan pelacak dimensi tensor."
        : "Execute local Python cells with NumPy, Pandas, and live tensor shape tracing.",
      Icon: NotebookMark,
    },
    {
      href: "/datasets",
      title: dict.nav.datasets,
      desc: isId
        ? "Inspeksi statistik dataset CSV, nilai hilang, dan distribusi kolom."
        : "Inspect CSV distributions, missing value rates, and summary histograms.",
      Icon: DatabaseMark,
    },
    {
      href: "/roadmap",
      title: dict.nav.roadmap,
      desc: isId
        ? "Jelajahi 16 modul terurut dari Explore Python hingga Harness AI."
        : "Navigate all 16 sequential modules across three foundational tracks.",
      Icon: RoadmapMark,
    },
    {
      href: "/labs",
      title: dict.nav.labs,
      desc: isId
        ? "14 simulator visual interaktif Gradient Descent, Optimizer, CNN, Attention, dan RL."
        : "14 interactive visual simulators for Gradient Descent, CNN, Attention, and RL.",
      Icon: LabMark,
    },
    {
      href: "/arena",
      title: dict.nav.arena,
      desc: isId
        ? "24 soal latihan MCQ, derivasi LaTeX, uji kode Python, antrean tinjauan, dan ujian."
        : "24 seeded problems across MCQ, LaTeX math, Python unit grading, and mock exams.",
      Icon: ArenaMark,
    },
    {
      href: "/toolbox",
      title: dict.nav.toolbox,
      desc: isId
        ? "Logbook eksperimen, inspector bentuk tensor, kalkulator rugi, dan glosarium AI."
        : "Experiment logbook, tensor shape tracer, loss evaluator, and 62-term AI glossary.",
      Icon: ToolboxMark,
    },
  ];

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10 space-y-10">
      <header className="border-b border-subtle pb-6">
        <p className="epoch-meta-tag text-forest-ink">{dict.brand.tagline}</p>
        <h1 className="mt-2 text-[36px] font-normal sm:text-[44px]">
          {dict.nav.dashboard}
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] text-ink-secondary">
          {dict.roadmap.lead}
        </p>
      </header>

      {/* KPI Metrics Row */}
      <motion.section
        variants={STAGGER_CONTAINER}
        initial="hidden"
        animate="visible"
        aria-label="Study metrics"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        {[
          {
            label: isId ? "Modul Selesai" : "Modules Completed",
            value: `${completedCount} / ${EPOCH_MODULES.length}`,
            accent: "text-ink",
          },
          {
            label: isId ? "Soal Terpecahkan" : "Problems Solved",
            value: `${solvedCount} / ${PROBLEM_BANK.length}`,
            accent: "text-forest-ink",
          },
          {
            label: isId ? "Antrean Ulasan" : "Review Due",
            value: String(dueReviews),
            accent: dueReviews > 0 ? "text-accent-ink" : "text-ink",
          },
          {
            label: isId ? "Catatan Eksperimen" : "Experiment Runs",
            value: String(experimentRuns.length),
            accent: "text-ink",
          },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            variants={STAGGER_ITEM}
            whileHover={{ y: -2 }}
            transition={SPRING_CRISP}
            className="epoch-card space-y-1"
          >
            <p className="epoch-meta-tag text-ink-muted">{stat.label}</p>
            <p className={`font-serif-num text-[32px] leading-tight ${stat.accent}`}>
              {stat.value}
            </p>
          </motion.div>
        ))}
      </motion.section>

      <TodaysEpochCard />

      {/* Track Mastery Bars */}
      <section className="space-y-4">
        <h2 className="text-[24px] font-normal text-ink">
          {isId ? "Kemajuan Per Jalur" : "Progress by Track"}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {EPOCH_TRACKS.map((track) => {
            const mods = EPOCH_MODULES.filter((m) => m.track === track.id);
            const done = mods.filter((m) => completedModules.includes(m.slug)).length;
            const pct = Math.round((done / mods.length) * 100);
            return (
              <motion.div
                key={track.id}
                whileHover={{ y: -2 }}
                transition={SPRING_CRISP}
                className="epoch-card space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="epoch-meta-tag rounded-[8px] bg-forest px-2.5 py-1 text-[#FAF7F2]">
                    {track.code} · {track.labelEn}
                  </span>
                  <span className="font-serif-num text-[18px] text-ink">
                    {done} / {mods.length}
                  </span>
                </div>
                <p className="text-[13px] text-ink-secondary">
                  {isId ? track.focusId : track.focusEn}
                </p>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
                  <motion.div
                    className="h-full bg-accent"
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={SPRING_CRISP}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Workspace Launchers */}
      <section className="space-y-4">
        <h2 className="text-[24px] font-normal text-ink">
          {isId ? "Ruang Kerja Utama" : "Studio Workspaces"}
        </h2>
        <motion.div
          variants={STAGGER_CONTAINER}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {workspaces.map(({ href, title, desc, Icon }) => (
            <motion.div
              key={href}
              variants={STAGGER_ITEM}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.99 }}
              transition={SPRING_CRISP}
            >
              <Link
                href={href}
                className="epoch-card flex h-full flex-col justify-between gap-3 no-underline hover:border-accent-border"
              >
                <div className="space-y-2">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-subtle bg-canvas text-accent-ink">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="font-serif text-[20px] font-normal text-ink">{title}</h3>
                  <p className="text-[13px] leading-relaxed text-ink-secondary">{desc}</p>
                </div>
                <span className="text-[12px] font-medium text-accent-ink">
                  {isId ? "Buka ruang kerja" : "Open workspace"}
                </span>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>
    </div>
  );
};
