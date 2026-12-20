"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dagre from "dagre";
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  MS_DSFB_EXAMPLES,
  MS_DSFB_MANIFEST,
  MS_DSFB_NOTEBOOKS,
  getMsDsfbDatasetBySlug,
  getMsDsfbLessonBySlug,
  type MsDsfbLessonMeta,
} from "@/data/ms-dsfb";
import {
  loadMsDsfbProgress,
  setMsDsfbRoadmapStatus,
  type MsDsfbProgressState,
  type MsDsfbRoadmapStatus,
} from "@/lib/msDsfbProgress";
import { copyMsDsfbNotebookToStudio } from "@/lib/msDsfbNotebookActions";

interface MsNodeData {
  id: string;
  label: string;
  sublabel: string;
  sectionId: string;
  status: MsDsfbRoadmapStatus;
  kind: "root" | "lesson" | "examples";
  dimmed: boolean;
  isSectionHead?: boolean;
  collapsed?: boolean;
  onToggleCollapse?: (sectionId: string) => void;
  [key: string]: unknown;
}

const NODE_WIDTH = 224;
const NODE_HEIGHT = 74;

const MsDsfbNodeCard: React.FC<NodeProps> = ({ data }) => {
  const d = data as MsNodeData;
  const isDone = d.status === "done";
  const isProgress = d.status === "in_progress";
  const borderColor = isDone
    ? "#2F5B4F"
    : isProgress
    ? "#C0512F"
    : d.kind === "root"
    ? "#1C1A17"
    : "rgba(28, 26, 23, 0.16)";

  return (
    <div
      style={{
        width: NODE_WIDTH,
        minHeight: NODE_HEIGHT,
        opacity: d.dimmed ? 0.22 : 1,
        backgroundColor: d.kind === "root" ? "#1C1A17" : "#FFFFFF",
        color: d.kind === "root" ? "#FAF7F2" : "#1C1A17",
        border: `1.5px solid ${borderColor}`,
        borderRadius: 12,
        padding: "10px 12px",
        transition: "opacity 160ms ease, border-color 160ms ease",
      }}
    >
      <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p
            className="font-mono text-[10px] uppercase tracking-wider truncate"
            style={{
              color:
                d.kind === "root"
                  ? "#ABA49A"
                  : isDone
                  ? "#2F5B4F"
                  : isProgress
                  ? "#C0512F"
                  : "#8A817A",
            }}
          >
            {d.sublabel}
          </p>
          <p className="mt-1 line-clamp-2 font-serif text-[14px] font-normal leading-snug">
            {d.label}
          </p>
        </div>
        {d.isSectionHead && d.onToggleCollapse && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              d.onToggleCollapse?.(d.sectionId);
            }}
            aria-label={d.collapsed ? "Bentangkan bagian" : "Lipat bagian"}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-[12px]"
            style={{
              borderColor: "rgba(28, 26, 23, 0.16)",
              backgroundColor: "#FAF7F2",
              color: "#1C1A17",
            }}
          >
            {d.collapsed ? "+" : "-"}
          </button>
        )}
      </div>
      <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
    </div>
  );
};

const NODE_TYPES = { msNode: MsDsfbNodeCard };

const BASE_EDGES: Array<{ source: string; target: string }> = [
  { source: "ms-root", target: "ms-examples" },
  { source: "ms-root", target: "01-defining-data-science" },
  // Section 1
  { source: "01-defining-data-science", target: "02-ethics" },
  { source: "02-ethics", target: "03-defining-data" },
  { source: "03-defining-data", target: "04-stats-and-probability" },
  // Section 2 parallel branches
  { source: "04-stats-and-probability", target: "05-relational-databases" },
  { source: "05-relational-databases", target: "06-non-relational" },
  { source: "04-stats-and-probability", target: "07-python" },
  { source: "07-python", target: "08-data-preparation" },
  // Rejoin Section 3
  { source: "06-non-relational", target: "09-visualization-quantities" },
  { source: "08-data-preparation", target: "09-visualization-quantities" },
  { source: "09-visualization-quantities", target: "10-visualization-distributions" },
  { source: "10-visualization-distributions", target: "11-visualization-proportions" },
  { source: "11-visualization-proportions", target: "12-visualization-relationships" },
  { source: "12-visualization-relationships", target: "13-meaningful-visualizations" },
  // Section 4
  { source: "13-meaningful-visualizations", target: "14-introduction" },
  { source: "14-introduction", target: "15-analyzing" },
  { source: "15-analyzing", target: "16-communication" },
  // Section 5 & 6 branches
  { source: "16-communication", target: "17-introduction" },
  { source: "17-introduction", target: "18-low-code" },
  { source: "18-low-code", target: "19-azure" },
  { source: "16-communication", target: "20-real-world-examples" },
];

const SECTION_HEADS: Record<string, string> = {
  "01-defining-data-science": "1-Introduction",
  "05-relational-databases": "2-Working-With-Data",
  "09-visualization-quantities": "3-Data-Visualization",
  "14-introduction": "4-Data-Science-Lifecycle",
  "17-introduction": "5-Data-Science-In-Cloud",
};

function computeHighlightedSet(hoveredId: string | null, edges: Array<{ source: string; target: string }>): Set<string> | null {
  if (!hoveredId) return null;
  const set = new Set<string>([hoveredId]);

  // Traverse ancestors
  const qUp = [hoveredId];
  while (qUp.length > 0) {
    const cur = qUp.pop()!;
    for (const e of edges) {
      if (e.target === cur && !set.has(e.source)) {
        set.add(e.source);
        qUp.push(e.source);
      }
    }
  }

  // Traverse descendants
  const qDown = [hoveredId];
  while (qDown.length > 0) {
    const cur = qDown.pop()!;
    for (const e of edges) {
      if (e.source === cur && !set.has(e.target)) {
        set.add(e.target);
        qDown.push(e.target);
      }
    }
  }
  return set;
}

export const MsDsfbRoadmap: React.FC = () => {
  const router = useRouter();
  const [progress, setProgress] = useState<MsDsfbProgressState>({
    completedLessons: [],
    quizScores: {},
    roadmapStates: {},
  });
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copyingNbId, setCopyingNbId] = useState<string | null>(null);

  useEffect(() => {
    setProgress(loadMsDsfbProgress());
    const onSync = () => setProgress(loadMsDsfbProgress());
    window.addEventListener("epoch-ms-dsfb-progress-updated", onSync);
    return () => window.removeEventListener("epoch-ms-dsfb-progress-updated", onSync);
  }, []);

  const toggleCollapse = useCallback((sectionId: string) => {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) next.delete(sectionId);
      else next.add(sectionId);
      return next;
    });
  }, []);

  const { nodes, edges } = useMemo(() => {
    const visibleLessons = MS_DSFB_MANIFEST.lessons.filter((les) => {
      const isHead = SECTION_HEADS[les.id] === les.sectionId;
      if (collapsedSections.has(les.sectionId) && !isHead) return false;
      return true;
    });
    const visibleIds = new Set<string>(["ms-root", "ms-examples", ...visibleLessons.map((l) => l.id)]);

    const activeEdges = BASE_EDGES.filter((e) => visibleIds.has(e.source) && visibleIds.has(e.target));
    const highlighted = computeHighlightedSet(hoveredId, activeEdges);

    const g = new dagre.graphlib.Graph();
    g.setDefaultEdgeLabel(() => ({}));
    g.setGraph({
      rankdir: "LR",
      ranker: "network-simplex",
      ranksep: 165,
      nodesep: 58,
      marginx: 40,
      marginy: 40,
    });

    const nodeEntries: Array<{ id: string; data: MsNodeData }> = [
      {
        id: "ms-root",
        data: {
          id: "ms-root",
          label: "Start: Data Science Foundations",
          sublabel: "Microsoft DS · 10 Minggu",
          sectionId: "root",
          status: progress.completedLessons.length >= 20 ? "done" : progress.completedLessons.length > 0 ? "in_progress" : "todo",
          kind: "root",
          dimmed: highlighted ? !highlighted.has("ms-root") : false,
        },
      },
      {
        id: "ms-examples",
        data: {
          id: "ms-examples",
          label: "Beginner Examples (5 Starter Scripts)",
          sublabel: "Jalur Cepat Opsional",
          sectionId: "examples",
          status: "todo",
          kind: "examples",
          dimmed: highlighted ? !highlighted.has("ms-examples") : false,
        },
      },
      ...visibleLessons.map((les) => {
        const st: MsDsfbRoadmapStatus = progress.completedLessons.includes(les.id)
          ? "done"
          : progress.roadmapStates[les.id] || "todo";
        const isHead = Boolean(SECTION_HEADS[les.id]);
        return {
          id: les.id,
          data: {
            id: les.id,
            label: `${String(les.lessonNumber).padStart(2, "0")} ${les.title}`,
            sublabel: `${les.weekRange} · ${les.sectionTitle.split(" ").slice(0, 2).join(" ")}`,
            sectionId: les.sectionId,
            status: st,
            kind: "lesson" as const,
            dimmed: highlighted ? !highlighted.has(les.id) : false,
            isSectionHead: isHead,
            collapsed: collapsedSections.has(les.sectionId),
            onToggleCollapse: toggleCollapse,
          },
        };
      }),
    ];

    for (const item of nodeEntries) {
      g.setNode(item.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
    }
    for (const e of activeEdges) {
      g.setEdge(e.source, e.target);
    }
    dagre.layout(g);

    const flowNodes: Node[] = nodeEntries.map((item) => {
      const pos = g.node(item.id);
      return {
        id: item.id,
        type: "msNode",
        position: { x: pos.x - NODE_WIDTH / 2, y: pos.y - NODE_HEIGHT / 2 },
        data: item.data,
      };
    });

    const flowEdges: Edge[] = activeEdges.map((e) => {
      const activeEdge = !highlighted || (highlighted.has(e.source) && highlighted.has(e.target));
      return {
        id: `${e.source}->${e.target}`,
        source: e.source,
        target: e.target,
        type: "smoothstep",
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: activeEdge ? "#2F5B4F" : "rgba(138, 129, 122, 0.25)",
          width: 14,
          height: 14,
        },
        style: {
          stroke: activeEdge ? "#2F5B4F" : "rgba(138, 129, 122, 0.2)",
          strokeWidth: activeEdge ? 1.8 : 1.1,
        },
      };
    });

    return { nodes: flowNodes, edges: flowEdges };
  }, [progress, collapsedSections, hoveredId, toggleCollapse]);

  const selectedLesson: MsDsfbLessonMeta | null =
    selectedId && selectedId !== "ms-root" && selectedId !== "ms-examples"
      ? getMsDsfbLessonBySlug(selectedId) ?? null
      : null;

  const linkedNotebooks = selectedLesson
    ? MS_DSFB_NOTEBOOKS.filter((n) => selectedLesson.linkedNotebookIds.includes(n.id))
    : [];

  const handleCopyNotebook = async (nbId: string) => {
    const meta = MS_DSFB_NOTEBOOKS.find((n) => n.id === nbId);
    if (!meta) return;
    setCopyingNbId(nbId);
    try {
      const created = await copyMsDsfbNotebookToStudio(meta);
      router.push(`/notebooks/${encodeURIComponent(created.id)}`);
    } finally {
      setCopyingNbId(null);
    }
  };

  const handleStatusChange = (slug: string, status: MsDsfbRoadmapStatus) => {
    const next = setMsDsfbRoadmapStatus(slug, status);
    setProgress(next);
  };

  return (
    <div className="relative h-[calc(100vh-220px)] min-h-[540px] w-full overflow-hidden rounded-[16px] border border-subtle bg-canvas">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={NODE_TYPES}
        fitView
        fitViewOptions={{ padding: 0.14 }}
        minZoom={0.28}
        maxZoom={1.5}
        onNodeMouseEnter={(_, node) => setHoveredId(node.id)}
        onNodeMouseLeave={() => setHoveredId(null)}
        onNodeClick={(_, node) => {
          if (node.id === "ms-examples") {
            router.push("/ms-dsfb/examples");
            return;
          }
          if (node.id !== "ms-root") {
            setSelectedId(node.id);
          }
        }}
      >
        <Background gap={22} size={1} color="rgba(28, 26, 23, 0.08)" />
        <Controls showInteractive={false} />
      </ReactFlow>

      {/* Compact Legend */}
      <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2 rounded-[10px] border border-subtle bg-surface px-3 py-1.5 font-mono text-[10px] text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "#2F5B4F" }} /> Selesai
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "#C0512F" }} /> Sedang Dipelajari
        </span>
        <span>Arahkan kursor untuk sorot jalur</span>
      </div>

      {/* Right Slide-Over Drawer */}
      {selectedLesson && (
        <aside
          aria-label="Detail Node Roadmap"
          className="absolute inset-y-0 right-0 z-20 flex w-full max-w-[380px] flex-col border-l border-subtle bg-surface-elevated shadow-xl"
        >
          <div className="flex items-start justify-between gap-3 border-b border-subtle px-5 py-4">
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-wider text-forest-ink">
                {selectedLesson.sectionTitle} · {selectedLesson.weekRange}
              </p>
              <h2 className="mt-1 font-serif text-[22px] font-normal leading-snug text-ink">
                {selectedLesson.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Tutup panel detail"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-subtle bg-canvas text-[15px] text-ink-secondary hover:text-ink"
            >
              &times;
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
            <div className="flex flex-wrap gap-2 font-mono text-[11px] text-ink-muted">
              <span className="rounded-full border border-subtle bg-canvas px-2.5 py-0.5">
                Lesson {selectedLesson.lessonNumber} / 20
              </span>
              <span className="rounded-full border border-subtle bg-canvas px-2.5 py-0.5">
                ~{selectedLesson.estimatedMinutes} menit baca
              </span>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                Status Progres
              </p>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {(
                  [
                    ["todo", "Belum"],
                    ["in_progress", "Proses"],
                    ["done", "Selesai"],
                  ] as const
                ).map(([st, label]) => {
                  const cur = progress.completedLessons.includes(selectedLesson.id)
                    ? "done"
                    : progress.roadmapStates[selectedLesson.id] || "todo";
                  const active = cur === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusChange(selectedLesson.id, st)}
                      className="min-h-[34px] rounded-[8px] border text-[12px] font-medium transition-colors"
                      style={{
                        borderColor: active
                          ? st === "done"
                            ? "#2F5B4F"
                            : "#C0512F"
                          : "rgba(28, 26, 23, 0.14)",
                        backgroundColor: active
                          ? st === "done"
                            ? "rgba(47, 91, 79, 0.1)"
                            : "rgba(192, 81, 47, 0.08)"
                          : "#FAF7F2",
                        color: active
                          ? st === "done"
                            ? "#2F5B4F"
                            : "#C0512F"
                          : "#8A817A",
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <Link
                href={`/ms-dsfb/lesson/${selectedLesson.id}`}
                className="epoch-btn-primary flex min-h-[42px] w-full items-center justify-center text-[13px] no-underline"
              >
                Baca Materi Lengkap
              </Link>
              <Link
                href={`/ms-dsfb/lesson/${selectedLesson.id}#quiz`}
                className="epoch-btn-secondary flex min-h-[40px] w-full items-center justify-center text-[13px] no-underline"
              >
                Kerjakan Kuis (Pre/Post)
              </Link>
            </div>

            {linkedNotebooks.length > 0 && (
              <div className="border-t border-subtle pt-4 space-y-2.5">
                <h3 className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  Notebook Praktik ({linkedNotebooks.length})
                </h3>
                {linkedNotebooks.map((nb) => (
                  <div
                    key={nb.id}
                    className="rounded-[10px] border border-subtle bg-canvas p-3 space-y-2"
                  >
                    <p className="text-[13px] font-medium text-ink">{nb.title}</p>
                    <p className="font-mono text-[10px] text-ink-muted">
                      {nb.isSolution ? "Solution" : "Starter"} · {nb.cellCount} sel
                    </p>
                    <button
                      type="button"
                      disabled={copyingNbId === nb.id}
                      onClick={() => void handleCopyNotebook(nb.id)}
                      className="min-h-[34px] w-full rounded-[8px] border border-accent-border bg-surface text-[12px] font-medium text-accent-ink hover:bg-surface-elevated disabled:opacity-50"
                    >
                      {copyingNbId === nb.id ? "Menyalin..." : "Copy & Edit ke My Notebooks"}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {selectedLesson.linkedDatasetSlugs.length > 0 && (
              <div className="border-t border-subtle pt-4 space-y-2">
                <h3 className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  Dataset Terkait
                </h3>
                <ul className="space-y-1.5">
                  {selectedLesson.linkedDatasetSlugs.map((dsSlug) => {
                    const ds = getMsDsfbDatasetBySlug(dsSlug);
                    if (!ds) return null;
                    return (
                      <li
                        key={ds.slug}
                        className="flex items-center justify-between gap-2 rounded-[8px] border border-subtle bg-canvas px-3 py-2 font-mono text-[11px]"
                      >
                        <span className="truncate text-ink">{ds.filename}</span>
                        <a
                          href={ds.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="shrink-0 text-accent-ink hover:underline"
                        >
                          CSV
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </aside>
      )}

      {selectedId === "ms-examples" && (
        <aside className="absolute inset-y-0 right-0 z-20 flex w-full max-w-[360px] flex-col border-l border-subtle bg-surface-elevated p-5 shadow-xl">
          <p className="font-mono text-[10px] uppercase text-forest-ink">Jalur Cepat</p>
          <h2 className="mt-1 font-serif text-[22px] text-ink">Beginner Examples</h2>
          <p className="mt-2 text-[13px] text-ink-secondary">
            {MS_DSFB_EXAMPLES.length} skrip Python ringkas untuk memulai analisis data.
          </p>
          <Link href="/ms-dsfb/examples" className="epoch-btn-primary mt-4 flex min-h-[40px] items-center justify-center text-[13px] no-underline">
            Buka Semua Examples
          </Link>
        </aside>
      )}
    </div>
  );
};
