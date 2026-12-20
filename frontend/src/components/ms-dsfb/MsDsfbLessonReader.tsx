"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MS_DSFB_MANIFEST,
  MS_DSFB_NOTEBOOKS,
  getMsDsfbDatasetBySlug,
  getMsDsfbQuizById,
  type MsDsfbLessonMeta,
} from "@/data/ms-dsfb";
import { MarkdownMath } from "@/components/reading/MarkdownMath";
import { MsDsfbQuizCard } from "@/components/ms-dsfb/MsDsfbQuizCard";
import { loadMsDsfbProgress, toggleMsDsfbLessonComplete } from "@/lib/msDsfbProgress";
import { copyMsDsfbNotebookToStudio } from "@/lib/msDsfbNotebookActions";

interface MsDsfbLessonReaderProps {
  lesson: MsDsfbLessonMeta;
  markdown: string;
}

export const MsDsfbLessonReader: React.FC<MsDsfbLessonReaderProps> = ({ lesson, markdown }) => {
  const router = useRouter();
  const [completed, setCompleted] = useState(false);
  const [copyingId, setCopyingId] = useState<string | null>(null);

  useEffect(() => {
    const prog = loadMsDsfbProgress();
    setCompleted(prog.completedLessons.includes(lesson.id));
  }, [lesson.id]);

  const preQuiz = getMsDsfbQuizById(lesson.preQuizId);
  const postQuiz = getMsDsfbQuizById(lesson.postQuizId);
  const linkedNotebooks = MS_DSFB_NOTEBOOKS.filter((n) => lesson.linkedNotebookIds.includes(n.id));

  const idx = MS_DSFB_MANIFEST.lessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = idx > 0 ? MS_DSFB_MANIFEST.lessons[idx - 1] : null;
  const nextLesson = idx < MS_DSFB_MANIFEST.lessons.length - 1 ? MS_DSFB_MANIFEST.lessons[idx + 1] : null;

  const handleToggleDone = () => {
    const next = toggleMsDsfbLessonComplete(lesson.id);
    setCompleted(next.completedLessons.includes(lesson.id));
  };

  const handleCopyNotebook = async (nbId: string) => {
    const meta = MS_DSFB_NOTEBOOKS.find((n) => n.id === nbId);
    if (!meta) return;
    setCopyingId(nbId);
    try {
      const created = await copyMsDsfbNotebookToStudio(meta);
      router.push(`/notebooks/${encodeURIComponent(created.id)}`);
    } finally {
      setCopyingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-6 sm:px-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main Editorial Reading Column */}
        <article className="lg:col-span-9 space-y-6">
          <header className="border-b border-subtle pb-5 space-y-3">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-ink-muted">
              <Link href="/ms-dsfb" className="text-forest-ink no-underline hover:underline">
                MS-DSFB
              </Link>
              <span>/</span>
              <span>{lesson.sectionTitle}</span>
              <span>/</span>
              <span>{lesson.weekRange}</span>
            </div>

            <h1 className="font-serif text-[34px] font-normal leading-tight text-ink sm:text-[42px]">
              {String(lesson.lessonNumber).padStart(2, "0")}. {lesson.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="rounded-full border border-subtle bg-surface px-3 py-1 font-mono text-[11px] text-ink-muted">
                ~{lesson.estimatedMinutes} menit baca
              </span>
              <a
                href={lesson.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[11px] text-accent-ink hover:underline"
              >
                Sumber GitHub Microsoft
              </a>
              <button
                type="button"
                onClick={handleToggleDone}
                className={`ml-auto min-h-[36px] rounded-[10px] border px-4 text-[12px] font-medium transition-colors ${
                  completed
                    ? "border-forest-border bg-forest-soft text-forest-ink"
                    : "border-subtle bg-surface text-ink hover:border-forest-ink"
                }`}
              >
                {completed ? "Selesai Dipelajari" : "Tandai Selesai"}
              </button>
            </div>
          </header>

          {/* Optional YouTube Video Embeds */}
          {lesson.youtubeIds && lesson.youtubeIds.length > 0 && (
            <div className="space-y-4">
              {lesson.youtubeIds.map((ytId) => (
                <div
                  key={ytId}
                  className="aspect-video w-full overflow-hidden rounded-[14px] border border-subtle bg-black"
                >
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${ytId}`}
                    title={`Video pelajaran ${lesson.title}`}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ))}
            </div>
          )}

          {/* Pre-Lecture Quiz (Collapsed by default) */}
          {preQuiz && (
            <div id="quiz">
              <MsDsfbQuizCard quiz={preQuiz} defaultOpen={false} />
            </div>
          )}

          {/* Main Docsify Lesson Content */}
          <div className="rounded-[16px] border border-subtle bg-surface-elevated p-6 sm:p-8 text-[15px] leading-relaxed text-ink">
            <MarkdownMath content={markdown} />
          </div>

          {/* Linked Notebooks CTA Block */}
          {linkedNotebooks.length > 0 && (
            <section className="rounded-[14px] border border-subtle bg-surface p-5 space-y-3">
              <h2 className="font-serif text-[22px] font-normal text-ink">
                Notebook Praktik &amp; Solusi
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {linkedNotebooks.map((nb) => (
                  <div
                    key={nb.id}
                    className="flex flex-col justify-between gap-3 rounded-[12px] border border-subtle bg-canvas p-4"
                  >
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-forest-ink">
                        {nb.isSolution ? "Solution" : nb.isAssignment ? "Assignment" : "Starter"} · {nb.cellCount} sel
                      </span>
                      <h3 className="mt-1 text-[14px] font-semibold text-ink">{nb.title}</h3>
                      {nb.datasets.length > 0 && (
                        <p className="mt-1 font-mono text-[11px] text-ink-muted">
                          Dataset: {nb.datasets.map((d) => getMsDsfbDatasetBySlug(d)?.filename || d).join(", ")}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={copyingId === nb.id}
                      onClick={() => void handleCopyNotebook(nb.id)}
                      className="epoch-btn-primary min-h-[38px] w-full text-[12px] disabled:opacity-50"
                    >
                      {copyingId === nb.id ? "Menyalin..." : "Copy & Edit ke My Notebooks"}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Post-Lecture Quiz */}
          {postQuiz && <MsDsfbQuizCard quiz={postQuiz} defaultOpen={true} />}

          {/* Next / Prev Navigation */}
          <nav
            aria-label="Navigasi pelajaran"
            className="flex flex-col gap-3 border-t border-subtle pt-5 sm:flex-row sm:items-center sm:justify-between"
          >
            {prevLesson ? (
              <Link
                href={`/ms-dsfb/lesson/${prevLesson.id}`}
                className="epoch-btn-secondary inline-flex min-h-[42px] items-center px-4 text-[13px] no-underline"
              >
                &larr; {String(prevLesson.lessonNumber).padStart(2, "0")}. {prevLesson.title}
              </Link>
            ) : (
              <span />
            )}
            {nextLesson ? (
              <Link
                href={`/ms-dsfb/lesson/${nextLesson.id}`}
                className="epoch-btn-primary inline-flex min-h-[42px] items-center px-5 text-[13px] no-underline"
              >
                Pelajaran Selanjutnya: {String(nextLesson.lessonNumber).padStart(2, "0")}. {nextLesson.title} &rarr;
              </Link>
            ) : (
              <Link
                href="/ms-dsfb/roadmap"
                className="epoch-btn-primary inline-flex min-h-[42px] items-center px-5 text-[13px] no-underline"
              >
                Selesai - Lihat Roadmap MS-DSFB
              </Link>
            )}
          </nav>
        </article>

        {/* Sticky Sidebar Lesson List */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="Daftar 20 Pelajaran MS-DSFB"
            className="rounded-[14px] border border-subtle bg-surface p-4 lg:sticky lg:top-16 lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto space-y-4"
          >
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                20 Pelajaran
              </p>
              <Link href="/ms-dsfb/roadmap" className="font-mono text-[10px] text-accent-ink hover:underline">
                Roadmap
              </Link>
            </div>
            {MS_DSFB_MANIFEST.sections.map((sec) => (
              <div key={sec.id} className="space-y-1">
                <p className="text-[12px] font-semibold text-ink">{sec.title}</p>
                <ul className="space-y-0.5 border-l border-subtle pl-2.5">
                  {sec.lessonIds.map((lid) => {
                    const meta = MS_DSFB_MANIFEST.lessons.find((l) => l.id === lid);
                    if (!meta) return null;
                    const active = lid === lesson.id;
                    return (
                      <li key={lid}>
                        <Link
                          href={`/ms-dsfb/lesson/${lid}`}
                          className={`block rounded px-2 py-1 text-[12px] no-underline transition-colors ${
                            active
                              ? "bg-surface-elevated font-medium text-accent-ink"
                              : "text-ink-secondary hover:text-ink"
                          }`}
                        >
                          {String(meta.lessonNumber).padStart(2, "0")}. {meta.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </aside>
      </div>
    </div>
  );
};
