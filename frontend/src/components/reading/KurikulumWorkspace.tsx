"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Group, Panel, Separator } from "react-resizable-panels";
import { useEpochStore, type TrackId } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import { EPOCH_MODULES, EPOCH_TRACKS, resolveModuleSlug } from "@/data/curriculum";
import { getNodeKeysForEpochSlug } from "@/data/roadmapAliases";
import {
  getLessonsForNode,
  getLinksForNode,
  getNotebooksForNode,
} from "@/data/ingested";
import { getInfermlVideosForModule, getIoaiChunksForModule } from "@/data/ioai";
import { StreamVideoPlayer } from "@/components/video/StreamVideoPlayer";
import { PROBLEM_BANK } from "@/data/problemBank";
import type { KernelVariableInfo } from "@/lib/kernelClient";
import { VideoTheatre } from "@/components/reading/VideoTheatre";
import { EditorialReader } from "@/components/reading/EditorialReader";
import { PaperToCodeView } from "@/components/reading/PaperToCodeView";
import { SvgDiagramBlock } from "@/components/reading/SvgDiagramBlock";
import { DatasetInspector } from "@/components/lab/DatasetInspector";
import { PythonNotebook } from "@/components/lab/PythonNotebook";
import { HyperparamSandbox } from "@/components/lab/HyperparamSandbox";
import { TensorShapeViz } from "@/components/lab/TensorShapeViz";
import { RunComparator } from "@/components/lab/RunComparator";
import { VisualSimulatorsPanel } from "@/components/lab/VisualSimulatorsPanel";
import { ProblemRunner } from "@/components/problems/ProblemRunner";
import { CheckMark } from "@/lib/icons";
import { SPRING_CRISP, TAB_CONTENT_TRANSITION } from "@/lib/motion";

type RightPaneTab = "coding" | "practice" | "inspect" | "simulator";

interface KurikulumWorkspaceProps {
  initialModuleSlug?: string | null;
}

export const KurikulumWorkspace: React.FC<KurikulumWorkspaceProps> = ({
  initialModuleSlug,
}) => {
  const { dict, locale } = useTranslation();
  const isId = locale === "id";
  const completedModules = useEpochStore((s) => s.completedModules);
  const toggleModuleComplete = useEpochStore((s) => s.toggleModuleComplete);
  const markModuleInProgress = useEpochStore((s) => s.markModuleInProgress);
  const openLabNotes = useEpochStore((s) => s.openLabNotes);

  const resolvedInitial =
    (initialModuleSlug ? resolveModuleSlug(initialModuleSlug) : undefined) ?? EPOCH_MODULES[0];

  const [selectedSlug, setSelectedSlug] = useState(resolvedInitial.slug);
  const [trackFilter, setTrackFilter] = useState<TrackId | "all">("all");
  const [rightTab, setRightTab] = useState<RightPaneTab>("coding");
  const [paperToCodeMode, setPaperToCodeMode] = useState(false);
  const [liveVariables, setLiveVariables] = useState<KernelVariableInfo[]>([]);
  const [liveStderr, setLiveStderr] = useState("");
  const [activeProblemIdx, setActiveProblemIdx] = useState(0);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (initialModuleSlug) {
      const matched = resolveModuleSlug(initialModuleSlug);
      if (matched) setSelectedSlug(matched.slug);
    }
  }, [initialModuleSlug]);

  const mod = useMemo(
    () => EPOCH_MODULES.find((m) => m.slug === selectedSlug) ?? EPOCH_MODULES[0],
    [selectedSlug]
  );

  const modIndex = EPOCH_MODULES.findIndex((m) => m.slug === mod.slug);
  const prevMod = modIndex > 0 ? EPOCH_MODULES[modIndex - 1] : null;
  const nextMod =
    modIndex >= 0 && modIndex < EPOCH_MODULES.length - 1
      ? EPOCH_MODULES[modIndex + 1]
      : null;

  useEffect(() => {
    markModuleInProgress(mod.slug);
    setActiveProblemIdx(0);
    setPaperToCodeMode(false);
  }, [mod.slug, markModuleInProgress]);

  const moduleProblems = useMemo(
    () => PROBLEM_BANK.filter((p) => p.moduleSlug === mod.slug),
    [mod.slug]
  );

  const filteredModules = useMemo(
    () =>
      trackFilter === "all"
        ? EPOCH_MODULES
        : EPOCH_MODULES.filter((m) => m.track === trackFilter),
    [trackFilter]
  );

  const isDone = completedModules.includes(mod.slug);
  const nodeKeys = useMemo(() => getNodeKeysForEpochSlug(mod.slug), [mod.slug]);
  const syncedNotebooks = useMemo(() => getNotebooksForNode(nodeKeys).slice(0, 3), [nodeKeys]);
  const syncedLinks = useMemo(() => getLinksForNode(nodeKeys).slice(0, 3), [nodeKeys]);
  const syncedLessons = useMemo(() => getLessonsForNode(nodeKeys).slice(0, 2), [nodeKeys]);
  const ioaiChunks = useMemo(() => getIoaiChunksForModule(mod.slug, 3), [mod.slug]);
  const infermlVideos = useMemo(
    () => getInfermlVideosForModule([mod.slug, ...nodeKeys], 4),
    [mod.slug, nodeKeys]
  );

  const rightTabs: { id: RightPaneTab; label: string }[] = [
    { id: "coding", label: isId ? "01 · Kodingan" : "01 · Coding" },
    { id: "practice", label: isId ? "02 · Latihan Soal" : "02 · Practice" },
    { id: "inspect", label: isId ? "03 · Dataset & Tuning" : "03 · Data & Tune" },
    { id: "simulator", label: isId ? "04 · Simulator AI" : "04 · Simulator" },
  ];

  const leftPaneContent = (
    <div className="space-y-5 p-4 lg:h-full lg:overflow-y-auto">
      {/* Video Theatre on Top-Left */}
      <VideoTheatre moduleSlug={mod.slug} locale={locale} />

      {/* Module Editorial Reading & Math Formulations */}
      <article className="epoch-card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-subtle pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[12px] text-accent-ink">
              EPOCH {String(mod.epochNumber).padStart(2, "0")}
            </span>
            <span className="epoch-meta-tag rounded-[8px] bg-forest px-2.5 py-1 text-[#FAF7F2]">
              {mod.track}
            </span>
            <span className="font-mono text-[12px] text-ink-muted">
              {mod.readingMinutes} min
            </span>
          </div>

          {mod.paperToCode && (
            <button
              type="button"
              onClick={() => setPaperToCodeMode((v) => !v)}
              className="epoch-btn-secondary py-1.5 px-3 text-[12px] min-h-[36px]"
            >
              {paperToCodeMode ? dict.module.standardReader : dict.module.paperToCode}
            </button>
          )}
        </div>

        <div className="space-y-2">
          <h1 className="text-[28px] font-normal sm:text-[32px]">
            {isId ? mod.titleId : mod.title}
          </h1>
          <p className="text-[14px] text-ink-secondary">
            {isId ? mod.summaryId : mod.summary}
          </p>
        </div>

        {paperToCodeMode && mod.paperToCode ? (
          <PaperToCodeView
            title={mod.paperToCode.title}
            codeLines={mod.paperToCode.codeLines}
            segments={mod.paperToCode.segments}
          />
        ) : (
          <div className="space-y-6">
            <EditorialReader markdown={mod.markdownBody} />
            {mod.diagram && (
              <SvgDiagramBlock
                caption={mod.diagram.caption}
                svgMarkup={mod.diagram.svgMarkup}
              />
            )}
          </div>
        )}

        {/* Synced Scraped Context: Why It Matters, Notebooks & Useful Links */}
        <div className="border-t border-subtle pt-5 space-y-4">
          {ioaiChunks.length > 0 && (
            <div className="rounded-[12px] border border-accent-border/40 bg-elevated p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="epoch-meta-tag text-accent-ink">
                  Bacaan Resmi IOAI Indonesia (Bahasa Indonesia)
                </span>
                <Link
                  href={
                    ioaiChunks[0]
                      ? `/ioai/modul/${ioaiChunks[0].moduleId}/${ioaiChunks[0].chapterSlug}`
                      : "/ioai"
                  }
                  className="text-[11px] text-accent-ink no-underline hover:underline"
                >
                  Buka Modul Utuh
                </Link>
              </div>
              {ioaiChunks.slice(0, 2).map((chunk) => (
                <div key={chunk.id} className="space-y-1 border-t border-subtle pt-2.5 first:border-t-0 first:pt-0">
                  <p className="font-mono text-[11px] text-forest-ink">{chunk.moduleTitle}</p>
                  <p className="font-serif text-[16px] text-ink">{chunk.heading}</p>
                  <EditorialReader markdown={chunk.excerptMarkdown} />
                </div>
              ))}
            </div>
          )}

          {infermlVideos.length > 0 && (
            <div className="rounded-[12px] border border-subtle bg-canvas p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="epoch-meta-tag text-forest-ink">Video Teori @InferML</span>
                <span className="font-mono text-[10px] text-ink-muted">{infermlVideos.length} video</span>
              </div>
              <div className="overflow-hidden rounded-[10px] border border-subtle">
                <StreamVideoPlayer video={infermlVideos[0]} />
              </div>
              {infermlVideos.length > 1 && (
                <ul className="space-y-1 text-[12px]">
                  {infermlVideos.slice(1).map((vid) => (
                    <li key={vid.youtubeId}>
                      <a
                        href={`https://www.youtube.com/watch?v=${vid.youtubeId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block truncate rounded-[8px] border border-subtle bg-surface px-2.5 py-1.5 text-ink no-underline hover:border-accent-border"
                      >
                        {vid.title}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {syncedLessons.length > 0 && (
            <div className="rounded-[12px] border border-subtle bg-elevated p-4 space-y-2">
              <span className="epoch-meta-tag text-forest-ink">
                {isId ? "Sintesis GitHub & Notion" : "GitHub & Notion Synthesis"}
              </span>
              <h2 className="font-serif text-[18px] text-ink">
                {syncedLessons[0].title}
              </h2>
              <p className="text-[13px] leading-relaxed text-ink-secondary">
                {syncedLessons[0].whyItMatters.outcome}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-[12px] border border-subtle bg-canvas p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="epoch-meta-tag text-accent-ink">
                  {isId ? "Notebook Praktik (.ipynb)" : "Practice Notebooks"}
                </span>
                <Link href="/notebooks" className="text-[11px] text-ink-secondary hover:text-ink">
                  Lihat semua
                </Link>
              </div>
              <ul className="space-y-1.5">
                {syncedNotebooks.map((nb) => (
                  <li key={nb.id}>
                    <Link
                      href={`/notebooks?open=${encodeURIComponent(nb.id)}`}
                      className="block truncate rounded-[8px] border border-subtle bg-surface px-2.5 py-1.5 text-[12px] text-ink no-underline hover:border-accent-border"
                    >
                      {nb.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[12px] border border-subtle bg-canvas p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="epoch-meta-tag text-forest-ink">Useful Links</span>
                <Link href="/useful-links" className="text-[11px] text-ink-secondary hover:text-ink">
                  Buka Direktori
                </Link>
              </div>
              <ul className="space-y-1.5">
                {syncedLinks.map((lk) => (
                  <li key={lk.id}>
                    <a
                      href={lk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate rounded-[8px] border border-subtle bg-surface px-2.5 py-1.5 text-[12px] text-ink no-underline hover:border-forest-ink"
                    >
                      {lk.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </article>
    </div>
  );

  const rightPaneContent = (
    <div className="flex flex-col p-4 lg:h-full lg:overflow-y-auto space-y-4">
      {/* Right-Pane Menu Tabs (Coding, Practice, Dataset/Hyperparams, Simulator) */}
      <div
        role="tablist"
        aria-label={isId ? "Menu Workspace Kanan" : "Right workspace tools"}
        className="flex flex-wrap items-center gap-2 rounded-[14px] border border-subtle bg-surface p-2"
      >
        {rightTabs.map((t) => {
          const active = rightTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setRightTab(t.id)}
              className={`relative min-h-[38px] rounded-[10px] px-3 py-1.5 text-[12px] transition-colors ${
                active
                  ? "text-white font-semibold"
                  : "text-ink-secondary hover:bg-elevated hover:text-ink"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="kurikulum-right-tab-pill"
                  transition={SPRING_CRISP}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[10px] bg-accent"
                />
              )}
              <span className="relative z-10">{t.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence initial={false}>
        <motion.div
          key={`${mod.slug}-${rightTab}`}
          initial={TAB_CONTENT_TRANSITION.initial}
          animate={TAB_CONTENT_TRANSITION.animate}
          transition={TAB_CONTENT_TRANSITION.transition}
          className="space-y-5"
        >
          {rightTab === "coding" && (
            <>
              <PythonNotebook
                moduleSlug={mod.slug}
                datasetId={mod.datasetId}
                initialCode={mod.starterNotebookCode}
                onExecutionUpdate={(info) => {
                  setLiveVariables(info.variables);
                  setLiveStderr(info.stderr);
                }}
              />
              <TensorShapeViz variables={liveVariables} stderr={liveStderr} />
            </>
          )}

          {rightTab === "practice" && (
            <div className="space-y-4">
              {moduleProblems.length === 0 ? (
                <div className="epoch-card space-y-3">
                  <p className="text-[14px] text-ink-secondary">
                    {dict.module.noProblemsForModule}
                  </p>
                  <Link href="/arena" className="epoch-btn-primary inline-block no-underline">
                    {dict.nav.arena}
                  </Link>
                </div>
              ) : (
                <>
                  {moduleProblems.length > 1 && (
                    <div className="flex flex-wrap gap-2">
                      {moduleProblems.map((p, idx) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setActiveProblemIdx(idx)}
                          className={`min-h-[36px] rounded-[10px] px-3 py-1.5 text-[12px] ${
                            idx === activeProblemIdx
                              ? "bg-accent text-white font-medium"
                              : "border border-subtle bg-surface text-ink-secondary"
                          }`}
                        >
                          {idx + 1}. {p.title}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="epoch-card">
                    <ProblemRunner
                      problem={moduleProblems[activeProblemIdx] ?? moduleProblems[0]}
                    />
                  </div>
                </>
              )}
            </div>
          )}

          {rightTab === "inspect" && (
            <div className="space-y-5">
              <DatasetInspector defaultDatasetId={mod.datasetId} />
              <HyperparamSandbox />
              <RunComparator />
            </div>
          )}

          {rightTab === "simulator" && (
            <VisualSimulatorsPanel initialSimId={mod.linkedSimulatorId} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );

  return (
    <div className="flex min-w-0 flex-col lg:h-[calc(100vh-49px)]">
      {/* Compact Epoch Top Module & Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-subtle bg-surface px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setTrackFilter("all")}
              className={`rounded-[8px] px-2 py-1 text-[11px] font-medium ${
                trackFilter === "all"
                  ? "bg-accent text-white"
                  : "border border-subtle bg-canvas text-ink-secondary"
              }`}
            >
              All ({EPOCH_MODULES.length})
            </button>
            {EPOCH_TRACKS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTrackFilter(t.id)}
                className={`rounded-[8px] px-2 py-1 text-[11px] font-medium ${
                  trackFilter === t.id
                    ? "bg-accent text-white"
                    : "border border-subtle bg-canvas text-ink-secondary"
                }`}
              >
                {t.code}
              </button>
            ))}
          </div>

          <select
            aria-label={isId ? "Pilih Modul Kurikulum" : "Select Curriculum Module"}
            value={mod.slug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="max-w-full sm:max-w-[340px] min-w-0 rounded-[10px] border border-subtle bg-canvas px-3 py-1.5 text-[13px] text-ink"
          >
            {filteredModules.map((item) => (
              <option key={item.slug} value={item.slug}>
                EPOCH {String(item.epochNumber).padStart(2, "0")} ·{" "}
                {isId ? item.titleId : item.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {prevMod && (
            <button
              type="button"
              onClick={() => setSelectedSlug(prevMod.slug)}
              className="rounded-[8px] border border-subtle bg-canvas px-2.5 py-1 text-[12px] text-ink-secondary hover:text-ink"
            >
              Prev
            </button>
          )}
          {nextMod && (
            <button
              type="button"
              onClick={() => setSelectedSlug(nextMod.slug)}
              className="rounded-[8px] border border-subtle bg-canvas px-2.5 py-1 text-[12px] text-ink-secondary hover:text-ink"
            >
              Next
            </button>
          )}
          <button
            type="button"
            onClick={() => openLabNotes(mod.slug)}
            className="epoch-btn-secondary py-1.5 px-3 text-[12px] min-h-[36px]"
          >
            {dict.module.openNotes}
          </button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            transition={SPRING_CRISP}
            onClick={() => toggleModuleComplete(mod.slug)}
            className={
              isDone
                ? "epoch-btn-secondary py-1.5 px-3 text-[12px] min-h-[36px] inline-flex items-center gap-1.5"
                : "epoch-btn-primary py-1.5 px-3 text-[12px] min-h-[36px]"
            }
          >
            {isDone && <CheckMark className="h-3.5 w-3.5 text-forest-ink" />}
            <span>{isDone ? dict.module.completedBadge : dict.module.markComplete}</span>
          </motion.button>
        </div>
      </div>

      {/* Desktop Side-by-Side Resizable Split: Video + Reading (Left) | Coding + Tools (Right) */}
      {isDesktop ? (
        <div className="flex-1 min-h-0 min-w-0 overflow-hidden">
          <Group
            orientation="horizontal"
            id="epoch-kurikulum-split"
            className="h-full w-full min-w-0"
          >
            <Panel
              defaultSize="47%"
              minSize="30%"
              maxSize="65%"
              className="h-full min-w-0 overflow-hidden"
            >
              {leftPaneContent}
            </Panel>
            <Separator className="w-1.5 bg-subtle hover:bg-accent transition-colors cursor-col-resize shrink-0" />
            <Panel
              defaultSize="53%"
              minSize="35%"
              className="h-full min-w-0 overflow-hidden"
            >
              {rightPaneContent}
            </Panel>
          </Group>
        </div>
      ) : (
        <div className="space-y-6">
          {leftPaneContent}
          {rightPaneContent}
        </div>
      )}
    </div>
  );
};
