"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { IOAI_SYLLABUS_2027, IOAI_SYLLABUS_SECTIONS } from "@/data/ioai/syllabus-2027";
import {
  loadIoaiLocalState,
  saveSyllabus2027Progress,
  type Syllabus2027ProgressMap,
} from "@/lib/ioaiProgress";
import { CheckMark } from "@/lib/icons";

type QuickFilter = "all" | "new2027" | "ekka" | "incomplete";

/** Interactive readiness checklist for all 5 official IOAI 2027 syllabus sections. */
export const SyllabusTrackerWorkspace: React.FC = () => {
  const [progress, setProgress] = useState<Syllabus2027ProgressMap>({});
  const [filter, setFilter] = useState<QuickFilter>("all");
  const [sectionFilter, setSectionFilter] = useState<number | "all">("all");

  useEffect(() => {
    setProgress(loadIoaiLocalState().syllabus2027Progress);
  }, []);

  const toggle = (itemId: string, field: "theoryDone" | "practiceDone") => {
    const prev = progress[itemId] ?? { theoryDone: false, practiceDone: false };
    const next: Syllabus2027ProgressMap = {
      ...progress,
      [itemId]: { ...prev, [field]: !prev[field] },
    };
    setProgress(next);
    saveSyllabus2027Progress(next);
  };

  const stats = useMemo(() => {
    let totalChecks = 0;
    let doneChecks = 0;
    let tTotal = 0;
    let tDone = 0;
    let pTotal = 0;
    let pDone = 0;
    let eTotal = 0;
    let eDone = 0;

    for (const item of IOAI_SYLLABUS_2027) {
      const state = progress[item.id] ?? { theoryDone: false, practiceDone: false };
      const needT = item.requirementType === "Teori" || item.requirementType === "Keduanya";
      const needP = item.requirementType === "Praktik" || item.requirementType === "Keduanya";

      if (needT) {
        tTotal++;
        totalChecks++;
        if (state.theoryDone) {
          tDone++;
          doneChecks++;
        }
        if (item.isEkkaPriority) {
          eTotal++;
          if (state.theoryDone) eDone++;
        }
      }
      if (needP) {
        pTotal++;
        totalChecks++;
        if (state.practiceDone) {
          pDone++;
          doneChecks++;
        }
        if (item.isEkkaPriority) {
          eTotal++;
          if (state.practiceDone) eDone++;
        }
      }
    }

    const pct = (d: number, t: number) => (t > 0 ? Math.round((d / t) * 100) : 0);
    return {
      totalPct: pct(doneChecks, totalChecks),
      theoryPct: pct(tDone, tTotal),
      practicePct: pct(pDone, pTotal),
      ekkaPct: pct(eDone, eTotal),
      doneChecks,
      totalChecks,
    };
  }, [progress]);

  const filtered = useMemo(() => {
    return IOAI_SYLLABUS_2027.filter((item) => {
      if (sectionFilter !== "all" && item.sectionNumber !== sectionFilter) return false;
      if (filter === "new2027" && !item.isNewIn2027) return false;
      if (filter === "ekka" && !item.isEkkaPriority) return false;
      if (filter === "incomplete") {
        const st = progress[item.id] ?? { theoryDone: false, practiceDone: false };
        const needT = item.requirementType !== "Praktik";
        const needP = item.requirementType !== "Teori";
        if ((!needT || st.theoryDone) && (!needP || st.practiceDone)) return false;
      }
      return true;
    });
  }, [filter, sectionFilter, progress]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 space-y-6">
      <header className="flex flex-col gap-4 border-b border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-1.5">
          <p className="epoch-meta-tag text-forest-ink">Resmi ioai.toki.id/silabus.html</p>
          <h1 className="text-[34px] font-normal sm:text-[42px]">Tracker Silabus IOAI 2027</h1>
          <p className="text-[15px] text-ink-secondary">
            Pantau penguasaan teori dan praktik secara terpisah di kelima bagian silabus nasional hingga RL dan Audio.
          </p>
        </div>

        <nav aria-label="Sub-menu Jalur IOAI" className="flex flex-wrap gap-2">
          <Link
            href="/ioai"
            className="epoch-btn-secondary inline-flex items-center px-4 py-2 text-[13px] no-underline"
          >
            Modul Resmi (1-5)
          </Link>
          <Link
            href="/ioai/silabus"
            className="epoch-btn-primary inline-flex items-center px-4 py-2 text-[13px] no-underline"
          >
            Silabus 2027
          </Link>
          <Link
            href="/arena/ioai"
            className="epoch-btn-secondary inline-flex items-center px-4 py-2 text-[13px] no-underline"
          >
            Arsip Soal EKKA &amp; IOAI
          </Link>
        </nav>
      </header>

      {/* Big Serif Readiness Stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: "Kesiapan Total", value: `${stats.totalPct}%`, note: `${stats.doneChecks}/${stats.totalChecks} target` },
          { label: "Teori", value: `${stats.theoryPct}%`, note: "Konsep & matematika" },
          { label: "Praktik", value: `${stats.practicePct}%`, note: "Kode & pemodelan" },
          { label: "Kesiapan EKKA", value: `${stats.ekkaPct}%`, note: "Prioritas Tahap 1-2" },
        ].map((card) => (
          <div key={card.label} className="epoch-card space-y-1">
            <p className="epoch-meta-tag text-ink-muted">{card.label}</p>
            <p className="font-serif-num text-[34px] leading-none text-ink">{card.value}</p>
            <p className="text-[12px] text-ink-secondary">{card.note}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["all", "Semua"],
              ["new2027", "Khusus Baru di 2027"],
              ["ekka", "Fokus EKKA (Tahap 1-2)"],
              ["incomplete", "Belum Selesai"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`min-h-[38px] rounded-[10px] border px-3 text-[12px] font-medium ${
                filter === id
                  ? "border-accent-border bg-accent text-white"
                  : "border-subtle bg-surface text-ink-secondary hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSectionFilter("all")}
            className={`min-h-[36px] rounded-[8px] border px-2.5 font-mono text-[11px] ${
              sectionFilter === "all"
                ? "border-forest-ink bg-forest text-white"
                : "border-subtle bg-surface text-ink-secondary hover:text-ink"
            }`}
          >
            Semua Bagian
          </button>
          {IOAI_SYLLABUS_SECTIONS.map((s) => (
            <button
              key={s.number}
              type="button"
              onClick={() => setSectionFilter(s.number)}
              className={`min-h-[36px] rounded-[8px] border px-2.5 font-mono text-[11px] ${
                sectionFilter === s.number
                  ? "border-forest-ink bg-forest text-white"
                  : "border-subtle bg-surface text-ink-secondary hover:text-ink"
              }`}
            >
              Bag. {s.number}
            </button>
          ))}
        </div>
      </div>

      {/* Checklist Rows */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="epoch-card text-[14px] text-ink-secondary">
            Tidak ada topik yang cocok dengan filter aktif. Pilih filter Semua untuk melihat seluruh silabus 2027.
          </div>
        ) : (
          filtered.map((item) => {
            const st = progress[item.id] ?? { theoryDone: false, practiceDone: false };
            const needT = item.requirementType === "Teori" || item.requirementType === "Keduanya";
            const needP = item.requirementType === "Praktik" || item.requirementType === "Keduanya";

            return (
              <div
                key={item.id}
                className="epoch-card flex flex-col gap-4 md:flex-row md:items-start md:justify-between"
              >
                <div className="space-y-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-ink-muted">
                      Bagian {item.sectionNumber}
                    </span>
                    <span className="rounded-[6px] border border-subtle bg-canvas px-2 py-0.5 text-[11px] text-ink-secondary">
                      {item.requirementType}
                    </span>
                    {item.isNewIn2027 && (
                      <span className="rounded-[6px] border border-accent-border bg-canvas px-2 py-0.5 text-[11px] font-medium text-accent-ink">
                        Baru 2027
                      </span>
                    )}
                    {item.isEkkaPriority && (
                      <span className="rounded-[6px] border border-forest-ink/40 bg-canvas px-2 py-0.5 text-[11px] text-forest-ink">
                        Fokus EKKA
                      </span>
                    )}
                  </div>

                  <h2 className="font-serif text-[21px] font-normal text-ink">
                    {item.topicTitle}
                  </h2>

                  <ul className="list-disc pl-5 text-[13px] text-ink-secondary space-y-0.5">
                    {item.subtopics.map((sub) => (
                      <li key={sub}>{sub}</li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-3 pt-1 text-[12px]">
                    {item.linkedEpochLessonIds[0] && (
                      <Link
                        href={`/epoch/${item.linkedEpochLessonIds[0]}`}
                        className="font-medium text-accent-ink no-underline hover:underline"
                      >
                        Materi Epoch
                      </Link>
                    )}
                    {item.linkedIoaiModuleRef && (
                      <Link
                        href="/ioai"
                        className="text-ink-secondary no-underline hover:text-ink hover:underline"
                      >
                        {item.linkedIoaiModuleRef} IOAI
                      </Link>
                    )}
                    {item.linkedLabIds[0] && (
                      <Link
                        href={`/labs?sim=${encodeURIComponent(item.linkedLabIds[0])}`}
                        className="text-forest-ink no-underline hover:underline"
                      >
                        Lab Visual
                      </Link>
                    )}
                    {item.linkedInfermlVideoIds[0] && (
                      <a
                        href={`https://www.youtube.com/watch?v=${item.linkedInfermlVideoIds[0]}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-ink-secondary no-underline hover:text-ink hover:underline"
                      >
                        Video InferML
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 flex-row gap-3 md:flex-col md:items-end">
                  {needT && (
                    <button
                      type="button"
                      onClick={() => toggle(item.id, "theoryDone")}
                      aria-pressed={st.theoryDone}
                      className={`inline-flex min-h-[42px] min-w-[118px] items-center gap-2 rounded-[10px] border px-3.5 text-[12px] font-medium ${
                        st.theoryDone
                          ? "border-forest-ink bg-forest text-white"
                          : "border-subtle bg-canvas text-ink hover:border-ink-muted"
                      }`}
                    >
                      <span className="flex h-4 w-4 items-center justify-center rounded border border-current/40">
                        {st.theoryDone && <CheckMark className="h-3 w-3" />}
                      </span>
                      <span>Teori</span>
                    </button>
                  )}
                  {needP && (
                    <button
                      type="button"
                      onClick={() => toggle(item.id, "practiceDone")}
                      aria-pressed={st.practiceDone}
                      className={`inline-flex min-h-[42px] min-w-[118px] items-center gap-2 rounded-[10px] border px-3.5 text-[12px] font-medium ${
                        st.practiceDone
                          ? "border-accent-border bg-accent text-white"
                          : "border-subtle bg-canvas text-ink hover:border-ink-muted"
                      }`}
                    >
                      <span className="flex h-4 w-4 items-center justify-center rounded border border-current/40">
                        {st.practiceDone && <CheckMark className="h-3 w-3" />}
                      </span>
                      <span>Praktik</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
