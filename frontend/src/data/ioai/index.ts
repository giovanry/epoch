import rawModules from "./chapters-data.json";
import rawChunks from "./module-chunks.json";
import rawNumpy100 from "./numpy-100.json";
import rawInferml from "./inferml-videos.json";
import rawResources from "./resources-summary.json";
import type { CurriculumVideo } from "@/types/content";

export interface IoaiChapterHeading {
  level: 2 | 3;
  slug: string;
  title: string;
}

export interface IoaiChapter {
  slug: string;
  chapterNumber: number;
  title: string;
  estimatedMinutes: number;
  headings: IoaiChapterHeading[];
  file: string;
  contentMarkdown: string;
}

export interface IoaiOfficialModule {
  moduleId: string;
  moduleNumber: number;
  title: string;
  stage: string;
  authors: string;
  edition: string;
  description: string;
  sourcePdfUrl: string;
  chapters: IoaiChapter[];
}

export interface IoaiModuleChunk {
  id: string;
  moduleId: string;
  chapterSlug: string;
  moduleTitle: string;
  sectionSlug: string;
  heading: string;
  excerptMarkdown: string;
  targetCurriculumModuleId: string;
  targetRoadmapNodeId: string;
  sourcePdfUrl: string;
}

export interface NumpyExercise {
  id: string;
  number: number;
  difficulty: 1 | 2 | 3;
  prompt: string;
  hint: string;
  solution: string;
  starterCode: string;
}

export interface IoaiResourcesSummary {
  generatedAt: string;
  sourcePage: string;
  numpyExercisesCount: number;
  ioaiLinksAdded: number;
  mitMissingSemester: { slug: string; title: string; url: string }[];
  externalRepositories: { name: string; url: string; topic: string }[];
}

export const IOAI_MODULES = rawModules as IoaiOfficialModule[];
export const IOAI_MODULE_CHUNKS = rawChunks as IoaiModuleChunk[];
export const NUMPY_100_EXERCISES = rawNumpy100 as NumpyExercise[];
export const INFERML_VIDEOS = rawInferml as CurriculumVideo[];
export const IOAI_RESOURCES_SUMMARY = rawResources as IoaiResourcesSummary;

export function getIoaiChunksForModule(slug: string, limit = 4): IoaiModuleChunk[] {
  return IOAI_MODULE_CHUNKS.filter((c) => c.targetCurriculumModuleId === slug).slice(0, limit);
}

export function getInfermlVideosForModule(nodeKeys: string[], limit = 6): CurriculumVideo[] {
  const keys = new Set(nodeKeys);
  return INFERML_VIDEOS.filter((v) => v.topicTags.some((t) => keys.has(t))).slice(0, limit);
}

export function getAllIoaiChapterParams(): { moduleId: string; chapterSlug: string }[] {
  const params: { moduleId: string; chapterSlug: string }[] = [];
  for (const mod of IOAI_MODULES) {
    for (const ch of mod.chapters) {
      params.push({ moduleId: mod.moduleId, chapterSlug: ch.slug });
    }
  }
  return params;
}

/** Module slugs that belong to the official IOAI 2027 syllabus for Roadmap track filtering. */
export const IOAI_2027_STAGE_BY_SLUG: Record<string, string> = {
  "python-memory-vectors": "Tahap 1",
  "numpy-broadcasting": "Tahap 1",
  "pandas-data-cleaning": "Tahap 1",
  "exploratory-statistics": "Tahap 1",
  "data-splitting-leakage": "Tahap 1",
  "tools-linux-git-ssh": "Tahap 1",
  "linear-algebra-matrices": "Tahap 1",
  "multivariate-calculus-gradients": "Tahap 1",
  "probability-bayes-theorem": "Tahap 1",
  "gradient-descent-optimization": "Tahap 2",
  "feature-scaling-pca": "Tahap 2",
  "loss-functions-regularization": "Tahap 2",
  "complexity-validation-tuning": "Tahap 2",
  "classification-metrics-precision": "Tahap 2",
  "roc-auc-f1-evaluation": "Tahap 2",
  "classical-ml-linear-logistic": "Tahap 2",
  "trees-ensembles-clustering": "Tahap 2",
  "kmeans-silhouette-clustering": "Tahap 2",
  "perceptron-non-linear-activations": "Tahap 3",
  "neural-networks-backprop": "Tahap 3",
  "pytorch-autograd-gpu": "Tahap 3",
  "pytorch-cuda-training-loops": "Tahap 3",
  "digital-image-conv2d": "Tahap 3",
  "convolutional-networks": "Tahap 3",
  "cnn-resnet-architectures": "Tahap 3",
  "object-detection-yolo-unet": "Tahap 3",
  "text-tfidf-word-embeddings": "Tahap 3",
  "rnn-lstm-sequences": "Tahap 4",
  "transformers-self-attention": "Tahap 4",
  "audio-speech": "Tahap 4",
  "olympiad-ai-patterns": "Tahap 4",
};

export const IOAI_NEW_2027_SLUGS = new Set<string>([
  "tools-linux-git-ssh",
  "object-detection-yolo-unet",
  "audio-speech",
  "olympiad-ai-patterns",
]);
