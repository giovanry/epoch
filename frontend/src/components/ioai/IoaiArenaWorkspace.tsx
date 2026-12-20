"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IOAI_ARCHIVE_PROBLEMS, type IoaiArchiveProblem } from "@/data/ioai/archive-problems";
import { MarkdownMath } from "@/components/reading/MarkdownMath";
import {
  loadIoaiLocalState,
  saveArenaIoaiAttempts,
  type ArenaIoaiAttemptsMap,
} from "@/lib/ioaiProgress";
import { createStudioNotebook, makeCellId } from "@/lib/notebooksStore";

function formatTimer(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h > 0
    ? `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Dual-mode catalog and distraction-free practice room for official EKKA/IOAI tasks. */
export const IoaiArenaWorkspace: React.FC = () => {
  const router = useRouter();
  const [attempts, setAttempts] = useState<ArenaIoaiAttemptsMap>({});
  const [yearFilter, setYearFilter] = useState<number | "all">("all");
  const [eventFilter, setEventFilter] = useState<string>("all");
  const [kindFilter, setKindFilter] = useState<string>("all");
  const [sectionFilter, setSectionFilter] = useState<number | "all">("all");

  const [activeProblem, setActiveProblem] = useState<IoaiArchiveProblem | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [scratchpad, setScratchpad] = useState("");

  useEffect(() => {
    setAttempts(loadIoaiLocalState().arenaIoaiAttempts);
  }, []);

  useEffect(() => {
    if (!activeProblem || !timerRunning) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [activeProblem, timerRunning]);

  const filtered = useMemo(() => {
    return IOAI_ARCHIVE_PROBLEMS.filter((p) => {
      if (yearFilter !== "all" && p.year !== yearFilter) return false;
      if (eventFilter !== "all" && p.event !== eventFilter) return false;
      if (kindFilter !== "all" && p.kind !== kindFilter) return false;
      if (sectionFilter !== "all" && p.syllabusSection !== sectionFilter) return false;
      return true;
    });
  }, [yearFilter, eventFilter, kindFilter, sectionFilter]);

  const startPractice = (prob: IoaiArchiveProblem) => {
    setActiveProblem(prob);
    setElapsedSec(attempts[prob.id]?.timeSpentSec ?? 0);
    setTimerRunning(true);
    setShowSolution(false);
    setScratchpad("");
  };

  const recordStatus = (probId: string, status: "solved" | "review") => {
    const next: ArenaIoaiAttemptsMap = {
      ...attempts,
      [probId]: {
        status,
        timeSpentSec: elapsedSec,
        updatedAt: new Date().toISOString(),
      },
    };
    setAttempts(next);
    saveArenaIoaiAttempts(next);
    setTimerRunning(false);
  };

  const createStarterNotebook = async (prob: IoaiArchiveProblem) => {
    const code =
      prob.starterCode ||
      `# Starter Notebook: ${prob.title}\nimport numpy as np\nprint("Siap mengerjakan ${prob.title}")\n`;
    const next: ArenaIoaiAttemptsMap = {
      ...attempts,
      [prob.id]: {
        status: attempts[prob.id]?.status === "solved" ? "solved" : "in_progress",
        timeSpentSec: Math.max(attempts[prob.id]?.timeSpentSec ?? 0, elapsedSec),
        updatedAt: new Date().toISOString(),
      },
    };
    setAttempts(next);
    saveArenaIoaiAttempts(next);
    const created = await createStudioNotebook({
      title: `Starter: ${prob.title}`,
      description: prob.summary,
      category: "kompetisi",
      tags: ["ekka", "ioai", String(prob.year)],
      sourceLabel: `${prob.event} ${prob.year}`,
      sourceUrl: prob.officialUrl,
      cells: [
        { id: makeCellId(), kind: "markdown", content: `# ${prob.title}\n${prob.promptMarkdown}` },
        { id: makeCellId(), kind: "code", content: code },
      ],
    });
    router.push(`/notebooks/${encodeURIComponent(created.id)}`);
  };

  if (activeProblem) {
    const st = attempts[activeProblem.id]?.status;
    return (
      <div className="mx-auto max-w-[960px] px-4 py-6 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-subtle pb-4">
          <button
            type="button"
            onClick={() => {
              setTimerRunning(false);
              setActiveProblem(null);
            }}
            className="epoch-btn-secondary px-3.5 py-2 text-[12px]"
          >
            Kembali ke Katalog
          </button>

          <div className="flex items-center gap-2">
            <span className="rounded-[10px] border border-subtle bg-surface px-3 py-1.5 font-mono text-[14px] text-ink">
              {formatTimer(elapsedSec)}
            </span>
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="epoch-btn-secondary px-3 py-1.5 text-[12px]"
            >
              {timerRunning ? "Jeda" : "Lanjut"}
            </button>
          </div>
        </div>

        <article className="epoch-card space-y-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-ink-muted">
              <span className="text-forest-ink">
                {activeProblem.event} {activeProblem.year}
              </span>
              <span>Bagian {activeProblem.syllabusSection}</span>
              <span>{activeProblem.kind}</span>
              {activeProblem.metric && <span>Metrik: {activeProblem.metric}</span>}
              {st && (
                <span className="text-accent-ink font-medium">
                  Status: {st === "solved" ? "Selesai" : st === "review" ? "Perlu Ulang" : "Berjalan"}
                </span>
              )}
            </div>
            <h1 className="text-[28px] font-normal sm:text-[34px]">{activeProblem.title}</h1>
          </div>

          <MarkdownMath content={activeProblem.promptMarkdown} />

          <div className="flex flex-wrap gap-2 pt-2">
            {activeProblem.kind === "Pemrograman/Praktik" && (
              <button
                type="button"
                onClick={() => createStarterNotebook(activeProblem)}
                className="epoch-btn-primary text-[13px]"
              >
                Buat Starter Notebook
              </button>
            )}
            <a
              href={activeProblem.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="epoch-btn-secondary inline-flex items-center text-[13px] no-underline"
            >
              Buka Naskah Resmi
            </a>
            {activeProblem.solutionUrl && (
              <a
                href={activeProblem.solutionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="epoch-btn-ghost inline-flex items-center text-[13px] no-underline"
              >
                Slide Pembahasan Resmi
              </a>
            )}
          </div>

          {activeProblem.kind === "Teori/Esai" && (
            <div className="space-y-2 border-t border-subtle pt-4">
              <label
                htmlFor="ioai-scratchpad"
                className="block font-mono text-[11px] uppercase text-ink-muted"
              >
                Catatan Penyelesaian / Langkah Derivasi
              </label>
              <textarea
                id="ioai-scratchpad"
                rows={6}
                value={scratchpad}
                onChange={(e) => setScratchpad(e.target.value)}
                placeholder="Tuliskan langkah penalaran atau notasi LaTeX Anda di sini..."
                className="w-full rounded-[12px] border border-subtle bg-surface p-3.5 font-mono text-[13px] text-ink"
              />
            </div>
          )}

          <div className="space-y-3 border-t border-subtle pt-4">
            <button
              type="button"
              onClick={() => setShowSolution((s) => !s)}
              className="epoch-btn-secondary text-[13px]"
            >
              {showSolution ? "Sembunyikan Pembahasan Resmi" : "Tampilkan Pembahasan Resmi"}
            </button>

            {showSolution && (
              <div className="rounded-[12px] border border-subtle bg-canvas p-4 space-y-3">
                <p className="epoch-meta-tag text-forest-ink">Pembahasan &amp; Evaluasi Mandiri</p>
                <MarkdownMath content={activeProblem.officialSolutionMarkdown} />
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => recordStatus(activeProblem.id, "solved")}
                    className="epoch-btn-primary text-[12px]"
                  >
                    Paham Penuh
                  </button>
                  <button
                    type="button"
                    onClick={() => recordStatus(activeProblem.id, "review")}
                    className="epoch-btn-secondary text-[12px]"
                  >
                    Perlu Ulang
                  </button>
                </div>
              </div>
            )}
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 space-y-6">
      <header className="flex flex-col gap-4 border-b border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-1.5">
          <p className="epoch-meta-tag text-forest-ink">Katalog Arsip + Mode Latihan Aktif</p>
          <h1 className="text-[34px] font-normal sm:text-[42px]">Arsip Soal EKKA &amp; IOAI</h1>
          <p className="text-[15px] text-ink-secondary">
            Soal resmi dari ioai.toki.id/arsip-soal.html (EKKA 2025-2026, IOAI 2024-2026, serta olimpiade negara lain) lengkap dengan timer, pembahasan LaTeX, dan generator Starter Notebook.
          </p>
        </div>

        <nav aria-label="Sub-menu Jalur IOAI" className="flex flex-wrap gap-2">
          <Link href="/ioai" className="epoch-btn-secondary inline-flex items-center px-4 py-2 text-[13px] no-underline">
            Modul Resmi (1-5)
          </Link>
          <Link href="/ioai/silabus" className="epoch-btn-secondary inline-flex items-center px-4 py-2 text-[13px] no-underline">
            Silabus 2027
          </Link>
          <Link href="/arena" className="epoch-btn-secondary inline-flex items-center px-4 py-2 text-[13px] no-underline">
            Arena &amp; 100 NumPy
          </Link>
        </nav>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <select
          aria-label="Filter tahun"
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value === "all" ? "all" : Number(e.target.value))}
          className="min-h-[42px] rounded-[10px] border border-subtle bg-surface px-3 text-[13px] text-ink"
        >
          <option value="all">Semua Tahun</option>
          <option value="2026">2026</option>
          <option value="2025">2025</option>
          <option value="2024">2024</option>
        </select>

        <select
          aria-label="Filter ajang"
          value={eventFilter}
          onChange={(e) => setEventFilter(e.target.value)}
          className="min-h-[42px] rounded-[10px] border border-subtle bg-surface px-3 text-[13px] text-ink"
        >
          <option value="all">Semua Ajang</option>
          <option value="EKKA">EKKA</option>
          <option value="IOAI">IOAI</option>
          <option value="Internasional">Internasional</option>
        </select>

        <select
          aria-label="Filter jenis soal"
          value={kindFilter}
          onChange={(e) => setKindFilter(e.target.value)}
          className="min-h-[42px] rounded-[10px] border border-subtle bg-surface px-3 text-[13px] text-ink"
        >
          <option value="all">Semua Jenis</option>
          <option value="Teori/Esai">Teori/Esai</option>
          <option value="Pemrograman/Praktik">Pemrograman/Praktik</option>
        </select>

        <select
          aria-label="Filter bagian silabus"
          value={sectionFilter}
          onChange={(e) => setSectionFilter(e.target.value === "all" ? "all" : Number(e.target.value))}
          className="min-h-[42px] rounded-[10px] border border-subtle bg-surface px-3 text-[13px] text-ink"
        >
          <option value="all">Semua Bagian Silabus</option>
          <option value="1">Bagian 1 (ML &amp; Tools)</option>
          <option value="2">Bagian 2 (Deep Learning)</option>
          <option value="3">Bagian 3 (Vision)</option>
          <option value="4">Bagian 4 (NLP &amp; Audio)</option>
          <option value="5">Bagian 5 (RL)</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((prob) => {
          const st = attempts[prob.id]?.status;
          return (
            <article key={prob.id} className="epoch-card flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="text-forest-ink">
                    {prob.event} {prob.year} · Bag. {prob.syllabusSection}
                  </span>
                  <span
                    className={
                      st === "solved"
                        ? "text-forest-ink font-medium"
                        : st === "review"
                        ? "text-accent-ink font-medium"
                        : "text-ink-muted"
                    }
                  >
                    {st === "solved" ? "Selesai" : st === "review" ? "Perlu Ulang" : "Belum Dicoba"}
                  </span>
                </div>
                <h2 className="font-serif text-[21px] font-normal leading-snug text-ink">
                  {prob.title}
                </h2>
                <p className="text-[13px] text-ink-secondary">{prob.summary}</p>
                <p className="font-mono text-[11px] text-ink-muted">
                  {prob.kind}
                  {prob.metric ? ` · ${prob.metric}` : ""}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-subtle pt-3">
                <button
                  type="button"
                  onClick={() => startPractice(prob)}
                  className="epoch-btn-primary flex-1 px-3 py-2 text-[12px]"
                >
                  Mulai Latihan
                </button>
                <a
                  href={prob.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="epoch-btn-secondary inline-flex items-center px-3 py-2 text-[12px] no-underline"
                >
                  Sumber
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
