"use client";

import React, { useEffect, useState } from "react";
import type { CurriculumVideo } from "@/types/content";
import { CheckMark, PlayMark } from "@/lib/icons";
import { loadIoaiLocalState, saveInfermlWatchedIds } from "@/lib/ioaiProgress";

interface StreamVideoPlayerProps {
  video: CurriculumVideo;
  className?: string;
}

export const StreamVideoPlayer: React.FC<StreamVideoPlayerProps> = ({
  video,
  className = "",
}) => {
  const [startSec, setStartSec] = useState(0);
  const [watched, setWatched] = useState(false);

  useEffect(() => {
    setStartSec(0);
    const local = loadIoaiLocalState();
    setWatched(local.infermlWatchedIds.includes(video.youtubeId));
  }, [video.youtubeId]);

  const toggleWatched = () => {
    const local = loadIoaiLocalState();
    const set = new Set(local.infermlWatchedIds);
    const next = !set.has(video.youtubeId);
    if (next) set.add(video.youtubeId);
    else set.delete(video.youtubeId);
    saveInfermlWatchedIds(Array.from(set));
    setWatched(next);
  };

  const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(video.youtubeId)}${
    startSec > 0 ? `&t=${startSec}s` : ""
  }`;
  const embedSrc = `https://www.youtube.com/embed/${encodeURIComponent(
    video.youtubeId
  )}?rel=0&modestbranding=1&enablejsapi=1${startSec > 0 ? `&start=${startSec}&autoplay=1` : ""}`;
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
              <span className="font-mono text-[11px] text-ink-muted">{video.channel}</span>
            </div>

            <h3 className="text-[16px] font-serif leading-snug text-ink line-clamp-2">
              {video.title}
            </h3>

            <p className="text-[12px] leading-relaxed text-ink-secondary">
              Video aktif di YouTube, namun kanal pengunggah membatasi pemutaran sematan luar situs. Buka langsung di YouTube untuk menonton dengan resolusi penuh.
            </p>

            <div className="flex flex-wrap gap-2">
              <a
                href={watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="epoch-btn-primary inline-flex items-center gap-2 px-4 py-2 text-[12px] no-underline"
              >
                <PlayMark className="h-3.5 w-3.5" />
                <span>Tonton Langsung di YouTube</span>
              </a>
              <button
                type="button"
                onClick={toggleWatched}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-[10px] border px-3 text-[12px] ${
                  watched
                    ? "border-forest-ink bg-forest/15 text-forest-ink"
                    : "border-subtle bg-canvas text-ink-secondary hover:text-ink"
                }`}
              >
                {watched && <CheckMark className="h-3.5 w-3.5" />}
                <span>{watched ? "Sudah Ditonton" : "Tandai Selesai"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full bg-canvas ${className}`}>
      <div className="aspect-video w-full">
        <iframe
          key={`${video.youtubeId}-${startSec}`}
          src={embedSrc}
          title={video.title}
          referrerPolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>

      {(video.chapters?.length || video.channel === "InferML") && (
        <div className="flex flex-col gap-2 border-t border-subtle bg-surface px-3.5 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-ink-muted">
              {video.seriesName}
              {video.chapterRef ? ` · Bab ${video.chapterRef}` : ""}
              {video.duration ? ` · ${video.duration}` : ""}
            </span>
            <button
              type="button"
              onClick={toggleWatched}
              className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-[8px] border px-2.5 text-[11px] font-medium ${
                watched
                  ? "border-forest-ink text-forest-ink"
                  : "border-subtle bg-canvas text-ink-secondary hover:text-ink"
              }`}
            >
              {watched && <CheckMark className="h-3 w-3" />}
              <span>{watched ? "Sudah Ditonton" : "Tandai Ditonton"}</span>
            </button>
          </div>
          {video.chapters && video.chapters.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {video.chapters.map((ch) => (
                <button
                  key={`${ch.seconds}-${ch.title}`}
                  type="button"
                  onClick={() => setStartSec(ch.seconds)}
                  className={`rounded-[6px] border px-2 py-1 font-mono text-[10px] ${
                    startSec === ch.seconds
                      ? "border-accent-border bg-accent text-white"
                      : "border-subtle bg-canvas text-ink-secondary hover:text-ink"
                  }`}
                >
                  {ch.timestamp} {ch.title}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
