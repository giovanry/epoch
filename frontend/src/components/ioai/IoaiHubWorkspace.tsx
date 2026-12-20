"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import { IOAI_MODULES, type IoaiChapter } from "@/data/ioai";
import {
  loadIoaiLocalState,
  saveIoaiModuleProgress,
  type IoaiModuleProgressMap,
} from "@/lib/ioaiProgress";
import { createStudioNotebook, makeCellId } from "@/lib/notebooksStore";
import { CheckMark } from "@/lib/icons";

function slugifyHeading(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 52) || "subbab"
  );
}

function extractTextFromChildren(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractTextFromChildren).join("");
  if (React.isValidElement(node) && node.props?.children) {
    return extractTextFromChildren(node.props.children);
  }
  return "";
}

interface IoaiHubWorkspaceProps {
  initialModuleId?: string;
  initialChapterSlug?: string;
}

/** 3-column Warm Editorial Module Reader for official IA TOKI modules split by chapter. */
export const IoaiHubWorkspace: React.FC<IoaiHubWorkspaceProps> = ({
  initialModuleId,
  initialChapterSlug,
}) => {
  const router = useRouter();
  const [progress, setProgress] = useState<IoaiModuleProgressMap>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeHeadingSlug, setActiveHeadingSlug] = useState<string>("");

  const activeMod = useMemo(
    () => IOAI_MODULES.find((m) => m.moduleId === initialModuleId) ?? IOAI_MODULES[0],
    [initialModuleId]
  );

  const activeChapterIndex = useMemo(() => {
    if (!activeMod) return 0;
    const idx = initialChapterSlug
      ? activeMod.chapters.findIndex((c) => c.slug === initialChapterSlug)
      : 0;
    return idx >= 0 ? idx : 0;
  }, [activeMod, initialChapterSlug]);

  const activeChapter: IoaiChapter | undefined = activeMod?.chapters[activeChapterIndex];

  // Flatten all module chapters for cross-chapter Prev/Next navigation.
  const flatChapters = useMemo(
    () =>
      IOAI_MODULES.flatMap((mod) =>
        mod.chapters.map((ch) => ({
          moduleId: mod.moduleId,
          moduleTitle: mod.title,
          slug: ch.slug,
          title: ch.title,
          chapterNumber: ch.chapterNumber,
        }))
      ),
    []
  );

  const flatIndex = flatChapters.findIndex(
    (c) => c.moduleId === activeMod?.moduleId && c.slug === activeChapter?.slug
  );
  const prevChapter = flatIndex > 0 ? flatChapters[flatIndex - 1] : null;
  const nextChapter =
    flatIndex >= 0 && flatIndex < flatChapters.length - 1 ? flatChapters[flatIndex + 1] : null;

  useEffect(() => {
    setProgress(loadIoaiLocalState().ioaiModuleProgress);
  }, []);

  useEffect(() => {
    if (!activeChapter || activeChapter.headings.length === 0) return;
    setActiveHeadingSlug(activeChapter.headings[0].slug);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveHeadingSlug(visible[0].target.id);
        }
      },
      { rootMargin: "-80px 0px -65% 0px", threshold: 0.05 }
    );

    const timer = window.setTimeout(() => {
      for (const h of activeChapter.headings) {
        const el = document.getElementById(h.slug);
        if (el) observer.observe(el);
      }
    }, 120);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [activeChapter]);

  const completedSet = useMemo(
    () => new Set(progress[activeMod?.moduleId || ""]?.completedSections ?? []),
    [progress, activeMod]
  );

  const isChapterDone = Boolean(activeChapter && completedSet.has(activeChapter.slug));

  const toggleChapterComplete = (modId: string, slug: string) => {
    const prev = progress[modId]?.completedSections ?? [];
    const set = new Set(prev);
    if (set.has(slug)) set.delete(slug);
    else set.add(slug);
    const next: IoaiModuleProgressMap = {
      ...progress,
      [modId]: {
        completedSections: Array.from(set),
        lastReadAt: new Date().toISOString(),
      },
    };
    setProgress(next);
    saveIoaiModuleProgress(next);
  };

  const openCodeInNotebook = async (code: string) => {
    const chTitle = activeChapter?.title || "Modul IOAI";
    const modId = activeMod?.moduleId || "modul-1";
    const chSlug = activeChapter?.slug || "00-pengantar";
    const created = await createStudioNotebook({
      title: `${chTitle} (Kode)`,
      description: `Potongan kode dari ${activeMod?.title || "Modul IOAI"}`,
      category: "ioai",
      tags: ["ioai", modId],
      sourceLabel: `${activeMod?.title || "Modul IOAI"} - ${chTitle}`,
      sourceUrl: `/ioai/modul/${modId}/${chSlug}`,
      cells: [
        { id: makeCellId(), kind: "markdown", content: `## ${chTitle}` },
        { id: makeCellId(), kind: "code", content: code },
      ],
    });
    router.push(`/notebooks/${encodeURIComponent(created.id)}`);
  };

  const copySnippet = async (key: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Clipboard may be unavailable outside HTTPS.
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-6">
      <header className="flex flex-col gap-4 border-b border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-1">
          <p className="epoch-meta-tag text-forest-ink">
            Tim Pembina IOAI Indonesia · Edisi {activeMod?.edition || "Juli 2025"}
          </p>
          <p className="text-[14px] text-ink-secondary">
            {activeMod?.title} ({activeMod?.stage})
          </p>
        </div>

        <nav aria-label="Sub-menu Jalur IOAI" className="flex flex-wrap gap-2">
          <Link
            href="/ioai"
            className="epoch-btn-primary inline-flex items-center px-3.5 py-2 text-[12px] no-underline"
          >
            Modul Resmi (1-5)
          </Link>
          <Link
            href="/ioai/silabus"
            className="epoch-btn-secondary inline-flex items-center px-3.5 py-2 text-[12px] no-underline"
          >
            Silabus 2027
          </Link>
          <Link
            href="/arena/ioai"
            className="epoch-btn-secondary inline-flex items-center px-3.5 py-2 text-[12px] no-underline"
          >
            Arsip Soal EKKA &amp; IOAI
          </Link>
        </nav>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Sidebar: Modules 1-5 & Chapter Tree from meta.json */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="Daftar Modul dan Bab IOAI"
            className="epoch-card p-4 space-y-4 lg:sticky lg:top-16 lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto"
          >
            {IOAI_MODULES.map((mod) => {
              const isCurrentMod = mod.moduleId === activeMod?.moduleId;
              const modDone = progress[mod.moduleId]?.completedSections.length ?? 0;
              return (
                <div key={mod.moduleId} className="space-y-1.5">
                  <Link
                    href={`/ioai/modul/${mod.moduleId}/${mod.chapters[0]?.slug || "00-pengantar"}`}
                    className={`flex items-baseline justify-between gap-2 text-[13px] font-medium no-underline ${
                      isCurrentMod ? "text-accent-ink" : "text-ink hover:text-accent-ink"
                    }`}
                  >
                    <span className="truncate">
                      Modul {mod.moduleNumber}:{" "}
                      {mod.title.replace(/^Modul \d+:\s*/, "")}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-ink-muted">
                      {modDone}/{mod.chapters.length}
                    </span>
                  </Link>

                  {isCurrentMod && (
                    <ul className="space-y-1 border-l border-subtle pl-3">
                      {mod.chapters.map((ch) => {
                        const isActiveCh = ch.slug === activeChapter?.slug;
                        const chDone = completedSet.has(ch.slug);
                        return (
                          <li key={ch.slug}>
                            <Link
                              href={`/ioai/modul/${mod.moduleId}/${ch.slug}`}
                              className={`flex items-start justify-between gap-2 rounded-[8px] px-2 py-1.5 text-[12px] leading-snug no-underline transition-colors ${
                                isActiveCh
                                  ? "bg-elevated font-medium text-ink"
                                  : "text-ink-secondary hover:bg-canvas hover:text-ink"
                              }`}
                            >
                              <span>
                                {ch.chapterNumber === 0 ? "Pengantar" : `${ch.chapterNumber}. ${ch.title}`}
                              </span>
                              {chDone && (
                                <CheckMark className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-ink" />
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}

            {activeMod && (
              <div className="border-t border-subtle pt-3">
                <a
                  href={activeMod.sourcePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[12px] font-medium text-ink-secondary no-underline hover:text-ink"
                >
                  Unduh PDF Asli (IA TOKI)
                </a>
              </div>
            )}
          </nav>
        </aside>

        {/* Center Column: Optimal 72ch Warm Editorial Reading Surface */}
        <article className="lg:col-span-6 min-w-0">
          {activeChapter ? (
            <div className="mx-auto max-w-[72ch] space-y-8">
              <div className="epoch-prose space-y-4 leading-[1.7] text-ink">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm, remarkMath]}
                  rehypePlugins={[rehypeKatex, rehypeHighlight]}
                  components={{
                    h1({ children, ...props }) {
                      return (
                        <h1
                          className="font-serif text-[32px] font-normal leading-tight text-ink sm:text-[38px] mb-4"
                          {...props}
                        >
                          {children}
                        </h1>
                      );
                    },
                    h2({ children, ...props }) {
                      const id = slugifyHeading(extractTextFromChildren(children));
                      return (
                        <h2
                          id={id}
                          className="scroll-mt-20 font-serif text-[25px] font-normal text-ink"
                          {...props}
                        >
                          {children}
                        </h2>
                      );
                    },
                    h3({ children, ...props }) {
                      const id = slugifyHeading(extractTextFromChildren(children));
                      return (
                        <h3
                          id={id}
                          className="scroll-mt-20 font-sans text-[19px] font-semibold text-ink"
                          {...props}
                        >
                          {children}
                        </h3>
                      );
                    },
                    pre({ children }) {
                      const codeText = extractTextFromChildren(children).replace(/\n$/, "");
                      const key = codeText.slice(0, 32);
                      return (
                        <div className="my-5 overflow-hidden rounded-[12px] border border-subtle bg-surface">
                          <div className="flex items-center justify-between gap-2 border-b border-subtle bg-canvas px-3.5 py-2 font-mono text-[11px] text-ink-muted">
                            <span>python</span>
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => void copySnippet(key, codeText)}
                                className="min-h-[28px] text-ink-secondary hover:text-ink"
                              >
                                {copiedKey === key ? "Tersalin" : "Salin Kode"}
                              </button>
                              <button
                                type="button"
                                onClick={() => openCodeInNotebook(codeText)}
                                className="min-h-[28px] font-medium text-accent-ink hover:underline"
                              >
                                Buka di Notebook
                              </button>
                            </div>
                          </div>
                          <pre className="m-0 overflow-x-auto border-0 bg-transparent p-4 font-mono text-[13px] leading-relaxed text-ink">
                            {children}
                          </pre>
                        </div>
                      );
                    },
                    code({ className, children, ...props }) {
                      const isInline = !className && !String(children).includes("\n");
                      if (isInline) {
                        return (
                          <code
                            className="rounded bg-surface px-1.5 py-0.5 font-mono text-[13px] text-ink"
                            {...props}
                          >
                            {children}
                          </code>
                        );
                      }
                      return (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    },
                  }}
                >
                  {activeChapter.contentMarkdown}
                </ReactMarkdown>
              </div>

              {/* Bottom Chapter Navigation */}
              <div className="flex flex-col gap-3 border-t border-subtle pt-6 sm:flex-row sm:items-center sm:justify-between">
                {prevChapter ? (
                  <Link
                    href={`/ioai/modul/${prevChapter.moduleId}/${prevChapter.slug}`}
                    className="epoch-btn-secondary inline-flex items-center justify-center gap-2 text-[13px] no-underline"
                  >
                    <span aria-hidden="true">&larr;</span>
                    <span>Bab Sebelumnya</span>
                  </Link>
                ) : (
                  <span />
                )}

                {nextChapter ? (
                  <Link
                    href={`/ioai/modul/${nextChapter.moduleId}/${nextChapter.slug}`}
                    className="epoch-btn-primary inline-flex items-center justify-center gap-2 text-[13px] no-underline"
                  >
                    <span>Bab Selanjutnya</span>
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                ) : (
                  <Link
                    href="/ioai/silabus"
                    className="epoch-btn-primary inline-flex items-center justify-center text-[13px] no-underline"
                  >
                    Lanjut ke Tracker Silabus 2027
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <p className="text-[14px] text-ink-muted">Bab tidak ditemukan.</p>
          )}
        </article>

        {/* Right Sidebar: Auto-TOC with Scroll Spy & Completion Toggle */}
        <aside className="lg:col-span-3">
          {activeMod && activeChapter && (
            <div className="epoch-card p-4 space-y-4 lg:sticky lg:top-16 lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto">
              <div className="space-y-2 border-b border-subtle pb-4">
                <p className="epoch-meta-tag text-ink-muted">
                  Estimasi ~{activeChapter.estimatedMinutes} menit baca
                </p>
                <button
                  type="button"
                  onClick={() => toggleChapterComplete(activeMod.moduleId, activeChapter.slug)}
                  aria-pressed={isChapterDone}
                  className={`w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-[10px] border px-3 text-[13px] font-medium transition-colors ${
                    isChapterDone
                      ? "border-forest-ink bg-forest text-white"
                      : "border-accent-border bg-canvas text-accent-ink hover:bg-surface"
                  }`}
                >
                  {isChapterDone && <CheckMark className="h-4 w-4" />}
                  <span>{isChapterDone ? "Bab Selesai Dibaca" : "Tandai Bab Selesai"}</span>
                </button>
              </div>

              <div className="space-y-2">
                <p className="epoch-meta-tag text-ink-muted">Di Halaman Ini</p>
                {activeChapter.headings.length === 0 ? (
                  <p className="text-[12px] text-ink-muted">Ringkasan bab tunggal.</p>
                ) : (
                  <ul className="space-y-1.5 text-[12px]">
                    {activeChapter.headings.slice(0, 28).map((h) => {
                      const active = activeHeadingSlug === h.slug;
                      return (
                        <li key={h.slug} className={h.level === 3 ? "pl-3" : ""}>
                          <a
                            href={`#${h.slug}`}
                            className={`block leading-snug no-underline transition-colors ${
                              active
                                ? "font-medium text-accent-ink"
                                : "text-ink-secondary hover:text-ink"
                            }`}
                          >
                            {h.title}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
