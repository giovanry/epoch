"use client";

import { consumePendingNotebook } from "@/lib/ioaiProgress";
import type { IngestedNotebook } from "@/types/content";

export type NotebookCategorySlug = "eksplorasi" | "ioai" | "eksperimen" | "kompetisi";
export type NotebookRuntimeTarget = "browser" | "companion" | "colab";

export interface NotebookCellRecord {
  id: string;
  kind: "code" | "markdown";
  content: string;
  collapsedInput?: boolean;
  collapsedOutput?: boolean;
  stdout?: string;
  stderr?: string;
  executionTimeMs?: number;
  executionCount?: number;
  plotData?: string | null;
}

export interface AttachedDatasetRecord {
  id: string;
  slug: string;
  title: string;
  mountPath: string;
  sourceType: "curriculum" | "upload" | "url" | "kaggle";
  sourceUrl?: string;
  format?: string;
  inlineCsv?: string;
  files?: { name: string; mountPath: string; sizeBytes?: number }[];
}

export interface NotebookVersionRecord {
  version: number;
  label: string;
  savedAt: string;
  snapshotCellCount: number;
  cells?: NotebookCellRecord[];
}

export interface StudioNotebook {
  id: string;
  title: string;
  description: string;
  category: NotebookCategorySlug;
  tags: string[];
  sourceLabel: string | null;
  sourceUrl: string | null;
  linkedCurriculumId: string | null;
  linkedRoadmapNodeId: string | null;
  defaultRuntime: NotebookRuntimeTarget;
  attachedDatasets: AttachedDatasetRecord[];
  versions: NotebookVersionRecord[];
  cells: NotebookCellRecord[];
  driveFileId: string | null;
  isPublicShare: boolean;
  lastSyncedAt: string | null;
  createdAt: string;
  updatedAt: string;
  remoteBacked?: boolean;
}

export interface CurriculumDatasetPreset {
  id: string;
  slug: string;
  title: string;
  moduleTag: string;
  format: "csv" | "json";
  filename: string;
  description: string;
  rowsEstimate: string;
  inlineCsv: string;
}

export const CURRICULUM_DATASETS: CurriculumDatasetPreset[] = [
  {
    id: "ioai-iris-basics",
    slug: "ioai-iris-classification",
    title: "Iris Species Classification (Modul 2 / Clasifikasi)",
    moduleTag: "Modul 2 IOAI",
    format: "csv",
    filename: "iris_sample.csv",
    description: "Dataset klasik fitur kelopak dan mahkota bunga Iris untuk latihan regresi logistik & SVM.",
    rowsEstimate: "12 sampel ringkas (siap offline)",
    inlineCsv: [
      "sepal_length,sepal_width,petal_length,petal_width,species",
      "5.1,3.5,1.4,0.2,setosa",
      "4.9,3.0,1.4,0.2,setosa",
      "5.4,3.9,1.7,0.4,setosa",
      "4.6,3.4,1.4,0.3,setosa",
      "7.0,3.2,4.7,1.4,versicolor",
      "6.4,3.2,4.5,1.5,versicolor",
      "6.9,3.1,4.9,1.5,versicolor",
      "5.5,2.3,4.0,1.3,versicolor",
      "6.3,3.3,6.0,2.5,virginica",
      "5.8,2.7,5.1,1.9,virginica",
      "7.1,3.0,5.9,2.1,virginica",
      "6.5,3.0,5.8,2.2,virginica",
    ].join("\n"),
  },
  {
    id: "ioai-housing-reg",
    slug: "ioai-housing-regression",
    title: "Prediksi Harga Rumah Jabodetabek (Modul 2 / Regresi)",
    moduleTag: "Modul 2 IOAI",
    format: "csv",
    filename: "housing_jabodetabek.csv",
    description: "Fitur luas tanah, kamar tidur, jarak ke stasiun KRL, dan target harga dalam juta rupiah.",
    rowsEstimate: "10 sampel ringkas",
    inlineCsv: [
      "luas_m2,kamar_tidur,jarak_krl_km,usia_bangunan,harga_juta",
      "60,2,1.2,3,680",
      "72,3,2.5,5,790",
      "90,3,0.8,2,1150",
      "110,4,1.5,4,1420",
      "45,2,4.8,8,460",
      "135,4,0.6,1,1950",
      "84,3,3.1,6,880",
      "150,5,1.0,2,2300",
      "54,2,3.7,10,510",
      "96,3,1.9,3,1180",
    ].join("\n"),
  },
  {
    id: "ioai-diabetes-clean",
    slug: "ioai-pima-diabetes-prep",
    title: "Studi Kasus Diabetes & Praproses Nilai Hilang (Modul 2)",
    moduleTag: "Modul 2 Studi Kasus",
    format: "csv",
    filename: "diabetes_screening.csv",
    description: "Latihan imputasi nilai hilang, StandardScaler, dan evaluasi classification report.",
    rowsEstimate: "10 sampel + missing value",
    inlineCsv: [
      "glucose,bmi,age,insulin,outcome",
      "148,33.6,50,125,1",
      "85,26.6,31,,0",
      "183,23.3,32,0,1",
      "89,28.1,21,94,0",
      "137,,33,168,1",
      "116,25.6,30,110,0",
      "78,31.0,26,88,1",
      "115,35.3,29,,0",
      "197,30.5,53,543,1",
      "125,29.1,41,130,0",
    ].join("\n"),
  },
  {
    id: "ioai-nlp-sentimen",
    slug: "ioai-nlp-ulasan-id",
    title: "Sentimen Ulasan Produk & Film (Modul 5 NLP)",
    moduleTag: "Modul 5 IOAI",
    format: "csv",
    filename: "ulasan_sentimen.csv",
    description: "Korpus teks pendek berlabel positif/negatif untuk eksperimen TF-IDF dan Logistic Regression.",
    rowsEstimate: "10 kalimat berlabel",
    inlineCsv: [
      "id,teks,label",
      "1,\"Alur ceritanya rapi dan akting pemeran utama sangat memukau\",1",
      "2,\"Audio terlalu pelan dan transisi adegan terasa membingungkan\",0",
      "3,\"Penjelasan materi vektor dan matriks sangat mudah dipahami\",1",
      "4,\"Aplikasi sering berhenti saat membuka berkas besar\",0",
      "5,\"Visualisasi grafik konvergensi membantu memahami gradient descent\",1",
      "6,\"Dokumentasi kurang lengkap dan contoh kode sulit dijalankan\",0",
      "7,\"Baseline model cepat selesai dan hasilnya akurat\",1",
      "8,\"Waktu tunggu unduhan dataset sangat lambat\",0",
      "9,\"Struktur modul sangat terarah dari dasar hingga transformer\",1",
      "10,\"Format keluaran tidak sesuai dengan instruksi evaluasi\",0",
    ].join("\n"),
  },
  {
    id: "ekka-telemetry-anomaly",
    slug: "ekka-2026-sensor-anomaly",
    title: "Arsip EKKA/IOAI: Telemetry Sensor Anomaly",
    moduleTag: "Arena EKKA 2026",
    format: "csv",
    filename: "sensor_telemetry.csv",
    description: "Deret fitur sensor untuk latihan ROC-AUC baseline dan deteksi anomali.",
    rowsEstimate: "12 baris fitur numerik",
    inlineCsv: [
      "ts_idx,temp_c,voltage_v,vibration_hz,is_anomaly",
      "1,42.1,3.31,12.4,0",
      "2,42.4,3.30,12.8,0",
      "3,43.0,3.29,13.1,0",
      "4,68.5,2.74,41.2,1",
      "5,41.9,3.32,11.9,0",
      "6,42.7,3.30,12.5,0",
      "7,73.1,2.61,48.6,1",
      "8,43.2,3.28,13.0,0",
      "9,42.0,3.31,12.2,0",
      "10,65.9,2.80,39.4,1",
      "11,42.5,3.30,12.6,0",
      "12,42.2,3.31,12.1,0",
    ].join("\n"),
  },
];

const LOCAL_NOTEBOOKS_KEY = "epoch_studio_notebooks_v2";
const LEGACY_USER_NOTEBOOKS_KEY = "epoch_user_notebooks_v1";

export function makeCellId(): string {
  return `cell-${Math.random().toString(36).slice(2, 9)}`;
}

export function cellsToIpynb(nb: StudioNotebook): Record<string, unknown> {
  return {
    nbformat: 4,
    nbformat_minor: 5,
    metadata: {
      epochNotebookId: nb.id,
      title: nb.title,
      category: nb.category,
      sourceLabel: nb.sourceLabel,
      sourceUrl: nb.sourceUrl,
      kernelspec: {
        display_name: "Python 3 (Epoch Studio)",
        language: "python",
        name: "python3",
      },
      language_info: {
        name: "python",
        version: "3.11",
      },
    },
    cells: nb.cells.map((cell) => {
      if (cell.kind === "markdown") {
        return {
          cell_type: "markdown",
          metadata: {},
          source: cell.content.split("\n").map((ln, idx, arr) => (idx < arr.length - 1 ? `${ln}\n` : ln)),
        };
      }
      const outputs: unknown[] = [];
      if (cell.stdout) {
        outputs.push({
          output_type: "stream",
          name: "stdout",
          text: cell.stdout.split("\n").map((ln, idx, arr) => (idx < arr.length - 1 ? `${ln}\n` : ln)),
        });
      }
      if (cell.stderr) {
        outputs.push({
          output_type: "stream",
          name: "stderr",
          text: cell.stderr.split("\n").map((ln, idx, arr) => (idx < arr.length - 1 ? `${ln}\n` : ln)),
        });
      }
      if (cell.plotData && cell.plotData.startsWith("data:image/png;base64,")) {
        outputs.push({
          output_type: "display_data",
          data: { "image/png": cell.plotData.replace("data:image/png;base64,", "") },
          metadata: {},
        });
      }
      return {
        cell_type: "code",
        execution_count: cell.executionCount ?? null,
        metadata: {},
        outputs,
        source: cell.content.split("\n").map((ln, idx, arr) => (idx < arr.length - 1 ? `${ln}\n` : ln)),
      };
    }),
  };
}

export function ipynbToCells(raw: unknown): NotebookCellRecord[] {
  if (!raw || typeof raw !== "object") return [];
  const doc = raw as { cells?: Array<{ cell_type?: string; source?: string | string[] }> };
  if (!Array.isArray(doc.cells)) return [];
  const parsed: NotebookCellRecord[] = [];
  for (const c of doc.cells) {
    const kind = c.cell_type === "markdown" ? "markdown" : "code";
    const text = Array.isArray(c.source) ? c.source.join("") : String(c.source ?? "");
    parsed.push({
      id: makeCellId(),
      kind,
      content: text,
    });
  }
  return parsed;
}

export function parseIpynbFile(rawJsonText: string, filename: string): {
  title: string;
  cells: NotebookCellRecord[];
  sourceLabel?: string;
} {
  const obj = JSON.parse(rawJsonText) as Record<string, unknown>;
  const cells = ipynbToCells(obj);
  const meta = (obj.metadata as Record<string, unknown> | undefined) ?? {};
  const cleanTitle =
    typeof meta.title === "string" && meta.title.trim()
      ? meta.title.trim()
      : filename.replace(/\.ipynb$/i, "").replace(/[_-]+/g, " ").trim() || "Notebook Impor";
  return {
    title: cleanTitle,
    cells:
      cells.length > 0
        ? cells
        : [{ id: makeCellId(), kind: "code", content: "# Notebook hasil impor kosong\n" }],
    sourceLabel: `Impor .ipynb (${filename})`,
  };
}

function makeSeedNotebooks(): StudioNotebook[] {
  const now = new Date().toISOString();
  return [
    {
      id: "nb-starter-eda-pandas",
      title: "Eksplorasi Data & NumPy Vektor",
      description: "Notebook siap pakai untuk inspeksi dataset tabular, korelasi fitur, dan statistik dasar.",
      category: "eksplorasi",
      tags: ["numpy", "pandas", "eda"],
      sourceLabel: "Template Kurikulum Epoch",
      sourceUrl: "/curriculum",
      linkedCurriculumId: "data-numpy",
      linkedRoadmapNodeId: "data-numpy",
      defaultRuntime: "browser",
      attachedDatasets: [
        {
          id: CURRICULUM_DATASETS[0].id,
          slug: CURRICULUM_DATASETS[0].slug,
          title: CURRICULUM_DATASETS[0].title,
          mountPath: `/epoch/input/${CURRICULUM_DATASETS[0].slug}`,
          sourceType: "curriculum",
          format: "csv",
          inlineCsv: CURRICULUM_DATASETS[0].inlineCsv,
          files: [
            {
              name: CURRICULUM_DATASETS[0].filename,
              mountPath: `/epoch/input/${CURRICULUM_DATASETS[0].slug}/${CURRICULUM_DATASETS[0].filename}`,
              sizeBytes: CURRICULUM_DATASETS[0].inlineCsv.length,
            },
          ],
        },
      ],
      versions: [{ version: 1, label: "Versi Awal", savedAt: now, snapshotCellCount: 3 }],
      cells: [
        {
          id: makeCellId(),
          kind: "markdown",
          content:
            "## 1. Eksplorasi Dataset Awal\nGunakan `Shift + Enter` pada sel kode di bawah untuk membaca dataset terpasang di `/epoch/input/`.",
        },
        {
          id: makeCellId(),
          kind: "code",
          content: [
            "import os",
            "import pandas as pd",
            "",
            "for dirname, _, filenames in os.walk('/epoch/input'):",
            "    for filename in filenames:",
            "        print(os.path.join(dirname, filename))",
            "",
            `df = pd.read_csv('/epoch/input/${CURRICULUM_DATASETS[0].slug}/${CURRICULUM_DATASETS[0].filename}')`,
            "print('Ukuran DataFrame:', df.shape)",
            "print(df.head())",
          ].join("\n"),
        },
        {
          id: makeCellId(),
          kind: "markdown",
          content: "## 2. Ringkasan Statistik\nHitung rata-rata dan standar deviasi setiap kolom numerik.",
        },
        {
          id: makeCellId(),
          kind: "code",
          content: [
            "print(df.describe().round(3))",
            "print('\\nDistribusi label:\\n', df['species'].value_counts())",
          ].join("\n"),
        },
      ],
      driveFileId: null,
      isPublicShare: false,
      lastSyncedAt: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "nb-starter-gradient-descent",
      title: "Latihan Optimasi Gradient Descent",
      description: "Simulasi konvergensi parameter linear dan regresi scikit-learn dengan metrik evaluasi.",
      category: "ioai",
      tags: ["ioai", "optimasi", "sklearn"],
      sourceLabel: "Modul 1 IOAI Indonesia",
      sourceUrl: "/ioai",
      linkedCurriculumId: "math-linalg",
      linkedRoadmapNodeId: "math-linalg",
      defaultRuntime: "browser",
      attachedDatasets: [],
      versions: [{ version: 1, label: "Versi Awal", savedAt: now, snapshotCellCount: 2 }],
      cells: [
        {
          id: makeCellId(),
          kind: "markdown",
          content:
            "## Simulasi Gradient Descent 1D\nMinimalkan fungsi loss kuadratik $L(w) = (w - 3)^2 + 1$ secara iteratif.",
        },
        {
          id: makeCellId(),
          kind: "code",
          content: [
            "import numpy as np",
            "",
            "w = -4.0",
            "lr = 0.2",
            "for step in range(1, 9):",
            "    grad = 2.0 * (w - 3.0)",
            "    w = w - lr * grad",
            "    loss = (w - 3.0) ** 2 + 1.0",
            "    print(f'Step {step:02d}: w={w:.4f}, loss={loss:.5f}')",
          ].join("\n"),
        },
      ],
      driveFileId: null,
      isPublicShare: false,
      lastSyncedAt: null,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function readLocalNotebooks(): StudioNotebook[] {
  if (typeof window === "undefined") return [];
  let list: StudioNotebook[] = [];
  try {
    const raw = localStorage.getItem(LOCAL_NOTEBOOKS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    }
  } catch {
    list = [];
  }

  // Migrate any legacy v1 user notebooks once
  if (list.length === 0) {
    try {
      const legRaw = localStorage.getItem(LEGACY_USER_NOTEBOOKS_KEY);
      if (legRaw) {
        const leg = JSON.parse(legRaw) as Array<{
          id: string;
          title: string;
          template?: string;
          createdAt?: string;
          code?: string;
        }>;
        if (Array.isArray(leg) && leg.length > 0) {
          list = leg.map((item) => ({
            id: item.id,
            title: item.title || "Notebook Lokal",
            description: item.template ? `Template: ${item.template}` : "",
            category: "eksplorasi",
            tags: ["python"],
            sourceLabel: "Notebook Lokal Sebelumnya",
            sourceUrl: null,
            linkedCurriculumId: null,
            linkedRoadmapNodeId: null,
            defaultRuntime: "browser",
            attachedDatasets: [],
            versions: [],
            cells: [
              { id: makeCellId(), kind: "code", content: item.code || "print('Halo Epoch')" },
            ],
            driveFileId: null,
            isPublicShare: false,
            lastSyncedAt: null,
            createdAt: item.createdAt || new Date().toISOString(),
            updatedAt: item.createdAt || new Date().toISOString(),
          }));
        }
      }
    } catch {
      // ignore legacy parse error
    }
  }

  if (list.length === 0) {
    list = makeSeedNotebooks();
    writeLocalNotebooks(list);
  }

  // Consume any snippet staged by "Buka di Notebook" on IOAI modules / Arena
  const pending = consumePendingNotebook();
  if (pending) {
    const now = new Date().toISOString();
    const created: StudioNotebook = {
      id: `ioai-nb-${Date.now()}`,
      title: pending.title,
      description: "Notebook starter dari materi modul / latihan IOAI.",
      category: "ioai",
      tags: ["ioai", "python"],
      sourceLabel: "Materi / Arena IOAI",
      sourceUrl: "/ioai",
      linkedCurriculumId: null,
      linkedRoadmapNodeId: null,
      defaultRuntime: "browser",
      attachedDatasets: [],
      versions: [{ version: 1, label: "Impor dari Materi", savedAt: now, snapshotCellCount: 2 }],
      cells: [
        { id: makeCellId(), kind: "markdown", content: `## ${pending.title}` },
        { id: makeCellId(), kind: "code", content: pending.code },
      ],
      driveFileId: null,
      isPublicShare: false,
      lastSyncedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    list = [created, ...list];
    writeLocalNotebooks(list);
  }

  return list;
}

export function writeLocalNotebooks(list: StudioNotebook[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_NOTEBOOKS_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

function mapServerRow(row: Record<string, unknown>): StudioNotebook {
  const cells = ipynbToCells(row.ipynbJson);
  return {
    id: String(row.id),
    title: String(row.title || "Notebook Tanpa Judul"),
    description: typeof row.description === "string" ? row.description : "",
    category: (["eksplorasi", "ioai", "eksperimen", "kompetisi"].includes(String(row.category))
      ? row.category
      : "eksplorasi") as NotebookCategorySlug,
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    sourceLabel: typeof row.sourceLabel === "string" ? row.sourceLabel : null,
    sourceUrl: typeof row.sourceUrl === "string" ? row.sourceUrl : null,
    linkedCurriculumId: typeof row.linkedCurriculumId === "string" ? row.linkedCurriculumId : null,
    linkedRoadmapNodeId: typeof row.linkedRoadmapNodeId === "string" ? row.linkedRoadmapNodeId : null,
    defaultRuntime: (["browser", "companion", "colab"].includes(String(row.defaultRuntime))
      ? row.defaultRuntime
      : "browser") as NotebookRuntimeTarget,
    attachedDatasets: Array.isArray(row.attachedDatasets)
      ? (row.attachedDatasets as AttachedDatasetRecord[])
      : [],
    versions: Array.isArray(row.versions) ? (row.versions as NotebookVersionRecord[]) : [],
    cells:
      cells.length > 0
        ? cells
        : [{ id: makeCellId(), kind: "code", content: "import numpy as np\nprint('Siap!')" }],
    driveFileId: typeof row.driveFileId === "string" ? row.driveFileId : null,
    isPublicShare: Boolean(row.isPublicShare),
    lastSyncedAt: row.lastSyncedAt ? String(row.lastSyncedAt) : null,
    createdAt: row.createdAt ? String(row.createdAt) : new Date().toISOString(),
    updatedAt: row.updatedAt ? String(row.updatedAt) : new Date().toISOString(),
    remoteBacked: true,
  };
}

export async function fetchStudioNotebooks(): Promise<{
  authenticated: boolean;
  notebooks: StudioNotebook[];
}> {
  const local = readLocalNotebooks();
  try {
    const res = await fetch("/api/notebooks", { cache: "no-store" });
    if (!res.ok) return { authenticated: false, notebooks: local };
    const data = await res.json();
    if (!data.authenticated) {
      return { authenticated: false, notebooks: local };
    }
    const remote = Array.isArray(data.notebooks)
      ? (data.notebooks as Record<string, unknown>[]).map(mapServerRow)
      : [];
    // Merge remote first, then any local-only notebooks not yet on remote
    const seenIds = new Set(remote.map((r) => r.id));
    const merged = [...remote, ...local.filter((l) => !seenIds.has(l.id))];
    writeLocalNotebooks(merged);
    return { authenticated: true, notebooks: merged };
  } catch {
    return { authenticated: false, notebooks: local };
  }
}

export async function fetchSingleStudioNotebook(id: string): Promise<StudioNotebook | null> {
  const local = readLocalNotebooks();
  const foundLocal = local.find((n) => n.id === id) ?? null;
  try {
    const res = await fetch(`/api/notebooks/${encodeURIComponent(id)}`, { cache: "no-store" });
    if (!res.ok) return foundLocal;
    const data = await res.json();
    if (data.notebook) {
      const mapped = mapServerRow(data.notebook);
      writeLocalNotebooks([mapped, ...local.filter((n) => n.id !== mapped.id)]);
      return mapped;
    }
  } catch {
    // fallback local
  }
  return foundLocal;
}

export async function createStudioNotebook(input: {
  title: string;
  description?: string;
  category?: NotebookCategorySlug;
  tags?: string[];
  sourceLabel?: string | null;
  sourceUrl?: string | null;
  linkedCurriculumId?: string | null;
  linkedRoadmapNodeId?: string | null;
  defaultRuntime?: NotebookRuntimeTarget;
  attachedDatasets?: AttachedDatasetRecord[];
  cells?: NotebookCellRecord[];
}): Promise<StudioNotebook> {
  const now = new Date().toISOString();
  const draft: StudioNotebook = {
    id: `nb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: input.title.trim() || "Notebook Baru",
    description: input.description ?? "",
    category: input.category ?? "eksplorasi",
    tags: input.tags ?? ["python"],
    sourceLabel: input.sourceLabel ?? null,
    sourceUrl: input.sourceUrl ?? null,
    linkedCurriculumId: input.linkedCurriculumId ?? null,
    linkedRoadmapNodeId: input.linkedRoadmapNodeId ?? null,
    defaultRuntime: input.defaultRuntime ?? "browser",
    attachedDatasets: input.attachedDatasets ?? [],
    versions: [{ version: 1, label: "Dibuat", savedAt: now, snapshotCellCount: (input.cells ?? []).length || 1 }],
    cells:
      input.cells && input.cells.length > 0
        ? input.cells
        : [{ id: makeCellId(), kind: "code", content: "import numpy as np\n\nprint('Siap menjalankan eksperimen!')" }],
    driveFileId: null,
    isPublicShare: false,
    lastSyncedAt: null,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const res = await fetch("/api/notebooks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: draft.title,
        description: draft.description,
        category: draft.category,
        tags: draft.tags,
        sourceLabel: draft.sourceLabel,
        sourceUrl: draft.sourceUrl,
        linkedCurriculumId: draft.linkedCurriculumId,
        linkedRoadmapNodeId: draft.linkedRoadmapNodeId,
        defaultRuntime: draft.defaultRuntime,
        attachedDatasets: draft.attachedDatasets,
        versions: draft.versions,
        ipynbJson: cellsToIpynb(draft),
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.notebook) {
        const mapped = mapServerRow(data.notebook);
        const cur = readLocalNotebooks();
        writeLocalNotebooks([mapped, ...cur]);
        return mapped;
      }
    }
  } catch {
    // keep local fallback
  }

  const cur = readLocalNotebooks();
  writeLocalNotebooks([draft, ...cur]);
  return draft;
}

export async function updateStudioNotebook(
  id: string,
  patch: Partial<StudioNotebook> & { syncDrive?: boolean }
): Promise<StudioNotebook | null> {
  const cur = readLocalNotebooks();
  const existing = cur.find((n) => n.id === id);
  const updated: StudioNotebook | null = existing
    ? {
        ...existing,
        ...patch,
        updatedAt: new Date().toISOString(),
      }
    : null;

  if (updated) {
    writeLocalNotebooks(cur.map((n) => (n.id === id ? updated : n)));
  }

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  if (isUuid && updated) {
    try {
      const res = await fetch(`/api/notebooks/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: updated.title,
          description: updated.description,
          category: updated.category,
          tags: updated.tags,
          sourceLabel: updated.sourceLabel,
          sourceUrl: updated.sourceUrl,
          linkedCurriculumId: updated.linkedCurriculumId,
          linkedRoadmapNodeId: updated.linkedRoadmapNodeId,
          defaultRuntime: updated.defaultRuntime,
          attachedDatasets: updated.attachedDatasets,
          versions: updated.versions,
          isPublicShare: updated.isPublicShare,
          ipynbJson: cellsToIpynb(updated),
          syncDrive: Boolean(patch.syncDrive),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.notebook) {
          const synced = mapServerRow(data.notebook);
          writeLocalNotebooks(readLocalNotebooks().map((n) => (n.id === id ? synced : n)));
          return synced;
        }
      }
    } catch {
      // keep local copy
    }
  }
  return updated;
}

export async function duplicateStudioNotebook(nb: StudioNotebook): Promise<StudioNotebook> {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(nb.id);
  if (isUuid) {
    try {
      const res = await fetch(`/api/notebooks/${encodeURIComponent(nb.id)}/duplicate`, {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        if (data.notebook) {
          const cloned = mapServerRow(data.notebook);
          writeLocalNotebooks([cloned, ...readLocalNotebooks()]);
          return cloned;
        }
      }
    } catch {
      // fallback to create
    }
  }

  return createStudioNotebook({
    title: `${nb.title} (Salinan)`,
    description: nb.description,
    category: nb.category,
    tags: nb.tags,
    sourceLabel: nb.sourceLabel,
    sourceUrl: nb.sourceUrl,
    linkedCurriculumId: nb.linkedCurriculumId,
    linkedRoadmapNodeId: nb.linkedRoadmapNodeId,
    defaultRuntime: nb.defaultRuntime,
    attachedDatasets: nb.attachedDatasets,
    cells: nb.cells.map((c) => ({ ...c, id: makeCellId() })),
  });
}

export async function cloneReferenceNotebook(refNb: IngestedNotebook): Promise<StudioNotebook> {
  const mappedCells: NotebookCellRecord[] =
    refNb.cells && refNb.cells.length > 0
      ? refNb.cells.map((cell) => ({
          id: makeCellId(),
          kind: cell.cellType === "markdown" ? "markdown" : "code",
          content: cell.source,
        }))
      : [
          {
            id: makeCellId(),
            kind: "code",
            content: `# ${refNb.title}\nimport numpy as np\nprint("Siap bereksperimen!")\n`,
          },
        ];

  const cat: NotebookCategorySlug = refNb.category.includes("Deep")
    ? "eksperimen"
    : refNb.category.includes("Studi")
    ? "kompetisi"
    : "eksplorasi";

  const sourceHref = refNb.githubUrl || refNb.colabUrl || "/notebooks";

  return createStudioNotebook({
    title: refNb.title,
    description: refNb.summary,
    category: cat,
    tags: refNb.detectedLibraries.slice(0, 5),
    sourceLabel: `Referensi ${refNb.repoName}`,
    sourceUrl: sourceHref,
    linkedRoadmapNodeId: refNb.linkedRoadmapNodeIds?.[0] || null,
    defaultRuntime: "browser",
    cells: [
      {
        id: makeCellId(),
        kind: "markdown",
        content: `# ${refNb.title}\n${refNb.summary}\n\nSumber referensi: [${refNb.repoName}](${sourceHref})`,
      },
      ...mappedCells,
    ],
  });
}

export async function deleteStudioNotebook(id: string, deleteFromDrive = false): Promise<void> {
  const next = readLocalNotebooks().filter((n) => n.id !== id);
  writeLocalNotebooks(next);

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  if (isUuid) {
    try {
      await fetch(
        `/api/notebooks/${encodeURIComponent(id)}${deleteFromDrive ? "?deleteFromDrive=true" : ""}`,
        { method: "DELETE" }
      );
    } catch {
      // ignore network delete failure
    }
  }
}

export function downloadNotebookIpynb(nb: StudioNotebook): void {
  const payload = JSON.stringify(cellsToIpynb(nb), null, 2);
  const blob = new Blob([payload], { type: "application/x-ipynb+json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safe = nb.title.replace(/[^a-zA-Z0-9._-]+/g, "_").toLowerCase() || "epoch-notebook";
  a.href = url;
  a.download = `${safe}.ipynb`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
