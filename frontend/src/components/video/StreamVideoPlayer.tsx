"use client";

import React from "react";
import type { CurriculumVideo } from "@/types/content";
import { PlayMark } from "@/lib/icons";

interface StreamVideoPlayerProps {
  video: CurriculumVideo;
  className?: string;
}

export const StreamVideoPlayer: React.FC<StreamVideoPlayerProps> = ({
  video,
  className = "",
}) => {
  const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(video.youtubeId)}`;
  const embedSrc = `https://www.youtube.com/embed/${encodeURIComponent(
    video.youtubeId
  )}?rel=0&modestbranding=1&enablejsapi=1`;
  const thumbUrl = `https://i.ytimg.com/vi/${encodeURIComponent(video.youtubeId)}/hqdefault.jpg`;

  if (!video.embeddable) {
    return (
      <div
        className={`relative aspect-video w-full overflow-hidden bg-surface border-b border-subtle flex flex-col justify-between p-4 sm:p-5 ${className}`}
      >
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center h-full">
          <div className="relative w-full sm:w-48 aspect-video shrink-0 overflow-hidden rounded-[10px] border border-subtle bg-canvas">
            <img
              src={thumbUrl}
              alt={video.title}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="epoch-meta-tag rounded-[6px] bg-forest px-2 py-0.5 text-[#FAF7F2]">
                {video.seriesName}
              </span>
              <span className="font-mono text-[11px] text-ink-muted">
                {video.channel}
              </span>
            </div>

            <h3 className="text-[16px] font-serif leading-snug text-ink line-clamp-2">
              {video.title}
            </h3>

            <p className="text-[12px] leading-relaxed text-ink-secondary">
              Video aktif di YouTube, namun kanal pengunggah membatasi pemutaran sematan luar situs. Buka langsung di YouTube untuk menonton dengan resolusi penuh.
            </p>

            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="epoch-btn-primary inline-flex items-center gap-2 px-4 py-2 text-[12px] no-underline"
            >
              <PlayMark className="h-3.5 w-3.5" />
              <span>Tonton Langsung di YouTube</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`aspect-video w-full bg-canvas ${className}`}>
      <iframe
        key={video.youtubeId}
        src={embedSrc}
        title={video.title}
        referrerPolicy="strict-origin-when-cross-origin"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        className="h-full w-full border-0"
      />
    </div>
  );
};
