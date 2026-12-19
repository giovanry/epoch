"use client";

import React, { useEffect, useState } from "react";
import { CloseMark, ExpandMark } from "@/lib/icons";

interface SvgDiagramBlockProps {
  caption: string;
  svgMarkup: string;
}

export const SvgDiagramBlock: React.FC<SvgDiagramBlockProps> = ({ caption, svgMarkup }) => {
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomOpen]);

  return (
    <figure className="my-5 rounded-[12px] border border-subtle bg-surface p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <figcaption className="text-[12px] text-ink-muted">{caption}</figcaption>
        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="Inspect schematic diagram"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-subtle px-2.5 py-1 text-[12px] text-ink-secondary hover:border-ink-muted hover:text-ink"
        >
          <ExpandMark className="h-3.5 w-3.5" />
          <span>Inspect</span>
        </button>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => setZoomOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setZoomOpen(true);
          }
        }}
        aria-label={`Open enlarged schematic: ${caption}`}
        className="cursor-zoom-in overflow-x-auto text-ink"
        dangerouslySetInnerHTML={{ __html: svgMarkup }}
      />

      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={caption}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="epoch-card-elevated w-full max-w-4xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-4 border-b border-subtle pb-3">
              <p className="text-[14px] font-medium text-ink">{caption}</p>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                aria-label="Close diagram modal"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[12px] border border-subtle text-ink-muted hover:text-ink"
              >
                <CloseMark className="h-4 w-4" />
              </button>
            </div>
            <div
              className="overflow-x-auto text-ink [&>svg]:mx-auto [&>svg]:w-full [&>svg]:max-w-3xl"
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
          </div>
        </div>
      )}
    </figure>
  );
};
