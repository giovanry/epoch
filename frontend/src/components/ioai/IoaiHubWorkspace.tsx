"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { IOAI_MODULES } from "@/data/ioai";
import {
  loadIoaiLocalState,
  saveIoaiModuleProgress,
  stagePendingNotebook,
  type IoaiModuleProgressMap,
} from "@/lib/ioaiProgress";
import { CheckMark } from "@/lib/icons";

/** Dedicated reader for official IA TOKI Modules 1-5 extracted to Indonesian Markdown + LaTeX. */
export const IoaiHubWorkspace: React.FC = () => {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(IOAI_MODULES[0]?.moduleId || "modul-1");
  const [progress, setProgress] = useState<IoaiModuleProgressMap>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setProgress(loadIoaiLocalState().ioaiModuleProgress);
  }, []);

  const activeMod = useMemo(
    () => IOAI_MODULES.find((m) => m.moduleId === selectedId) ?? IOAI_MODULES[0],
    [selectedId]
  );

  const completedSet = useMemo(
    () => new Set(progress[activeMod?.moduleId || ""]?.completedSections ?? []),
    [progress, activeMod]
  );

  const toggleSection = (sectionSlug: string) => {
    if (!activeMod) return;
    const prev = progress[activeMod.moduleId]?.completedSections ?? [];
    const set = new Set(prev);
    if (set.has(sectionSlug)) set.delete(sectionSlug);
    else set.add(sectionSlug);
    const next: IoaiModuleProgressMap = {
      ...progress,
      [activeMod.moduleId]: {
        completedSections: Array.from(set),
        lastReadAt: new Date().toISOString(),
      },
    };
    setProgress(next);
    saveIoaiModuleProgress(next);
  };

  const openCodeInNotebook = (code: string) => {
    stagePendingNotebook(
      `${activeMod?.title || "Modul IOAI"} (Snippet)`,
      code
    );
    router.push("/notebooks?tab=mine");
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

  const pct =
    activeMod && activeMod.sections.length > 0
      ? Math.round((completedSet.size / activeMod.sections.length) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 space-y-6">
      <header className="flex flex-col gap-4 border-b border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-1.5">
          <p className="epoch-meta-tag text-forest-ink">Jalur Kompetisi Nasional · IA TOKI</p>
          <h1 className="text-[34px] font-normal sm:text-[42px]">Jalur IOAI Indonesia</h1>
          <p className="text-[15px] text-ink-secondary">
            Lima modul resmi Tim Pembina IOAI Indonesia dalam format Markdown interaktif berbahasa Indonesia lengkap dengan persamaan LaTeX dan cuplikan kode Python.
          </p>
        </div>

        <nav aria-label="Sub-menu Jalur IOAI" className="flex flex-wrap gap-2">
          <Link
            href="/ioai"
            className="epoch-btn-primary inline-flex items-center px-4 py-2 text-[13px] no-underline"
          >
            Modul Resmi (1-5)
          </Link>
          <Link
            href="/ioai/silabus"
            className="epoch-btn-secondary inline-flex items-center px-4 py-2 text-[13px] no-underline"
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

      {/* Module Selector Row */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {IOAI_MODULES.map((mod) => {
          const active = mod.moduleId === activeMod?.moduleId;
          const done = progress[mod.moduleId]?.completedSections.length ?? 0;
          return (
            <button
              key={mod.moduleId}
              type="button"
              onClick={() => setSelectedId(mod.moduleId)}
              className={`rounded-[14px] border p-3.5 text-left transition-colors ${
                active
                  ? "border-accent-border bg-elevated"
                  : "border-subtle bg-surface hover:border-ink-muted"
              }`}
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span className={active ? "text-accent-ink font-semibold" : "text-forest-ink"}>
                  {mod.stage}
                </span>
                <span className="text-ink-muted">
                  {done}/{mod.sections.length} bab
                </span>
              </div>
              <p className="mt-1.5 font-serif text-[17px] leading-snug text-ink line-clamp-2">
                {mod.title.replace(/^Modul \d+:\s*/, "")}
              </p>
              <p className="mt-1 font-mono text-[10px] text-ink-muted">
                {mod.pageCount} hal · ~{mod.estimatedMinutes} mnt
              </p>
            </button>
          );
        })}
      </div>

      {activeMod && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* TOC + Reading Progress */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="epoch-card space-y-3 lg:sticky lg:top-16 max-h-[75vh] overflow-y-auto">
              <div className="flex items-center justify-between gap-2 border-b border-subtle pb-3">
                <div>
                  <p className="epoch-meta-tag text-ink-muted">Progres Baca Modul</p>
                  <p className="font-serif-num text-[26px] text-ink">{pct}%</p>
                </div>
                <a
                  href={activeMod.sourcePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-[8px] border border-subtle bg-canvas px-2.5 py-1.5 text-[11px] font-medium text-ink-secondary no-underline hover:text-ink"
                >
                  PDF Resmi
                </a>
              </div>

              <ul className="space-y-1.5">
                {activeMod.sections.map((sec) => {
                  const checked = completedSet.has(sec.slug);
                  return (
                    <li key={sec.slug} className="flex items-start gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSection(sec.slug)}
                        aria-label={`Tandai ${sec.title} selesai dibaca`}
                        aria-pressed={checked}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border ${
                          checked
                            ? "border-forest-ink bg-forest text-white"
                            : "border-subtle bg-canvas text-transparent"
                        }`}
                      >
                        <CheckMark className="h-3 w-3" />
                      </button>
                      <span
                        className={`text-[13px] leading-snug ${
                          checked ? "text-ink-muted line-through" : "text-ink-secondary"
                        }`}
                      >
                        {sec.title}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          {/* Full Extracted Markdown + LaTeX Reader */}
          <article className="epoch-card lg:col-span-8 space-y-5 overflow-x-hidden">
            <div className="border-b border-subtle pb-4 space-y-1">
              <p className="font-mono text-[11px] text-ink-muted">
                {activeMod.authors} · {activeMod.stage} · {activeMod.pageCount} halaman
              </p>
              <h2 className="font-serif text-[28px] font-normal text-ink">{activeMod.title}</h2>
            </div>

            <div className="epoch-prose max-w-none space-y-3 text-[15px] leading-[1.7] text-ink">
              <ReactMarkdown
                remarkPlugins={[remarkMath]}
                rehypePlugins={[rehypeKatex]}
                components={{
                  code({ className, children, ...props }) {
                    const text = String(children).replace(/\n$/, "");
                    const isBlock = Boolean(className) || text.includes("\n");
                    if (!isBlock) {
                      return (
                        <code
                          className="rounded bg-canvas px-1.5 py-0.5 font-mono text-[13px] text-ink"
                          {...props}
                        >
                          {children}
                        </code>
                      );
                    }
                    const key = text.slice(0, 24);
                    return (
                      <div className="my-4 rounded-[12px] border border-subtle bg-canvas overflow-hidden">
                        <div className="flex items-center justify-between gap-2 border-b border-subtle bg-surface px-3 py-1.5 font-mono text-[11px] text-ink-muted">
                          <span>{(className || "python").replace("language-", "")}</span>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => void copySnippet(key, text)}
                              className="text-ink-secondary hover:text-ink"
                            >
                              {copiedKey === key ? "Tersalin" : "Salin"}
                            </button>
                            <button
                              type="button"
                              onClick={() => openCodeInNotebook(text)}
                              className="font-medium text-accent-ink hover:underline"
                            >
                              Buka di Notebook
                            </button>
                          </div>
                        </div>
                        <pre className="overflow-x-auto p-3.5 font-mono text-[12px] leading-relaxed text-ink">
                          <code>{text}</code>
                        </pre>
                      </div>
                    );
                  },
                }}
              >
                {activeMod.contentMarkdown}
              </ReactMarkdown>
            </div>
          </article>
        </div>
      )}
    </div>
  );
};
