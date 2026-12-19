"use client";

import React, { useState } from "react";
import type { PaperToCodeSegment } from "@/data/curriculum";
import { useTranslation } from "@/lib/i18n";
import { MarkdownMath } from "@/components/reading/MarkdownMath";

interface PaperToCodeViewProps {
  title: string;
  codeLines: string[];
  segments: PaperToCodeSegment[];
}

export const PaperToCodeView: React.FC<PaperToCodeViewProps> = ({
  title,
  codeLines,
  segments,
}) => {
  const { dict } = useTranslation();
  const [activeSegmentId, setActiveSegmentId] = useState<string>(
    segments[0]?.id ?? ""
  );

  const activeSegment =
    segments.find((s) => s.id === activeSegmentId) ?? segments[0];

  const isLineHighlighted = (lineNumber: number): boolean => {
    if (!activeSegment) return false;
    const [start, end] = activeSegment.codeLineRange;
    return lineNumber >= start && lineNumber <= end;
  };

  const findSegmentForLine = (lineNumber: number): PaperToCodeSegment | undefined =>
    segments.find(
      (seg) =>
        lineNumber >= seg.codeLineRange[0] && lineNumber <= seg.codeLineRange[1]
    );

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-subtle pb-3">
        <h2 className="text-[24px] font-normal text-ink">{title}</h2>
        <p className="text-[12px] text-ink-muted">{dict.module.syncHint}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left Column (50%): Mathematical formulation and prose */}
        <div className="space-y-3">
          <p className="epoch-meta-tag text-forest-ink">
            {dict.module.mathFormulation}
          </p>
          {segments.map((seg) => {
            const active = seg.id === activeSegment?.id;
            return (
              <div
                key={seg.id}
                role="button"
                tabIndex={0}
                onMouseEnter={() => setActiveSegmentId(seg.id)}
                onFocus={() => setActiveSegmentId(seg.id)}
                onClick={() => setActiveSegmentId(seg.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveSegmentId(seg.id);
                  }
                }}
                style={{
                  backgroundColor: active ? "var(--highlight-tint)" : "var(--bg-surface)",
                }}
                className={`cursor-pointer rounded-[12px] border p-4 transition-colors ${
                  active ? "border-accent-border" : "border-subtle"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[16px] font-semibold text-ink">
                    {seg.heading}
                  </h3>
                  <span className="font-mono text-[11px] text-ink-muted">
                    L{seg.codeLineRange[0]}..{seg.codeLineRange[1]}
                  </span>
                </div>
                <MarkdownMath content={seg.proseMarkdown} className="mt-2 text-[14px]" />
              </div>
            );
          })}
        </div>

        {/* Right Column (50%): NumPy implementation */}
        <div className="space-y-3">
          <p className="epoch-meta-tag text-forest-ink">{dict.module.numpyImpl}</p>
          <div className="overflow-x-auto rounded-[16px] border border-subtle bg-surface py-3 font-mono text-[13px] leading-[1.6]">
            {codeLines.map((line, index) => {
              const lineNum = index + 1;
              const highlighted = isLineHighlighted(lineNum);
              const linked = findSegmentForLine(lineNum);
              return (
                <div
                  key={lineNum}
                  onMouseEnter={() => linked && setActiveSegmentId(linked.id)}
                  onClick={() => linked && setActiveSegmentId(linked.id)}
                  style={{
                    backgroundColor: highlighted
                      ? "var(--highlight-tint)"
                      : "transparent",
                  }}
                  className={`flex gap-4 px-4 py-0.5 transition-colors ${
                    linked ? "cursor-pointer" : ""
                  }`}
                >
                  <span className="w-6 shrink-0 select-none text-right text-ink-muted">
                    {lineNum}
                  </span>
                  <pre className="m-0 whitespace-pre text-ink">{line || " "}</pre>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
