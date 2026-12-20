"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dagre from "dagre";
import {
  Handle,
  MarkerType,
  MiniMap,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { AnimatePresence, motion } from "framer-motion";
import { useEpochStore, type TrackId } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import { EPOCH_MODULES, EPOCH_TRACKS, type EpochModule } from "@/data/curriculum";
import { getVideosForModule } from "@/data/moduleVideos";
import {
  getLessonsForNode,
  getLinksForNode,
  getNotebooksForNode,
  getVideosForNode,
} from "@/data/ingested";
import {
  IOAI_2027_STAGE_BY_SLUG,
  IOAI_NEW_2027_SLUGS,
  getInfermlVideosForModule,
  getIoaiChunksForModule,
} from "@/data/ioai";
import {
  getNodeKeysForEpochSlug,
  resolveRoadmapTargetSlug,
} from "@/data/roadmapAliases";
import { PROBLEM_BANK } from "@/data/problemBank";
import { StreamVideoPlayer } from "@/components/video/StreamVideoPlayer";
import { CheckMark } from "@/lib/icons";
import { SPRING_CRISP, TAB_CONTENT_TRANSITION } from "@/lib/motion";

const NODE_WIDTH = 248;
const NODE_HEIGHT = 128;

type ModuleStatus = "completed" | "in_progress" | "unstarted";

interface GraphNodeData extends Record<string, unknown> {
  mod: EpochModule;
  status: ModuleStatus;
  isSelected: boolean;
  dimmed: boolean;
  ioaiStage?: string;
  isNewIoai2027?: boolean;
  locale: "en" | "id";
  solved: number;
  total: number;
  hasChildren: boolean;
  isCollapsed: boolean;
  hiddenDescendantCount: number;
  onSelect: (slug: string) => void;
  onHoverChange: (slug: string | null) => void;
  onToggleCollapse: (slug: string) => void;
}

function EpochGraphNode({ data }: NodeProps<Node<GraphNodeData>>) {
  const {
    mod,
    status,
    isSelected,
    dimmed,
    ioaiStage,
    isNewIoai2027,
    locale,
    solved,
    total,
    hasChildren,
    isCollapsed,
    hiddenDescendantCount,
    onSelect,
    onHoverChange,
    onToggleCollapse,
  } = data;

  const isDone = status === "completed";
  const isActive = status === "in_progress";

  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      transition={SPRING_CRISP}
      onClick={() => onSelect(mod.slug)}
      onMouseEnter={() => onHoverChange(mod.slug)}
      onMouseLeave={() => onHoverChange(null)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(mod.slug);
        }
      }}
      style={{
        width: NODE_WIDTH,
        minHeight: NODE_HEIGHT,
        opacity: dimmed ? 0.25 : 1,
        transition: "opacity 160ms ease, border-color 160ms ease",
      }}
      className={`relative cursor-pointer rounded-[16px] border p-3.5 text-left ${
        isSelected
          ? "border-accent-border bg-elevated ring-2 ring-accent-border/40"
          : isDone
          ? "border-forest-ink/60 bg-surface"
          : isActive
          ? "border-accent-border bg-surface"
          : "border-subtle bg-surface hover:border-ink-muted"
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-subtle !bg-accent"
      />

      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-medium text-accent-ink">
          EPOCH {String(mod.epochNumber).padStart(2, "0")}
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-[6px] px-1.5 py-0.5 font-mono text-[10px] ${
            isDone
              ? "bg-forest text-[#FAF7F2]"
              : isActive
              ? "border border-accent-border text-accent-ink"
              : "border border-subtle text-ink-muted"
          }`}
        >
          {isDone && <CheckMark className="h-3 w-3" />}
          <span>{total > 0 ? `${solved}/${total}` : `${mod.readingMinutes}m`}</span>
        </span>
      </div>

      <h3 className="mt-1.5 line-clamp-2 font-serif text-[16px] leading-snug text-ink">
        {locale === "id" ? mod.titleId : mod.title}
      </h3>

      <div className="mt-2 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-forest-ink">
            {ioaiStage ? ioaiStage : mod.track}
          </p>
          {isNewIoai2027 && (
            <span className="rounded-[4px] border border-accent-border px-1 py-0.5 font-mono text-[9px] font-semibold text-accent-ink">
              IOAI 2027
            </span>
          )}
        </div>

        {hasChildren && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCollapse(mod.slug);
            }}
            aria-label={isCollapsed ? `Expand branch ${mod.slug}` : `Collapse branch ${mod.slug}`}
            className={`inline-flex items-center gap-1 rounded-[6px] border px-1.5 py-0.5 font-mono text-[10px] transition-colors ${
              isCollapsed
                ? "border-accent-border bg-accent text-white"
                : "border-subtle bg-canvas text-ink-secondary hover:border-ink-muted hover:text-ink"
            }`}
          >
            <span>{isCollapsed ? `+` : `-`}</span>
            {isCollapsed && hiddenDescendantCount > 0 && (
              <span>+{hiddenDescendantCount}</span>
            )}
          </button>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-subtle !bg-forest"
      />
    </motion.div>
  );
}

const nodeTypes = { epochNode: EpochGraphNode };

// Build forward adjacency and ancestor graphs across all modules
function buildAdjacency(modules: EpochModule[]) {
  const childrenMap: Record<string, string[]> = {};
  const parentsMap: Record<string, string[]> = {};
  for (const m of modules) {
    childrenMap[m.slug] = [];
    parentsMap[m.slug] = [...m.prerequisites];
  }
  for (const m of modules) {
    for (const pre of m.prerequisites) {
      if (childrenMap[pre]) childrenMap[pre].push(m.slug);
    }
  }
  return { childrenMap, parentsMap };
}

function collectDescendants(root: string, childrenMap: Record<string, string[]>): Set<string> {
  const res = new Set<string>();
  const stack = [...(childrenMap[root] ?? [])];
  while (stack.length > 0) {
    const cur = stack.pop()!;
    if (res.has(cur)) continue;
    res.add(cur);
    for (const nxt of childrenMap[cur] ?? []) {
      stack.push(nxt);
    }
  }
  return res;
}

function collectAncestors(root: string, parentsMap: Record<string, string[]>): Set<string> {
  const res = new Set<string>();
  const stack = [...(parentsMap[root] ?? [])];
  while (stack.length > 0) {
    const cur = stack.pop()!;
    if (res.has(cur)) continue;
    res.add(cur);
    for (const pre of parentsMap[cur] ?? []) {
      stack.push(pre);
    }
  }
  return res;
}

function computeGraphPositions(modules: EpochModule[]): Record<string, { x: number; y: number }> {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: "LR",
    ranker: "network-simplex",
    ranksep: 165,
    nodesep: 58,
    edgesep: 28,
    marginx: 36,
    marginy: 36,
  });

  const visibleSlugs = new Set(modules.map((m) => m.slug));
  for (const mod of modules) {
    g.setNode(mod.slug, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }
  for (const mod of modules) {
    for (const pre of mod.prerequisites) {
      if (visibleSlugs.has(pre)) {
        g.setEdge(pre, mod.slug);
      }
    }
  }

  dagre.layout(g);

  const positions: Record<string, { x: number; y: number }> = {};
  for (const mod of modules) {
    const pos = g.node(mod.slug);
    if (pos) {
      positions[mod.slug] = {
        x: pos.x - NODE_WIDTH / 2,
        y: pos.y - NODE_HEIGHT / 2,
      };
    }
  }
  return positions;
}

const GraphCanvasInner: React.FC<{
  trackFilter: TrackId | "all";
  setTrackFilter: (t: TrackId | "all") => void;
  selectedSlug: string;
  setSelectedSlug: (slug: string) => void;
  getStatus: (mod: EpochModule) => ModuleStatus;
  problemStatsByModule: Record<string, { solved: number; total: number }>;
}> = ({
  trackFilter,
  setTrackFilter,
  selectedSlug,
  setSelectedSlug,
  getStatus,
  problemStatsByModule,
}) => {
  const { locale } = useTranslation();
  const { fitView, zoomIn, zoomOut } = useReactFlow();

  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [collapsedRoots, setCollapsedRoots] = useState<Set<string>>(() => new Set());
  const [ioaiOnly, setIoaiOnly] = useState(false);

  const trackScopedModules = useMemo(
    () =>
      trackFilter === "all"
        ? EPOCH_MODULES
        : EPOCH_MODULES.filter((m) => m.track === trackFilter),
    [trackFilter]
  );

  const { childrenMap, parentsMap } = useMemo(
    () => buildAdjacency(trackScopedModules),
    [trackScopedModules]
  );

  // Compute hidden descendants for any collapsed root node
  const hiddenByCollapse = useMemo(() => {
    const hidden = new Set<string>();
    const counts: Record<string, number> = {};
    collapsedRoots.forEach((root) => {
      if (!childrenMap[root]) return;
      const desc = collectDescendants(root, childrenMap);
      counts[root] = desc.size;
      desc.forEach((d) => hidden.add(d));
    });
    return { hidden, counts };
  }, [collapsedRoots, childrenMap]);

  const visibleModules = useMemo(
    () => trackScopedModules.filter((m) => !hiddenByCollapse.hidden.has(m.slug)),
    [trackScopedModules, hiddenByCollapse.hidden]
  );

  const toggleCollapse = useCallback((slug: string) => {
    setCollapsedRoots((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }, []);

  // Compute hover highlight path (ancestors left + self + descendants right)
  const highlightedSet = useMemo(() => {
    if (!hoveredSlug) return null;
    const set = new Set<string>([hoveredSlug]);
    collectAncestors(hoveredSlug, parentsMap).forEach((a) => set.add(a));
    collectDescendants(hoveredSlug, childrenMap).forEach((d) => set.add(d));
    return set;
  }, [hoveredSlug, parentsMap, childrenMap]);

  const positions = useMemo(() => computeGraphPositions(visibleModules), [visibleModules]);

  const nodes: Node<GraphNodeData>[] = useMemo(
    () =>
      visibleModules.map((mod) => {
        const stats = problemStatsByModule[mod.slug] ?? { solved: 0, total: 0 };
        const ioaiStage = IOAI_2027_STAGE_BY_SLUG[mod.slug];
        const isNewIoai2027 = IOAI_NEW_2027_SLUGS.has(mod.slug);
        const dimmedByHover = highlightedSet ? !highlightedSet.has(mod.slug) : false;
        const dimmedByIoai = ioaiOnly && !ioaiStage;
        const dimmed = dimmedByHover || dimmedByIoai;
        const kids = childrenMap[mod.slug] ?? [];
        const isCollapsed = collapsedRoots.has(mod.slug);
        return {
          id: mod.slug,
          type: "epochNode",
          position: positions[mod.slug] ?? { x: 0, y: 0 },
          data: {
            mod,
            status: getStatus(mod),
            isSelected: mod.slug === selectedSlug,
            dimmed,
            ioaiStage: ioaiOnly ? ioaiStage : undefined,
            isNewIoai2027,
            locale,
            solved: stats.solved,
            total: stats.total,
            hasChildren: kids.length > 0,
            isCollapsed,
            hiddenDescendantCount: hiddenByCollapse.counts[mod.slug] ?? 0,
            onSelect: setSelectedSlug,
            onHoverChange: setHoveredSlug,
            onToggleCollapse: toggleCollapse,
          },
        };
      }),
    [
      visibleModules,
      positions,
      getStatus,
      selectedSlug,
      locale,
      problemStatsByModule,
      setSelectedSlug,
      highlightedSet,
      ioaiOnly,
      childrenMap,
      collapsedRoots,
      hiddenByCollapse.counts,
      toggleCollapse,
    ]
  );

  const edges: Edge[] = useMemo(() => {
    const visibleSet = new Set(visibleModules.map((m) => m.slug));
    const list: Edge[] = [];
    for (const mod of visibleModules) {
      for (const pre of mod.prerequisites) {
        if (!visibleSet.has(pre)) continue;
        const preMod = EPOCH_MODULES.find((m) => m.slug === pre);
        const preDone = preMod ? getStatus(preMod) === "completed" : false;
        const onHoverPath = highlightedSet
          ? highlightedSet.has(pre) && highlightedSet.has(mod.slug)
          : false;
        const activeEdge =
          onHoverPath ||
          (!highlightedSet && (mod.slug === selectedSlug || pre === selectedSlug || preDone));

        const opacity = highlightedSet
          ? onHoverPath
            ? 1
            : 0.16
          : activeEdge
          ? 0.95
          : 0.45;

        list.push({
          id: `${pre}->${mod.slug}`,
          source: pre,
          target: mod.slug,
          type: "smoothstep",
          animated: onHoverPath || mod.slug === selectedSlug || pre === selectedSlug,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: activeEdge ? "#C0512F" : "#7A7168",
          },
          style: {
            stroke: activeEdge ? "#C0512F" : "#7A7168",
            strokeWidth: onHoverPath || mod.slug === selectedSlug ? 2.4 : activeEdge ? 2.0 : 1.4,
            opacity,
            transition: "opacity 160ms ease",
          },
        });
      }
    }
    return list;
  }, [visibleModules, getStatus, selectedSlug, highlightedSet]);

  const handleTrackSwitch = (nextTrack: TrackId | "all") => {
    setTrackFilter(nextTrack);
    setCollapsedRoots(new Set());
    const targetList =
      nextTrack === "all"
        ? EPOCH_MODULES
        : EPOCH_MODULES.filter((m) => m.track === nextTrack);
    setTimeout(() => {
      fitView({
        nodes: targetList.slice(0, 24).map((m) => ({ id: m.slug })),
        padding: 0.25,
        duration: 400,
      });
    }, 80);
  };

  useEffect(() => {
    const t = setTimeout(() => {
      fitView({ nodes: [{ id: selectedSlug }], padding: 0.35, duration: 350, maxZoom: 1.05 });
    }, 100);
    return () => clearTimeout(t);
  }, [selectedSlug, fitView]);

  return (
    <div className="space-y-3">
      {/* Toolbar above graph canvas: zero overlap on mobile or desktop */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleTrackSwitch("all")}
            className={`rounded-[8px] px-2.5 py-1.5 text-[11px] font-medium ${
              trackFilter === "all"
                ? "bg-accent text-white"
                : "border border-subtle bg-surface text-ink-secondary hover:text-ink"
            }`}
          >
            All ({EPOCH_MODULES.length})
          </button>
          {EPOCH_TRACKS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => handleTrackSwitch(t.id)}
              className={`rounded-[8px] px-2.5 py-1.5 text-[11px] font-medium ${
                trackFilter === t.id
                  ? "bg-accent text-white"
                  : "border border-subtle bg-surface text-ink-secondary hover:text-ink"
              }`}
            >
              {t.code} · {t.labelEn}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-[8px] border border-subtle bg-surface p-0.5">
            <button
              type="button"
              onClick={() => setIoaiOnly(false)}
              className={`rounded-[6px] px-2.5 py-1 text-[11px] font-medium ${
                !ioaiOnly ? "bg-elevated text-ink" : "text-ink-muted hover:text-ink"
              }`}
            >
              Semua Jalur AI
            </button>
            <button
              type="button"
              onClick={() => setIoaiOnly(true)}
              className={`rounded-[6px] px-2.5 py-1 text-[11px] font-medium ${
                ioaiOnly ? "bg-forest text-white" : "text-ink-muted hover:text-ink"
              }`}
            >
              Jalur IOAI / EKKA 2027
            </button>
          </div>
          {collapsedRoots.size > 0 && (
            <button
              type="button"
              onClick={() => setCollapsedRoots(new Set())}
              className="rounded-[8px] border border-accent-border bg-surface px-2.5 py-1 font-mono text-[11px] text-accent-ink"
            >
              Buka Semua Cabang
            </button>
          )}
          <span className="font-mono text-[11px] text-ink-muted">
            {nodes.length} modules · {edges.length} branches
          </span>
        </div>
      </div>

      <div className="h-[600px] w-full min-w-0 rounded-[16px] border border-subtle bg-canvas overflow-hidden">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.16 }}
          minZoom={0.12}
          maxZoom={1.6}
          proOptions={{ hideAttribution: true }}
        >
          <Panel position="top-right" className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => zoomIn({ duration: 200 })}
              aria-label="Zoom in graph"
              className="rounded-[8px] border border-subtle bg-surface px-2.5 py-1 font-mono text-[12px] text-ink hover:border-accent-border"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => zoomOut({ duration: 200 })}
              aria-label="Zoom out graph"
              className="rounded-[8px] border border-subtle bg-surface px-2.5 py-1 font-mono text-[12px] text-ink hover:border-accent-border"
            >
              -
            </button>
            <button
              type="button"
              onClick={() => fitView({ padding: 0.18, duration: 350 })}
              className="rounded-[8px] border border-subtle bg-surface px-2.5 py-1 text-[11px] text-ink-secondary hover:text-ink"
            >
              Fit Graph
            </button>
          </Panel>

          <MiniMap
            pannable
            zoomable
            nodeColor={(n) => {
              const d = n.data as GraphNodeData | undefined;
              if (d?.status === "completed") return "#2F5B4F";
              if (d?.isSelected) return "#C0512F";
              return "#6E655E";
            }}
            maskColor="rgba(22, 21, 19, 0.45)"
            style={{
              backgroundColor: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "10px",
            }}
          />
        </ReactFlow>
      </div>
    </div>
  );
};

interface BranchingRoadmapProps {
  initialNodeParam?: string | null;
}

export const BranchingRoadmap: React.FC<BranchingRoadmapProps> = ({
  initialNodeParam,
}) => {
  const { dict, locale } = useTranslation();
  const completedModules = useEpochStore((s) => s.completedModules);
  const inProgressModules = useEpochStore((s) => s.inProgressModules);
  const solvedProblems = useEpochStore((s) => s.solvedProblems);

  const [trackFilter, setTrackFilter] = useState<TrackId | "all">("all");
  const [selectedSlug, setSelectedSlug] = useState<string>(() =>
    resolveRoadmapTargetSlug(initialNodeParam)
  );
  const [activeVideoIdx, setActiveVideoIdx] = useState(0);

  useEffect(() => {
    if (initialNodeParam) {
      setSelectedSlug(resolveRoadmapTargetSlug(initialNodeParam));
    }
  }, [initialNodeParam]);

  useEffect(() => {
    setActiveVideoIdx(0);
  }, [selectedSlug]);

  const selectedModule = useMemo(
    () => EPOCH_MODULES.find((m) => m.slug === selectedSlug) ?? EPOCH_MODULES[0],
    [selectedSlug]
  );

  const downstreamBranches = useMemo(
    () => EPOCH_MODULES.filter((m) => m.prerequisites.includes(selectedModule.slug)),
    [selectedModule.slug]
  );

  const nodeAliases = useMemo(
    () => getNodeKeysForEpochSlug(selectedModule.slug),
    [selectedModule.slug]
  );

  const drawerVideos = useMemo(() => {
    const modVids = getVideosForModule(selectedModule.slug);
    const seriesVids = getVideosForNode(nodeAliases);
    const infermlVids = getInfermlVideosForModule([selectedModule.slug, ...nodeAliases], 4);
    const seen = new Set<string>();
    const combined = [];
    for (const v of [...modVids, ...infermlVids, ...seriesVids]) {
      if (seen.has(v.youtubeId)) continue;
      seen.add(v.youtubeId);
      combined.push(v);
    }
    return combined.slice(0, 6);
  }, [selectedModule.slug, nodeAliases]);

  const drawerIoaiChunks = useMemo(
    () => getIoaiChunksForModule(selectedModule.slug, 2),
    [selectedModule.slug]
  );

  const drawerNotebooks = useMemo(
    () => getNotebooksForNode(nodeAliases).slice(0, 3),
    [nodeAliases]
  );

  const drawerLinks = useMemo(
    () => getLinksForNode(nodeAliases).slice(0, 4),
    [nodeAliases]
  );

  const drawerLessons = useMemo(
    () => getLessonsForNode(nodeAliases).slice(0, 1),
    [nodeAliases]
  );

  const problemStatsByModule = useMemo(() => {
    const map: Record<string, { solved: number; total: number }> = {};
    for (const mod of EPOCH_MODULES) {
      const probs = PROBLEM_BANK.filter((p) => p.moduleSlug === mod.slug);
      const solved = probs.filter((p) => Boolean(solvedProblems[p.id])).length;
      map[mod.slug] = { solved, total: probs.length };
    }
    return map;
  }, [solvedProblems]);

  const getStatus = useCallback(
    (mod: EpochModule): ModuleStatus => {
      if (completedModules.includes(mod.slug)) return "completed";
      const stats = problemStatsByModule[mod.slug];
      if (inProgressModules.includes(mod.slug) || (stats && stats.solved > 0)) {
        return "in_progress";
      }
      return "unstarted";
    },
    [completedModules, inProgressModules, problemStatsByModule]
  );

  const activeDrawerVideo = drawerVideos[activeVideoIdx] ?? drawerVideos[0];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left 8 columns: Interactive Dagre + ReactFlow Branching Graph */}
      <div className="lg:col-span-8 min-w-0">
        <ReactFlowProvider>
          <GraphCanvasInner
            trackFilter={trackFilter}
            setTrackFilter={setTrackFilter}
            selectedSlug={selectedSlug}
            setSelectedSlug={setSelectedSlug}
            getStatus={getStatus}
            problemStatsByModule={problemStatsByModule}
          />
        </ReactFlowProvider>
      </div>

      {/* Right 4 columns: Integrated 4-Section Node Drawer / Inspector */}
      <aside className="lg:col-span-4 min-w-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedModule.slug}
            {...TAB_CONTENT_TRANSITION}
            className="epoch-card lg:sticky lg:top-16 space-y-5 max-h-[82vh] overflow-y-auto"
          >
            {/* 1. Ringkasan Materi & Tombol Buka Pelajaran */}
            <div className="space-y-3 border-b border-subtle pb-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[12px] text-accent-ink">
                  EPOCH {String(selectedModule.epochNumber).padStart(2, "0")}
                </span>
                <span className="epoch-meta-tag text-forest-ink">
                  {getStatus(selectedModule) === "completed"
                    ? dict.roadmap.completed
                    : getStatus(selectedModule) === "in_progress"
                    ? dict.roadmap.inProgress
                    : dict.roadmap.unstarted}
                </span>
              </div>

              <h2 className="text-[24px] font-normal leading-snug text-ink">
                {locale === "id" ? selectedModule.titleId : selectedModule.title}
              </h2>
              <p className="text-[14px] leading-relaxed text-ink-secondary">
                {locale === "id" ? selectedModule.summaryId : selectedModule.summary}
              </p>

              {drawerLessons.length > 0 && (
                <p className="rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-[12px] text-ink-secondary">
                  {drawerLessons[0].whyItMatters.outcome}
                </p>
              )}

              {drawerIoaiChunks.length > 0 && (
                <div className="rounded-[10px] border border-accent-border/40 bg-canvas px-3 py-2 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-accent-ink uppercase">
                      Modul Resmi IOAI Indonesia
                    </span>
                    <Link
                      href={`/ioai/modul/${drawerIoaiChunks[0].moduleId}/${drawerIoaiChunks[0].chapterSlug}`}
                      className="font-mono text-[10px] text-ink-secondary hover:text-ink"
                    >
                      Baca
                    </Link>
                  </div>
                  <p className="text-[12px] font-medium text-ink">
                    {drawerIoaiChunks[0].heading}
                  </p>
                </div>
              )}

              <dl className="space-y-2 pt-1 text-[12px]">
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-ink-muted">{dict.roadmap.estimatedTime}</dt>
                  <dd className="font-serif-num text-[15px] text-ink">
                    {selectedModule.readingMinutes} min
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-ink-muted">{dict.roadmap.prerequisites}</dt>
                  <dd className="flex flex-wrap justify-end gap-1">
                    {selectedModule.prerequisites.length === 0
                      ? dict.roadmap.none
                      : selectedModule.prerequisites.map((slug) => {
                          const match = EPOCH_MODULES.find((m) => m.slug === slug);
                          return (
                            <button
                              key={slug}
                              type="button"
                              onClick={() => setSelectedSlug(slug)}
                              className="rounded-[6px] border border-subtle bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-ink hover:border-accent-border"
                            >
                              {match ? `E${String(match.epochNumber).padStart(2, "0")}` : slug}
                            </button>
                          );
                        })}
                  </dd>
                </div>
                {downstreamBranches.length > 0 && (
                  <div className="flex items-baseline justify-between gap-2">
                    <dt className="text-ink-muted">
                      {locale === "id" ? "Cabang Lanjutan" : "Next Branches"}
                    </dt>
                    <dd className="flex flex-wrap justify-end gap-1">
                      {downstreamBranches.map((child) => (
                        <button
                          key={child.slug}
                          type="button"
                          onClick={() => setSelectedSlug(child.slug)}
                          className="rounded-[6px] border border-subtle bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-forest-ink hover:border-forest-ink"
                        >
                          E{String(child.epochNumber).padStart(2, "0")}
                        </button>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href={`/kurikulum?module=${encodeURIComponent(selectedModule.slug)}`}
                  className="epoch-btn-primary flex-1 text-center text-[12px] py-2 px-3 no-underline"
                >
                  {dict.roadmap.openModule}
                </Link>
                <Link
                  href={`/labs?module=${encodeURIComponent(selectedModule.slug)}`}
                  className="epoch-btn-secondary text-center text-[12px] py-2 px-3 no-underline"
                >
                  {dict.roadmap.jumpToLab}
                </Link>
              </div>
            </div>

            {/* 2. Daftar Video Kuliah Terverifikasi */}
            <div className="space-y-2.5 border-b border-subtle pb-4">
              <div className="flex items-center justify-between">
                <span className="epoch-meta-tag text-forest-ink">
                  Video Kuliah Terverifikasi
                </span>
                <span className="font-mono text-[10px] text-ink-muted">
                  {drawerVideos.length} video
                </span>
              </div>
              {activeDrawerVideo && (
                <div className="overflow-hidden rounded-[12px] border border-subtle bg-canvas">
                  <StreamVideoPlayer video={activeDrawerVideo} />
                </div>
              )}
              {drawerVideos.length > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  {drawerVideos.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setActiveVideoIdx(idx)}
                      className={`rounded-[8px] px-2 py-1 text-[10px] font-medium ${
                        idx === activeVideoIdx
                          ? "bg-accent text-white"
                          : "border border-subtle bg-canvas text-ink-secondary hover:text-ink"
                      }`}
                    >
                      {idx + 1}. {v.seriesName}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 3. Notebook Praktik Terkait */}
            <div className="space-y-2 border-b border-subtle pb-4">
              <div className="flex items-center justify-between">
                <span className="epoch-meta-tag text-accent-ink">
                  Notebook Praktik Terkait
                </span>
                <Link href="/notebooks" className="text-[11px] text-ink-secondary hover:text-ink">
                  Semua
                </Link>
              </div>
              <div className="space-y-1.5">
                {drawerNotebooks.map((nb) => (
                  <Link
                    key={nb.id}
                    href={`/notebooks?open=${encodeURIComponent(nb.id)}`}
                    className="block rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-left no-underline hover:border-accent-border"
                  >
                    <div className="truncate text-[12px] font-medium text-ink">
                      {nb.title}
                    </div>
                    <div className="font-mono text-[10px] text-ink-muted">
                      {nb.repoName} · {nb.codeCellCount} sel
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* 4. Tautan Referensi Terkait */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="epoch-meta-tag text-forest-ink">
                  Tautan Referensi Terkait
                </span>
                <Link href="/useful-links" className="text-[11px] text-ink-secondary hover:text-ink">
                  Useful Links
                </Link>
              </div>
              <div className="space-y-1.5">
                {drawerLinks.map((lk) => (
                  <a
                    key={lk.id}
                    href={lk.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-[10px] border border-subtle bg-canvas px-3 py-2 no-underline hover:border-forest-ink"
                  >
                    <div className="truncate text-[12px] font-medium text-ink">
                      {lk.title}
                    </div>
                    <div className="font-mono text-[10px] text-ink-muted truncate">
                      {lk.sourceDomain} · {lk.type}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </aside>
    </div>
  );
};
