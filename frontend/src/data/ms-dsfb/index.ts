import manifestRaw from "./manifest.json";
import quizzesRaw from "./quizzes.json";
import examplesRaw from "./examples.json";
import notebooksIndexRaw from "./notebooks-index.json";
import lessonsContentRaw from "./lessons-content.json";
import notebooksContentRaw from "./notebooks-content.json";
import datasetsRegistryRaw from "../datasets-registry.json";

export interface MsDsfbLessonMeta {
  id: string;
  lessonNumber: number;
  sectionId: string;
  sectionTitle: string;
  title: string;
  weekRange: string;
  estimatedMinutes: number;
  markdownPath: string;
  githubUrl: string;
  youtubeIds: string[];
  preQuizId?: string;
  postQuizId?: string;
  linkedNotebookIds: string[];
  linkedDatasetSlugs: string[];
  roadmapNodeId: string;
}

export interface MsDsfbSection {
  id: string;
  title: string;
  lessonIds: string[];
}

export interface MsDsfbManifest {
  sourceRepo: string;
  generatedAt: string;
  sections: MsDsfbSection[];
  lessons: MsDsfbLessonMeta[];
  examplesCount: number;
  quizzesCount: number;
  notebooksCount: number;
  datasetsCount: number;
}

export interface MsDsfbQuizOption {
  answerText: string;
  isCorrect: boolean;
}

export interface MsDsfbQuizQuestion {
  questionText: string;
  answerOptions: MsDsfbQuizOption[];
  explanation: string;
}

export interface MsDsfbQuiz {
  quizId: string;
  rawId: number;
  lessonNumber: number;
  type: "pre" | "post";
  title: string;
  questions: MsDsfbQuizQuestion[];
}

export interface MsDsfbExample {
  id: string;
  filename: string;
  title: string;
  description: string;
  code: string;
  githubUrl: string;
}

export interface MsDsfbNotebookMeta {
  id: string;
  title: string;
  repoPath: string;
  lessonSlug: string | null;
  sectionId: string;
  sectionTitle: string;
  isSolution: boolean;
  isAssignment: boolean;
  language: "python" | "r";
  cellCount: number;
  codeCellCount: number;
  detectedLibraries: string[];
  datasets: string[];
  githubUrl: string;
  jsonPath: string;
}

export interface MsDsfbDatasetEntry {
  id: string;
  slug: string;
  title: string;
  category: string;
  filename: string;
  format: string;
  sizeBytes: number;
  repoPath: string;
  sourceUrl: string;
  mountPath: string;
}

export const MS_DSFB_MANIFEST = manifestRaw as MsDsfbManifest;
export const MS_DSFB_QUIZZES = quizzesRaw as MsDsfbQuiz[];
export const MS_DSFB_EXAMPLES = examplesRaw as MsDsfbExample[];
export const MS_DSFB_NOTEBOOKS = notebooksIndexRaw as MsDsfbNotebookMeta[];
export const MS_DSFB_DATASETS = datasetsRegistryRaw as MsDsfbDatasetEntry[];

const LESSONS_CONTENT = lessonsContentRaw as Record<string, string>;
const NOTEBOOKS_CONTENT = notebooksContentRaw as Record<
  string,
  {
    cells: Array<{ cell_type: "markdown" | "code"; source: string[] }>;
  }
>;

export function getMsDsfbLessonBySlug(slug: string): MsDsfbLessonMeta | undefined {
  return MS_DSFB_MANIFEST.lessons.find((l) => l.id === slug);
}

export function getMsDsfbLessonMarkdown(slug: string): string {
  return LESSONS_CONTENT[slug] ?? "";
}

export function getMsDsfbQuizById(quizId?: string): MsDsfbQuiz | undefined {
  if (!quizId) return undefined;
  return MS_DSFB_QUIZZES.find((q) => q.quizId === quizId);
}

export function getMsDsfbNotebookContent(id: string) {
  return NOTEBOOKS_CONTENT[id] ?? null;
}

export function getMsDsfbDatasetBySlug(slug: string): MsDsfbDatasetEntry | undefined {
  return MS_DSFB_DATASETS.find((d) => d.slug === slug);
}

export function getAllMsDsfbLessonSlugs(): { slug: string }[] {
  return MS_DSFB_MANIFEST.lessons.map((l) => ({ slug: l.id }));
}
