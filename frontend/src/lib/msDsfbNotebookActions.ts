"use client";

import {
  getMsDsfbDatasetBySlug,
  getMsDsfbNotebookContent,
  type MsDsfbExample,
  type MsDsfbNotebookMeta,
} from "@/data/ms-dsfb";
import {
  createStudioNotebook,
  makeCellId,
  type AttachedDatasetRecord,
  type NotebookCellRecord,
} from "@/lib/notebooksStore";

export async function copyMsDsfbNotebookToStudio(nb: MsDsfbNotebookMeta) {
  const raw = getMsDsfbNotebookContent(nb.id);
  const cells: NotebookCellRecord[] = raw?.cells?.length
    ? raw.cells.map((c) => ({
        id: makeCellId(),
        kind: c.cell_type === "markdown" ? "markdown" : "code",
        content: Array.isArray(c.source) ? c.source.join("") : String(c.source || ""),
      }))
    : [
        {
          id: makeCellId(),
          kind: "markdown",
          content: `# ${nb.title}\nSumber: [GitHub MS-DSFB](${nb.githubUrl})`,
        },
        {
          id: makeCellId(),
          kind: "code",
          content: "# Notebook siap dijalankan\nimport pandas as pd\n",
        },
      ];

  const attachedDatasets: AttachedDatasetRecord[] = [];
  for (const dsSlug of nb.datasets) {
    const entry = getMsDsfbDatasetBySlug(dsSlug);
    if (!entry) continue;
    attachedDatasets.push({
      id: entry.id,
      slug: entry.slug,
      title: entry.title,
      mountPath: `/epoch/input/ms-dsfb`,
      sourceType: "url",
      sourceUrl: entry.sourceUrl,
      format: entry.format,
      files: [
        {
          name: entry.filename,
          mountPath: entry.mountPath,
          sizeBytes: entry.sizeBytes,
        },
      ],
    });
  }

  const sourceLabel = nb.lessonSlug
    ? `MS-DSFB - ${nb.lessonSlug}`
    : `MS-DSFB - ${nb.sectionTitle}`;
  const sourceUrl = nb.lessonSlug ? `/ms-dsfb/lesson/${nb.lessonSlug}` : nb.githubUrl;

  return createStudioNotebook({
    title: nb.title,
    description: `${nb.sectionTitle}${nb.isSolution ? " (Solution)" : " (Starter)"} dari kurikulum Microsoft Data Science for Beginners.`,
    category: "eksplorasi",
    tags: ["ms-dsfb", ...nb.detectedLibraries.slice(0, 4).map((l) => l.toLowerCase())],
    sourceLabel,
    sourceUrl,
    defaultRuntime: "browser",
    attachedDatasets,
    cells,
  });
}

export async function copyMsDsfbExampleToStudio(ex: MsDsfbExample) {
  return createStudioNotebook({
    title: `MS-DSFB Example: ${ex.title}`,
    description: ex.description,
    category: "eksplorasi",
    tags: ["ms-dsfb", "example", "python"],
    sourceLabel: `MS-DSFB Examples - ${ex.filename}`,
    sourceUrl: "/ms-dsfb/examples",
    defaultRuntime: "browser",
    cells: [
      {
        id: makeCellId(),
        kind: "markdown",
        content: `## ${ex.title}\n${ex.description}\n\nSumber: [examples/${ex.filename}](${ex.githubUrl})`,
      },
      {
        id: makeCellId(),
        kind: "code",
        content: ex.code,
      },
    ],
  });
}
