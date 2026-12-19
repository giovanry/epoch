"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getVideosForModule } from "@/data/moduleVideos";
import { StreamVideoPlayer } from "@/components/video/StreamVideoPlayer";
import { ChevronMark } from "@/lib/icons";
import { PANEL_REVEAL, SPRING_CRISP } from "@/lib/motion";

interface VideoTheatreProps {
  moduleSlug: string;
  locale: "en" | "id";
}

export const VideoTheatre: React.FC<VideoTheatreProps> = ({
  moduleSlug,
  locale,
}) => {
  const isId = locale === "id";
  const videos = getVideosForModule(moduleSlug);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setSelectedIdx(0);
  }, [moduleSlug]);

  const activeVideo = videos[selectedIdx] ?? videos[0];

  return (
    <section
      aria-label={isId ? "Pemutar Video Materi" : "Module Video Player"}
      className="rounded-[16px] border border-subtle bg-surface overflow-hidden"
    >
      <div className="flex items-center justify-between gap-2 border-b border-subtle bg-elevated px-4 py-2.5">
        <div className="min-w-0 flex items-center gap-2">
          <span className="epoch-meta-tag shrink-0 rounded-[6px] bg-forest px-2 py-0.5 text-[#FAF7F2]">
            {activeVideo?.seriesName || "YOUTUBE"}
          </span>
          <span className="truncate text-[13px] font-medium text-ink">
            {activeVideo?.title}
          </span>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          transition={SPRING_CRISP}
          onClick={() => setCollapsed((c) => !c)}
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Expand video" : "Collapse video"}
          className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-[8px] border border-subtle bg-canvas px-2.5 py-1 text-[11px] text-ink-secondary hover:text-ink"
        >
          <span>{collapsed ? (isId ? "Buka Video" : "Show Video") : (isId ? "Lipat" : "Hide")}</span>
          <ChevronMark direction={collapsed ? "down" : "up"} className="h-3.5 w-3.5" />
        </motion.button>
      </div>

      <AnimatePresence initial={false}>
        {!collapsed && activeVideo && (
          <motion.div {...PANEL_REVEAL} className="overflow-hidden">
            <StreamVideoPlayer video={activeVideo} />

            {videos.length > 1 && (
              <div className="flex flex-wrap gap-1.5 border-t border-subtle bg-canvas px-3 py-2">
                {videos.map((v, idx) => {
                  const active = idx === selectedIdx;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={`rounded-[8px] px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        active
                          ? "bg-accent text-white"
                          : "border border-subtle bg-surface text-ink-secondary hover:text-ink"
                      }`}
                    >
                      {idx + 1}. {v.seriesName}
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
