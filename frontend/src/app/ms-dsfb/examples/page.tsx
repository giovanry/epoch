"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MS_DSFB_EXAMPLES } from "@/data/ms-dsfb";
import { copyMsDsfbExampleToStudio } from "@/lib/msDsfbNotebookActions";

export default function MsDsfbExamplesPage() {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleOpenInStudio = async (exId: string) => {
    const ex = MS_DSFB_EXAMPLES.find((e) => e.id === exId);
    if (!ex) return;
    setBusyId(exId);
    try {
      const nb = await copyMsDsfbExampleToStudio(ex);
      router.push(`/notebooks/${encodeURIComponent(nb.id)}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleCopy = async (exId: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(exId);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore clipboard error
    }
  };

  return (
    <div className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6 space-y-6">
      <header className="flex flex-col gap-3 border-b border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="epoch-meta-tag text-forest-ink">Microsoft DS For Beginners</p>
          <h1 className="mt-1 font-serif text-[34px] font-normal text-ink">
            5 Skrip Contoh Pemula
          </h1>
          <p className="mt-1 text-[14px] text-ink-secondary">
            Panduan Python ringkas dari hello world hingga visualisasi dasar dan studi kasus nyata.
          </p>
        </div>
        <Link href="/ms-dsfb" className="epoch-btn-secondary inline-flex min-h-[40px] items-center px-4 text-[13px] no-underline">
          &larr; Kembali ke Ringkasan
        </Link>
      </header>

      <div className="space-y-5">
        {MS_DSFB_EXAMPLES.map((ex, idx) => (
          <article key={ex.id} className="overflow-hidden rounded-[14px] border border-subtle bg-surface">
            <div className="flex flex-col gap-3 border-b border-subtle px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  Contoh {idx + 1} · examples/{ex.filename}
                </p>
                <h2 className="mt-0.5 font-serif text-[22px] font-normal text-ink">{ex.title}</h2>
                <p className="mt-1 text-[13px] text-ink-secondary">{ex.description}</p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopy(ex.id, ex.code)}
                  className="epoch-btn-secondary min-h-[38px] px-3.5 text-[12px]"
                >
                  {copiedId === ex.id ? "Tersalin" : "Salin Kode"}
                </button>
                <button
                  type="button"
                  disabled={busyId === ex.id}
                  onClick={() => void handleOpenInStudio(ex.id)}
                  className="epoch-btn-primary min-h-[38px] px-4 text-[12px] disabled:opacity-50"
                >
                  {busyId === ex.id ? "Menyalin..." : "Copy & Edit ke My Notebooks"}
                </button>
              </div>
            </div>
            <pre className="m-0 max-h-[360px] overflow-auto bg-canvas p-5 font-mono text-[12px] leading-relaxed text-ink">
              <code>{ex.code}</code>
            </pre>
          </article>
        ))}
      </div>
    </div>
  );
}
