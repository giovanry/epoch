"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEpochStore } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import { EPOCH_MODULES, EPOCH_TRACKS } from "@/data/curriculum";
import { PROBLEM_BANK } from "@/data/problemBank";
import manifest from "@/data/ingested/manifest.json";
import {
  ArenaMark,
  BookMark,
  CheckMark,
  DatabaseMark,
  LabMark,
  NotebookMark,
  RoadmapMark,
  ThemeMark,
} from "@/lib/icons";
import {
  SPRING_CRISP,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
  TAB_CONTENT_TRANSITION,
} from "@/lib/motion";

type SpecimenTab = "paper" | "runtime" | "drive";

interface SpecimenLine {
  step: string;
  formula: string;
  code: string;
  lineNo: string;
}

const PAPER_CODE_STEPS: SpecimenLine[] = [
  {
    step: "01",
    formula: "L(w) = (1/n) * || Xw - y ||_2^2",
    code: "err = X @ w - y",
    lineNo: "14",
  },
  {
    step: "02",
    formula: "grad_w L = (2/n) * X^T (Xw - y)",
    code: "grad = (2.0 / len(y)) * (X.T @ err)",
    lineNo: "15",
  },
  {
    step: "03",
    formula: "w_{t+1} = w_t - eta * grad_w L",
    code: "w = w - lr * grad",
    lineNo: "16",
  },
];

/** Editorial landing workspace introducing Epoch before learners enter `/studio`. */
export const LandingWorkspace: React.FC = () => {
  const { dict, locale } = useTranslation();
  const isId = locale === "id";
  const theme = useEpochStore((s) => s.theme);
  const toggleTheme = useEpochStore((s) => s.toggleTheme);
  const toggleLocale = useEpochStore((s) => s.toggleLocale);
  const completedModules = useEpochStore((s) => s.completedModules);

  const [specimenTab, setSpecimenTab] = useState<SpecimenTab>("paper");
  const [activeCodeLine, setActiveCodeLine] = useState<number>(1);

  const completedCount = useMemo(
    () => EPOCH_MODULES.filter((m) => completedModules.includes(m.slug)).length,
    [completedModules]
  );

  const trackSummaries = useMemo(
    () =>
      EPOCH_TRACKS.map((track) => {
        const modules = EPOCH_MODULES.filter((m) => m.track === track.id);
        return {
          ...track,
          count: modules.length,
          firstModule: modules[0],
          sampleModules: modules.slice(0, 3),
        };
      }),
    []
  );

  const metrics = [
    {
      value: String(EPOCH_MODULES.length),
      label: isId ? "Modul Kurikulum" : "Curriculum Modules",
    },
    {
      value: String(manifest.notebooksCount),
      label: isId ? "Notebook Interaktif" : "Interactive Notebooks",
    },
    {
      value: "14",
      label: isId ? "Simulator Visual AI" : "Visual AI Simulators",
    },
    {
      value: String(PROBLEM_BANK.length),
      label: isId ? "Soal & Simulasi Ujian" : "Problems & Mock Drills",
    },
  ];

  const workspaceRoutes = [
    {
      href: "/kurikulum",
      tag: isId ? "TEORI & KODE" : "THEORY & CODE",
      title: dict.nav.curriculum,
      body: isId
        ? "Video pengantar berdampingan dengan catatan editorial, diagram SVG, dan sel Paper-to-Code."
        : "Side-by-side video lessons, editorial derivations, SVG schematics, and synchronized NumPy code.",
      Icon: BookMark,
    },
    {
      href: "/notebooks",
      tag: "JUPYTER BYOC",
      title: dict.nav.notebooks,
      body: isId
        ? `${manifest.notebooksCount} notebook Python siap dijalankan via Pyodide di browser atau GPU lokal Anda.`
        : `${manifest.notebooksCount} runnable Python notebooks powered by browser Pyodide or your local GPU kernel.`,
      Icon: NotebookMark,
    },
    {
      href: "/labs",
      tag: isId ? "EKSPERIMEN" : "INTERACTIVE",
      title: dict.nav.labs,
      body: isId
        ? "Ubah parameter gradient descent, optimizer, conv filter, PCA, attention, hingga Q-learning secara visual."
        : "Tune learning rates, optimizers, convolution kernels, PCA, attention weights, and Q-learning live.",
      Icon: LabMark,
    },
    {
      href: "/arena",
      tag: isId ? "OLIMPIADE" : "COMPETITION",
      title: dict.nav.arena,
      body: isId
        ? `${PROBLEM_BANK.length} soal MCQ, derivasi LaTeX, penilaian kode Python otomatis, dan antrean ulang terjarak.`
        : `${PROBLEM_BANK.length} MCQ, LaTeX derivation, and unit-tested Python drills with spaced repetition.`,
      Icon: ArenaMark,
    },
    {
      href: "/datasets",
      tag: "INSPECTOR CSV",
      title: dict.nav.datasets,
      body: isId
        ? "Audit distribusi kolom, nilai kosong, dan korelasi sebelum melatih model."
        : "Audit feature distributions, missing rates, and column statistics before training models.",
      Icon: DatabaseMark,
    },
    {
      href: "/roadmap",
      tag: "GRAFIK CABANG",
      title: dict.nav.roadmap,
      body: isId
        ? "Peta ketergantungan antar modul dari memori Python sampai arsitektur Transformer."
        : "Dependency graph tracing prerequisites from Python memory layouts to Transformer attention.",
      Icon: RoadmapMark,
    },
  ];

  const architecturePillars = [
    {
      code: "01",
      title: isId ? "Cloud Control Plane (Vercel + Neon)" : "Cloud Control Plane (Vercel + Neon)",
      desc: isId
        ? "Login Google, portofolio publik, antrean latihan, dan progres belajar tersinkronisasi aman ke Postgres."
        : "Google SSO, public learner portfolio, spaced-repetition queue, and module progress persisted in Postgres.",
      href: "/profile",
      linkLabel: isId ? "Atur Profil & Sync" : "Configure Profile & Sync",
    },
    {
      code: "02",
      title: isId ? "Google Drive Pribadi (drive.file)" : "Your Own Google Drive (drive.file)",
      desc: isId
        ? "File .ipynb dan catatan eksperimen disimpan di Drive Anda sendiri, bukan terkunci di server pihak ketiga."
        : "Notebook files live in your own Drive with minimal per-file scope, leaving zero storage lock-in.",
      href: "/notebooks",
      linkLabel: isId ? "Buka Notebook Studio" : "Open Notebook Studio",
    },
    {
      code: "03",
      title: isId ? "Companion Engine Lokal & Pyodide" : "Local Companion Engine & Pyodide",
      desc: isId
        ? "Jalankan Python langsung di browser, atau sambungkan ke mesin lokal (127.0.0.1:8765) untuk PyTorch & GPU."
        : "Run Python immediately inside WebAssembly Pyodide, or pair your local machine for PyTorch and GPU jobs.",
      href: "/companion",
      linkLabel: isId ? "Siapkan Companion" : "Setup Companion App",
    },
  ];

  const specimenTabs: { id: SpecimenTab; label: string }[] = [
    { id: "paper", label: "01 · Paper-to-Code" },
    { id: "runtime", label: "02 · Kernel" },
    { id: "drive", label: "03 · Drive BYOC" },
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Top Editorial Navigation */}
      <header className="sticky top-0 z-30 border-b border-subtle bg-canvas/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-ink no-underline hover:text-accent-ink"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-accent-border bg-elevated font-serif text-[18px] leading-none text-accent-ink">
                e
              </span>
              <span className="font-serif text-[22px] tracking-tight">epoch</span>
            </Link>

            <nav
              aria-label={isId ? "Navigasi halaman utama" : "Landing navigation"}
              className="hidden md:flex items-center gap-5 text-[13px] text-ink-secondary"
            >
              <a href="#kurikulum" className="no-underline hover:text-ink">
                {isId ? "Kurikulum" : "Curriculum"}
              </a>
              <a href="#studio-tools" className="no-underline hover:text-ink">
                {isId ? "Ruang Studio" : "Workspaces"}
              </a>
              <a href="#arsitektur" className="no-underline hover:text-ink">
                {isId ? "Arsitektur" : "Architecture"}
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={SPRING_CRISP}
              onClick={toggleTheme}
              aria-label={theme === "dark" ? dict.settings.lightMode : dict.settings.darkDefault}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[10px] border border-subtle bg-surface text-ink-secondary hover:border-ink-muted hover:text-ink"
            >
              <ThemeMark mode={theme} className="h-4 w-4" />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={SPRING_CRISP}
              onClick={toggleLocale}
              aria-label="Switch interface language"
              className="inline-flex min-h-[40px] items-center justify-center rounded-[10px] border border-subtle bg-surface px-2.5 font-mono text-[11px] font-medium uppercase text-ink-secondary hover:border-ink-muted hover:text-ink"
            >
              {locale}
            </motion.button>

            <Link
              href="/profile"
              className="hidden sm:inline-flex min-h-[40px] items-center rounded-[10px] border border-subtle bg-surface px-3.5 text-[13px] font-medium text-ink-secondary no-underline hover:border-ink-muted hover:text-ink"
            >
              {isId ? "Akun" : "Account"}
            </Link>

            <Link
              href="/studio"
              className="epoch-btn-primary inline-flex items-center gap-2 whitespace-nowrap px-4 py-2.5 text-[13px] no-underline"
            >
              <span>{isId ? "Masuk ke Studio" : "Enter Studio"}</span>
              <span aria-hidden="true">-&gt;</span>
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Split */}
        <section className="mx-auto max-w-[1200px] px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <motion.div
              variants={STAGGER_CONTAINER}
              initial="hidden"
              animate="visible"
              className="lg:col-span-7 space-y-6"
            >
              <motion.p variants={STAGGER_ITEM} className="epoch-meta-tag text-forest-ink">
                {dict.brand.tagline}
              </motion.p>

              <motion.h1
                variants={STAGGER_ITEM}
                className="text-[40px] font-normal leading-[1.12] tracking-tight text-ink sm:text-[54px]"
              >
                {isId
                  ? "Studio editorial untuk menguasai Python, matematika AI, dan pemodelan."
                  : "An editorial lab for Python computation, optimization math, and AI systems."}
              </motion.h1>

              <motion.p
                variants={STAGGER_ITEM}
                className="max-w-xl text-[17px] leading-[1.6] text-ink-secondary"
              >
                {isId
                  ? "Baca teori bersama implementasi NumPy baris per baris, uji eksperimen di 14 simulator visual, lalu jalankan 49 notebook Python lewat browser atau mesin lokal Anda."
                  : "Read math derivations alongside synchronized NumPy implementations, tune 14 live visual simulators, and run 49 notebooks in WebAssembly or on your own local GPU."}
              </motion.p>

              <motion.div
                variants={STAGGER_ITEM}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <Link
                  href="/studio"
                  className="epoch-btn-primary inline-flex items-center gap-2 no-underline"
                >
                  <span>
                    {completedCount > 0
                      ? isId
                        ? `Lanjutkan di Studio (${completedCount}/${EPOCH_MODULES.length})`
                        : `Continue in Studio (${completedCount}/${EPOCH_MODULES.length})`
                      : isId
                      ? "Masuk ke Studio"
                      : "Enter Studio"}
                  </span>
                  <span aria-hidden="true">-&gt;</span>
                </Link>

                <Link
                  href="/kurikulum"
                  className="epoch-btn-secondary inline-flex items-center no-underline"
                >
                  {isId ? "Jelajahi Kurikulum" : "Browse Curriculum"}
                </Link>

                <Link
                  href="/onboarding"
                  className="epoch-btn-ghost inline-flex items-center no-underline"
                >
                  {isId ? "Pilih Track Awal" : "Pick Starting Track"}
                </Link>
              </motion.div>

              {/* Grounded Studio Counters */}
              <motion.dl
                variants={STAGGER_ITEM}
                className="grid grid-cols-2 gap-6 border-t border-subtle pt-6 sm:grid-cols-4"
              >
                {metrics.map((metric) => (
                  <div key={metric.label}>
                    <dt className="text-[12px] text-ink-muted">{metric.label}</dt>
                    <dd className="mt-1 font-serif-num text-[30px] leading-none text-ink">
                      {metric.value}
                    </dd>
                  </div>
                ))}
              </motion.dl>
            </motion.div>

            {/* Right: Interactive Studio Specimen */}
            <motion.aside
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.08 }}
              aria-label={isId ? "Pratinjau interaktif Epoch Studio" : "Interactive Epoch Studio preview"}
              className="lg:col-span-5"
            >
              <div className="epoch-card-elevated overflow-hidden p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-subtle pb-4">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    {isId ? "PRATINJAU STUDIO" : "STUDIO SPECIMEN"}
                  </span>
                  <div
                    role="tablist"
                    aria-label={isId ? "Mode pratinjau studio" : "Studio preview modes"}
                    className="flex gap-1"
                  >
                    {specimenTabs.map((tab) => {
                      const active = specimenTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          role="tab"
                          aria-selected={active}
                          type="button"
                          onClick={() => setSpecimenTab(tab.id)}
                          className={`min-h-[34px] rounded-[8px] border px-2.5 text-[11px] font-medium transition-colors ${
                            active
                              ? "border-accent-border bg-[var(--highlight-tint)] text-accent-ink"
                              : "border-subtle bg-surface text-ink-secondary hover:text-ink"
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {specimenTab === "paper" && (
                    <motion.div
                      key="paper"
                      initial={TAB_CONTENT_TRANSITION.initial}
                      animate={TAB_CONTENT_TRANSITION.animate}
                      exit={TAB_CONTENT_TRANSITION.exit}
                      transition={TAB_CONTENT_TRANSITION.transition}
                      className="mt-4 space-y-4"
                    >
                      <p className="text-[12px] text-ink-secondary">
                        {isId
                          ? "Klik langkah derivasi di bawah untuk menyorot baris NumPy yang sesuai:"
                          : "Select a derivation step below to highlight its matching NumPy line:"}
                      </p>

                      <div className="space-y-2">
                        {PAPER_CODE_STEPS.map((item, idx) => {
                          const isSelected = activeCodeLine === idx;
                          return (
                            <button
                              key={item.step}
                              type="button"
                              onClick={() => setActiveCodeLine(idx)}
                              className={`w-full rounded-[10px] border px-3 py-2.5 text-left transition-colors ${
                                isSelected
                                  ? "border-accent-border bg-[var(--highlight-tint)]"
                                  : "border-subtle bg-surface hover:border-ink-muted"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-[11px] text-accent-ink">
                                  STEP {item.step}
                                </span>
                                <span className="font-mono text-[11px] text-ink-muted">
                                  L{item.lineNo}
                                </span>
                              </div>
                              <p className="mt-1 font-mono text-[12px] text-ink">
                                {item.formula}
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      <div className="rounded-[10px] border border-subtle bg-canvas p-3 font-mono text-[12px]">
                        <div className="mb-2 flex items-center justify-between text-[11px] text-ink-muted">
                          <span>gradient_descent.py</span>
                          <span>NumPy</span>
                        </div>
                        {PAPER_CODE_STEPS.map((item, idx) => (
                          <div
                            key={item.lineNo}
                            className={`flex gap-3 rounded px-2 py-1 ${
                              activeCodeLine === idx
                                ? "bg-[var(--highlight-tint)] text-ink font-medium"
                                : "text-ink-secondary"
                            }`}
                          >
                            <span className="select-none text-ink-muted">{item.lineNo}</span>
                            <code>{item.code}</code>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {specimenTab === "runtime" && (
                    <motion.div
                      key="runtime"
                      initial={TAB_CONTENT_TRANSITION.initial}
                      animate={TAB_CONTENT_TRANSITION.animate}
                      exit={TAB_CONTENT_TRANSITION.exit}
                      transition={TAB_CONTENT_TRANSITION.transition}
                      className="mt-4 space-y-3"
                    >
                      <div className="rounded-[10px] border border-subtle bg-canvas p-3.5 font-mono text-[12px] space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-forest-ink">
                          <span>RUNTIME MODES</span>
                          <span>DUAL KERNEL</span>
                        </div>
                        <p className="text-ink">$ uv run epoch-companion --port 8765</p>
                        <p className="text-ink-secondary">
                          [epoch] PyTorch 2.x / NumPy / Pandas siap di 127.0.0.1:8765
                        </p>
                        <p className="text-ink-secondary">
                          [fallback] WebAssembly Pyodide aktif otomatis saat luring
                        </p>
                      </div>
                      <p className="text-[13px] text-ink-secondary">
                        {isId
                          ? "Buka langsung di HP tanpa instalasi apa pun, atau pairing laptop Anda untuk komputasi CPU/GPU penuh."
                          : "Execute instantly on mobile with zero setup, or pair your laptop for full CPU and GPU workloads."}
                      </p>
                      <Link
                        href="/companion"
                        className="inline-flex min-h-[40px] items-center rounded-[10px] border border-subtle bg-surface px-3.5 text-[12px] font-medium text-ink no-underline hover:border-accent-border"
                      >
                        {isId ? "Lihat Panduan Companion ->" : "View Companion Setup ->"}
                      </Link>
                    </motion.div>
                  )}

                  {specimenTab === "drive" && (
                    <motion.div
                      key="drive"
                      initial={TAB_CONTENT_TRANSITION.initial}
                      animate={TAB_CONTENT_TRANSITION.animate}
                      exit={TAB_CONTENT_TRANSITION.exit}
                      transition={TAB_CONTENT_TRANSITION.transition}
                      className="mt-4 space-y-3"
                    >
                      <ul className="space-y-2.5 text-[13px] text-ink-secondary">
                        <li className="flex items-start gap-2">
                          <CheckMark className="mt-0.5 h-4 w-4 shrink-0 text-forest-ink" />
                          <span>
                            {isId
                              ? "Progres modul, streak, dan antrean ulang soal tersimpan di Neon Postgres."
                              : "Module completion, streaks, and spaced repetition sync to Neon Postgres."}
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckMark className="mt-0.5 h-4 w-4 shrink-0 text-forest-ink" />
                          <span>
                            {isId
                              ? "File .ipynb tetap menjadi milik Anda di Google Drive (scope drive.file)."
                              : "Every .ipynb notebook stays in your own Google Drive via minimal drive.file scope."}
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckMark className="mt-0.5 h-4 w-4 shrink-0 text-forest-ink" />
                          <span>
                            {isId
                              ? "Mode tamu tanpa login tetap bekerja lokal lewat IndexedDB dan ekspor JSON."
                              : "Guest mode continues working locally with browser persistence and JSON export."}
                          </span>
                        </li>
                      </ul>
                      <Link
                        href="/profile"
                        className="inline-flex min-h-[40px] items-center rounded-[10px] border border-subtle bg-surface px-3.5 text-[12px] font-medium text-ink no-underline hover:border-accent-border"
                      >
                        {isId ? "Kelola Koneksi Akun ->" : "Manage Account Connections ->"}
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.aside>
          </div>
        </section>

        {/* Three Sequential Tracks */}
        <section id="kurikulum" className="border-t border-subtle bg-surface/50 py-14 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl space-y-2">
                <p className="epoch-meta-tag text-accent-ink">
                  {isId ? "KURIKULUM BERJENJANG" : "SEQUENTIAL CURRICULUM"}
                </p>
                <h2 className="text-[30px] font-normal sm:text-[36px]">
                  {isId
                    ? "Tiga jalur terstruktur dari memori Python hingga arsitektur Transformer."
                    : "Three structured tracks from Python memory layouts to Transformer architectures."}
                </h2>
              </div>
              <Link
                href="/roadmap"
                className="text-[13px] font-medium text-accent-ink no-underline hover:underline"
              >
                {isId ? "Buka Grafik Roadmap Penuh ->" : "Open Full Branching Roadmap ->"}
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {trackSummaries.map((track) => (
                <div
                  key={track.id}
                  className="epoch-card flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="epoch-meta-tag text-forest-ink">
                        TRACK {track.code}
                      </span>
                      <span className="font-mono text-[12px] text-ink-muted">
                        {track.count} {isId ? "modul" : "modules"}
                      </span>
                    </div>
                    <h3 className="font-serif text-[24px] font-normal text-ink">
                      {track.labelEn}
                    </h3>
                    <p className="text-[14px] text-ink-secondary">
                      {isId ? track.focusId : track.focusEn}
                    </p>

                    <ul className="space-y-1.5 border-t border-subtle pt-3 text-[13px]">
                      {track.sampleModules.map((mod) => (
                        <li key={mod.slug}>
                          <Link
                            href={`/epoch/${mod.slug}`}
                            className="flex items-baseline justify-between gap-2 text-ink-secondary no-underline hover:text-accent-ink"
                          >
                            <span className="truncate">
                              {String(mod.epochNumber).padStart(2, "0")}.{" "}
                              {isId ? mod.titleId : mod.title}
                            </span>
                            <span className="shrink-0 font-mono text-[11px] text-ink-muted">
                              {mod.readingMinutes}m
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={
                      track.firstModule
                        ? `/epoch/${track.firstModule.slug}`
                        : "/kurikulum"
                    }
                    className="inline-flex min-h-[42px] items-center justify-center rounded-[10px] border border-subtle bg-canvas px-4 text-[13px] font-medium text-ink no-underline hover:border-accent-border hover:text-accent-ink"
                  >
                    {isId ? `Mulai Track ${track.code}` : `Start Track ${track.code}`}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Studio Workspaces */}
        <section id="studio-tools" className="border-t border-subtle py-14 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-8">
            <div className="max-w-2xl space-y-2">
              <p className="epoch-meta-tag text-forest-ink">
                {isId ? "DI DALAM STUDIO" : "INSIDE THE STUDIO"}
              </p>
              <h2 className="text-[30px] font-normal sm:text-[36px]">
                {isId
                  ? "Semua alat belajar AI dalam satu ruang kerja terpadu."
                  : "Every AI study instrument in one cohesive workspace."}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {workspaceRoutes.map(({ href, tag, title, body, Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="epoch-card group flex flex-col justify-between gap-4 no-underline transition-colors hover:border-accent-border"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-ink-muted">
                      <span className="epoch-meta-tag text-forest-ink">{tag}</span>
                      <Icon className="h-4 w-4 text-ink-muted group-hover:text-accent-ink" />
                    </div>
                    <h3 className="font-serif text-[22px] font-normal text-ink group-hover:text-accent-ink">
                      {title}
                    </h3>
                    <p className="text-[14px] text-ink-secondary">{body}</p>
                  </div>
                  <span className="text-[12px] font-medium text-accent-ink">
                    {isId ? "Buka ruang kerja ->" : "Open workspace ->"}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* BYOC Architecture Strip */}
        <section id="arsitektur" className="border-t border-subtle bg-surface/50 py-14 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-8">
            <div className="max-w-2xl space-y-2">
              <p className="epoch-meta-tag text-accent-ink">
                {isId ? "ARSITEKTUR HIBRIDA BYOC" : "HYBRID BYOC ARCHITECTURE"}
              </p>
              <h2 className="text-[30px] font-normal sm:text-[36px]">
                {isId
                  ? "Ringan di cloud, penuh tenaga di mesin Anda."
                  : "Lightweight on the web, full compute on your machine."}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {architecturePillars.map((pillar) => (
                <div
                  key={pillar.code}
                  className="epoch-card flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <span className="font-mono text-[12px] text-ink-muted">
                      LAYER {pillar.code}
                    </span>
                    <h3 className="font-serif text-[21px] font-normal text-ink">
                      {pillar.title}
                    </h3>
                    <p className="text-[14px] text-ink-secondary">{pillar.desc}</p>
                  </div>
                  <Link
                    href={pillar.href}
                    className="text-[13px] font-medium text-accent-ink no-underline hover:underline"
                  >
                    {pillar.linkLabel} -&gt;
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing Entry Banner */}
        <section className="border-t border-subtle py-14 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="epoch-card-elevated flex flex-col gap-6 p-6 sm:p-10 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl space-y-2">
                <p className="epoch-meta-tag text-forest-ink">EPOCH STUDIO</p>
                <h2 className="text-[28px] font-normal sm:text-[34px]">
                  {isId
                    ? "Siap mulai belajar dari modul pertama?"
                    : "Ready to open the studio workspace?"}
                </h2>
                <p className="text-[14px] text-ink-secondary">
                  {isId
                    ? "Langsung masuk ke Studio tanpa wajib mendaftar, lalu hubungkan Google Drive dan Companion kapan saja Anda butuh."
                    : "Enter the studio right away with zero mandatory sign-up, and connect Google Drive or your local engine whenever needed."}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/studio"
                  className="epoch-btn-primary inline-flex items-center gap-2 no-underline"
                >
                  <span>{isId ? "Masuk ke Studio" : "Enter Studio"}</span>
                  <span aria-hidden="true">-&gt;</span>
                </Link>
                <Link
                  href="/companion"
                  className="epoch-btn-secondary inline-flex items-center no-underline"
                >
                  {isId ? "Setup Companion" : "Companion Setup"}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-subtle py-6 text-[12px] text-ink-muted">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <span>Epoch BYOC AI &amp; Data Science Studio</span>
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5">
            <Link href="/studio" className="text-ink-secondary no-underline hover:text-ink">
              Studio
            </Link>
            <Link href="/kurikulum" className="text-ink-secondary no-underline hover:text-ink">
              {dict.nav.curriculum}
            </Link>
            <Link href="/companion" className="text-ink-secondary no-underline hover:text-ink">
              Companion App
            </Link>
            <Link href="/profile" className="text-ink-secondary no-underline hover:text-ink">
              {isId ? "Profil" : "Profile"}
            </Link>
            <Link href="/privacy" className="text-ink-secondary no-underline hover:text-ink">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-ink-secondary no-underline hover:text-ink">
              Terms of Service
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
};
