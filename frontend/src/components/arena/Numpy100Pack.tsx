"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { NUMPY_100_EXERCISES } from "@/data/ioai";
import { createStudioNotebook, makeCellId } from "@/lib/notebooksStore";

/** Curated 100 NumPy Exercises pack sourced from rougier/numpy-100 for `/arena`. */
export const Numpy100Pack: React.FC = () => {
  const router = useRouter();
  const [diffFilter, setDiffFilter] = useState<number | "all">("all");
  const [query, setQuery] = useState("");
  const [revealedHints, setRevealedHints] = useState<Set<string>>(new Set());
  const [revealedSolutions, setRevealedSolutions] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NUMPY_100_EXERCISES.filter((ex) => {
      if (diffFilter !== "all" && ex.difficulty !== diffFilter) return false;
      if (q && !ex.prompt.toLowerCase().includes(q) && !String(ex.number).includes(q)) return false;
      return true;
    });
  }, [diffFilter, query]);

  const toggleInSet = (setter: React.Dispatch<React.SetStateAction<Set<string>>>, id: string) => {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["all", `Semua (${NUMPY_100_EXERCISES.length})`],
              [1, "Level 1"],
              [2, "Level 2"],
              [3, "Level 3"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={String(val)}
              type="button"
              onClick={() => setDiffFilter(val)}
              className={`min-h-[38px] rounded-[10px] border px-3 text-[12px] font-medium ${
                diffFilter === val
                  ? "border-accent-border bg-accent text-white"
                  : "border-subtle bg-surface text-ink-secondary hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nomor atau topik NumPy..."
          className="min-h-[40px] w-full rounded-[10px] border border-subtle bg-surface px-3 text-[13px] text-ink sm:w-64"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {filtered.map((ex) => {
          const hintOpen = revealedHints.has(ex.id);
          const solOpen = revealedSolutions.has(ex.id);
          return (
            <div key={ex.id} className="epoch-card flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-forest-ink">Latihan #{ex.number}</span>
                  <span className="text-ink-muted">Level {ex.difficulty}/3</span>
                </div>
                <p className="text-[14px] leading-relaxed text-ink">{ex.prompt}</p>

                {hintOpen && ex.hint && (
                  <p className="rounded-[8px] border border-subtle bg-canvas px-3 py-2 font-mono text-[11px] text-ink-secondary">
                    Petunjuk: {ex.hint}
                  </p>
                )}

                {solOpen && ex.solution && (
                  <pre className="overflow-x-auto rounded-[8px] border border-subtle bg-canvas p-3 font-mono text-[11px] text-ink">
                    <code>{ex.solution}</code>
                  </pre>
                )}
              </div>

              <div className="flex flex-wrap gap-2 border-t border-subtle pt-2.5">
                {ex.hint && (
                  <button
                    type="button"
                    onClick={() => toggleInSet(setRevealedHints, ex.id)}
                    className="rounded-[8px] border border-subtle bg-canvas px-2.5 py-1.5 text-[11px] text-ink-secondary hover:text-ink"
                  >
                    {hintOpen ? "Tutup Petunjuk" : "Petunjuk"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => toggleInSet(setRevealedSolutions, ex.id)}
                  className="rounded-[8px] border border-subtle bg-canvas px-2.5 py-1.5 text-[11px] text-ink-secondary hover:text-ink"
                >
                  {solOpen ? "Tutup Solusi" : "Solusi"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const created = await createStudioNotebook({
                      title: `NumPy #${ex.number}`,
                      description: ex.prompt,
                      category: "eksperimen",
                      tags: ["numpy", "arena"],
                      sourceLabel: "NumPy 100 Exercises",
                      sourceUrl: "/arena",
                      cells: [
                        { id: makeCellId(), kind: "markdown", content: `### Latihan NumPy #${ex.number}\n${ex.prompt}` },
                        { id: makeCellId(), kind: "code", content: `import numpy as np\n\n# Tulis percobaan Anda di sini\n` },
                      ],
                    });
                    router.push(`/notebooks/${encodeURIComponent(created.id)}`);
                  }}
                  className="rounded-[8px] border border-accent-border bg-canvas px-2.5 py-1.5 text-[11px] font-medium text-accent-ink hover:bg-surface"
                >
                  Buka di Notebook
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
