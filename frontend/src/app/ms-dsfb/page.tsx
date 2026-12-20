"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MS_DSFB_MANIFEST } from "@/data/ms-dsfb";
import { loadMsDsfbProgress, type MsDsfbProgressState } from "@/lib/msDsfbProgress";

export default function MsDsfbOverviewPage() {
  const [progress, setProgress] = useState<MsDsfbProgressState>({
    completedLessons: [],
    quizScores: {},
    roadmapStates: {},
  });

  useEffect(() => {
    setProgress(loadMsDsfbProgress());
    const onUpdate = () => setProgress(loadMsDsfbProgress());
    window.addEventListener("epoch-ms-dsfb-progress-updated", onUpdate);
    return () => window.removeEventListener("epoch-ms-dsfb-progress-updated", onUpdate);
  }, []);

  const doneCount = progress.completedLessons.length;
  const totalLessons = MS_DSFB_MANIFEST.lessons.length;
  const quizDoneCount = Object.keys(progress.quizScores).length;
  const pct = Math.round((doneCount / Math.max(1, totalLessons)) * 100);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 space-y-8">
      <header className="flex flex-col gap-4 border-b border-subtle pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-2">
          <p className="epoch-meta-tag text-forest-ink">Microsoft Curriculum · 10 Minggu</p>
          <h1 className="font-serif text-[36px] font-normal sm:text-[44px] text-ink">
            Data Science For Beginners
          </h1>
          <p className="text-[15px] leading-relaxed text-ink-secondary">
            Kurikulum 20 pelajaran dari Microsoft yang terintegrasi penuh dengan kuis interaktif, roadmap bercabang, 5 skrip contoh pemula, 25 notebook praktik, dan 12 dataset CSV siap pakai di Notebook Studio.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link href="/ms-dsfb/roadmap" className="epoch-btn-secondary inline-flex min-h-[42px] items-center px-4 text-[13px] no-underline">
            Buka Roadmap
          </Link>
          <Link href="/ms-dsfb/lesson/01-defining-data-science" className="epoch-btn-primary inline-flex min-h-[42px] items-center px-5 text-[13px] no-underline">
            Mulai Pelajaran 01
          </Link>
        </div>
      </header>

      {/* Metrics Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-[14px] border border-subtle bg-surface p-5">
          <p className="epoch-meta-tag text-ink-muted">Progres Pelajaran</p>
          <p className="mt-1 font-serif text-[34px] font-normal text-ink">
            {doneCount} / {totalLessons}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-canvas">
            <div className="h-full bg-accent transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="rounded-[14px] border border-subtle bg-surface p-5">
          <p className="epoch-meta-tag text-ink-muted">Kuis Selesai</p>
          <p className="mt-1 font-serif text-[34px] font-normal text-ink">
            {quizDoneCount} / {MS_DSFB_MANIFEST.quizzesCount}
          </p>
          <p className="mt-1 font-mono text-[11px] text-ink-muted">Pre &amp; Post Lecture</p>
        </div>

        <Link href="/ms-dsfb/notebooks" className="rounded-[14px] border border-subtle bg-surface p-5 no-underline transition-colors hover:border-strong">
          <p className="epoch-meta-tag text-ink-muted">Koleksi Notebook</p>
          <p className="mt-1 font-serif text-[34px] font-normal text-ink">
            {MS_DSFB_MANIFEST.notebooksCount}
          </p>
          <p className="mt-1 font-mono text-[11px] text-accent-ink">Starter &amp; Solution &rarr;</p>
        </Link>

        <Link href="/ms-dsfb/examples" className="rounded-[14px] border border-subtle bg-surface p-5 no-underline transition-colors hover:border-strong">
          <p className="epoch-meta-tag text-ink-muted">Contoh &amp; Dataset</p>
          <p className="mt-1 font-serif text-[34px] font-normal text-ink">
            {MS_DSFB_MANIFEST.examplesCount} / {MS_DSFB_MANIFEST.datasetsCount}
          </p>
          <p className="mt-1 font-mono text-[11px] text-forest-ink">5 Skrip &amp; 12 CSV &rarr;</p>
        </Link>
      </section>

      {/* Sections Breakdown */}
      <section className="space-y-5">
        {MS_DSFB_MANIFEST.sections.map((sec) => {
          const secLessons = sec.lessonIds
            .map((id) => MS_DSFB_MANIFEST.lessons.find((l) => l.id === id))
            .filter(Boolean);
          return (
            <div key={sec.id} className="rounded-[16px] border border-subtle bg-surface p-5 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-subtle pb-3">
                <h2 className="font-serif text-[24px] font-normal text-ink">{sec.title}</h2>
                <span className="font-mono text-[11px] text-ink-muted">
                  {secLessons.length} pelajaran
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
                {secLessons.map((les) => {
                  if (!les) return null;
                  const isDone = progress.completedLessons.includes(les.id);
                  return (
                    <Link
                      key={les.id}
                      href={`/ms-dsfb/lesson/${les.id}`}
                      className="flex flex-col justify-between rounded-[12px] border border-subtle bg-canvas p-4 no-underline transition-colors hover:border-strong hover:bg-surface-elevated"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-ink-muted">
                          <span>{les.weekRange}</span>
                          {isDone && (
                            <span className="font-semibold text-forest-ink">Selesai</span>
                          )}
                        </div>
                        <h3 className="mt-1.5 font-serif text-[16px] font-normal text-ink leading-snug">
                          {String(les.lessonNumber).padStart(2, "0")}. {les.title}
                        </h3>
                      </div>
                      <div className="mt-3 flex items-center justify-between font-mono text-[10px] text-ink-muted">
                        <span>~{les.estimatedMinutes} mnt</span>
                        <span>{les.linkedNotebookIds.length} nb</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
