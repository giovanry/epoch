"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MS_DSFB_NOTEBOOKS, getMsDsfbDatasetBySlug } from "@/data/ms-dsfb";
import { copyMsDsfbNotebookToStudio } from "@/lib/msDsfbNotebookActions";

export default function MsDsfbNotebooksPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<"all" | "starter" | "solution" | "assignment">("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MS_DSFB_NOTEBOOKS.filter((nb) => {
      if (kindFilter === "starter" && (nb.isSolution || nb.isAssignment)) return false;
      if (kindFilter === "solution" && !nb.isSolution) return false;
      if (kindFilter === "assignment" && !nb.isAssignment) return false;
      if (!q) return true;
      return (
        nb.title.toLowerCase().includes(q) ||
        nb.sectionTitle.toLowerCase().includes(q) ||
        nb.detectedLibraries.some((l) => l.toLowerCase().includes(q)) ||
        nb.datasets.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [query, kindFilter]);

  const handleCopy = async (nbId: string) => {
    const meta = MS_DSFB_NOTEBOOKS.find((n) => n.id === nbId);
    if (!meta) return;
    setBusyId(nbId);
    try {
      const created = await copyMsDsfbNotebookToStudio(meta);
      router.push(`/notebooks/${encodeURIComponent(created.id)}`);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 space-y-6">
      <header className="flex flex-col gap-4 border-b border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="epoch-meta-tag text-forest-ink">Microsoft DS For Beginners</p>
          <h1 className="mt-1 font-serif text-[34px] font-normal text-ink">
            Koleksi Notebook ({MS_DSFB_NOTEBOOKS.length})
          </h1>
          <p className="mt-1 text-[14px] text-ink-secondary">
            Salin langsung notebook Starter, Solution, atau Assignment ke Notebook Studio lengkap dengan dataset terkait.
          </p>
        </div>
        <Link href="/notebooks" className="epoch-btn-secondary inline-flex min-h-[40px] items-center px-4 text-[13px] no-underline">
          Buka My Notebooks
        </Link>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["all", "Semua"],
              ["starter", "Starter"],
              ["solution", "Solution"],
              ["assignment", "Assignment"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setKindFilter(val)}
              className="min-h-[34px] rounded-full border px-3 text-[12px] transition-colors"
              style={{
                borderColor: kindFilter === val ? "#C0512F" : "rgba(28, 26, 23, 0.14)",
                backgroundColor: kindFilter === val ? "rgba(192, 81, 47, 0.08)" : "transparent",
                color: kindFilter === val ? "#C0512F" : "#8A817A",
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari judul, library, atau dataset CSV..."
          className="w-full sm:w-[300px] border-b border-strong bg-transparent px-1 py-2 text-[14px] text-ink outline-none focus:border-accent"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((nb) => (
          <article
            key={nb.id}
            className="flex flex-col justify-between rounded-[14px] border border-subtle bg-surface p-5 transition-colors hover:border-strong hover:bg-surface-elevated"
          >
            <div>
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider">
                <span
                  className="rounded-full px-2 py-0.5"
                  style={{
                    backgroundColor: nb.isSolution
                      ? "rgba(47, 91, 79, 0.1)"
                      : "rgba(192, 81, 47, 0.08)",
                    color: nb.isSolution ? "#2F5B4F" : "#C0512F",
                  }}
                >
                  {nb.isSolution ? "Solution" : nb.isAssignment ? "Assignment" : "Starter"}
                </span>
                <span className="text-ink-muted">{nb.language.toUpperCase()}</span>
                <span className="text-ink-muted">{nb.cellCount} sel</span>
              </div>

              <h2 className="mt-2.5 font-serif text-[19px] font-normal leading-snug text-ink">
                {nb.title}
              </h2>
              <p className="mt-1 text-[12px] text-ink-secondary">{nb.sectionTitle}</p>

              {nb.detectedLibraries.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {nb.detectedLibraries.slice(0, 5).map((lib) => (
                    <span
                      key={lib}
                      className="rounded-[6px] bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-muted"
                    >
                      {lib}
                    </span>
                  ))}
                </div>
              )}

              {nb.datasets.length > 0 && (
                <p className="mt-3 font-mono text-[11px] text-forest-ink">
                  Dataset: {nb.datasets.map((d) => getMsDsfbDatasetBySlug(d)?.filename || d).join(", ")}
                </p>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-subtle pt-3">
              <button
                type="button"
                disabled={busyId === nb.id}
                onClick={() => void handleCopy(nb.id)}
                className="epoch-btn-primary min-h-[38px] flex-1 px-3 text-[12px] disabled:opacity-50"
              >
                {busyId === nb.id ? "Menyalin..." : "Copy & Edit ke My Notebooks"}
              </button>
              <a
                href={nb.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="epoch-btn-secondary inline-flex min-h-[38px] items-center px-3 text-[12px] no-underline"
              >
                GitHub
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
