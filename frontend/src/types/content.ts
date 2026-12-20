export interface VideoChapter {
  timestamp: string;
  seconds: number;
  title: string;
}

export interface CurriculumVideo {
  id: string;
  youtubeId: string;
  playlistId?: string;
  title: string;
  channel: string;
  seriesName: string;
  duration?: string;
  chapterRef?: string;
  chapters?: VideoChapter[];
  topicTags: string[];
  embeddable: boolean;
  verifiedAt: string;
}

export interface ParsedNotebookCell {
  cellType: "markdown" | "code";
  source: string;
  outputPreview?: string;
}

export type NotebookCategory =
  | "Dasar Data Science"
  | "Latihan EDA & Data"
  | "Classical ML & Scikit-Learn"
  | "Studi Kasus Komparasi"
  | "Deep Learning Praktis"
  | "Deep Learning From Scratch";

export interface IngestedNotebook {
  id: string;
  title: string;
  repoName: string;
  filePath: string;
  category: NotebookCategory;
  difficulty: "Pemula" | "Menengah" | "Lanjutan";
  summary: string;
  detectedLibraries: string[];
  cellCount: number;
  codeCellCount: number;
  estimatedMinutes: number;
  githubUrl: string;
  colabUrl: string;
  linkedRoadmapNodeIds: string[];
  cells: ParsedNotebookCell[];
}

export interface CurriculumLesson {
  id: string;
  moduleId: string;
  title: string;
  difficulty: "Pemula" | "Menengah" | "Lanjutan";
  summary: string;
  whyItMatters: {
    problem: string;
    realWorldUse: string;
    outcome: string;
  };
  contentMarkdown: string;
  videos: CurriculumVideo[];
  linkedNotebookIds: string[];
  linkedRoadmapNodeId: string;
  sourceAttributions: { label: string; url: string }[];
}

export type UsefulLinkCategory =
  | "Matematika AI"
  | "Python & Data Science"
  | "Machine Learning"
  | "Deep Learning & LLM"
  | "Repositori & Notebook"
  | "Peta Belajar & Referensi";

export type UsefulLinkType =
  | "Repositori"
  | "Notion"
  | "Playlist"
  | "Artikel"
  | "Portal";

export interface UsefulLinkItem {
  id: string;
  title: string;
  url: string;
  sourceDomain: string;
  category: UsefulLinkCategory;
  type: UsefulLinkType;
  difficulty: "Pemula" | "Menengah" | "Lanjutan" | "Semua Tingkat";
  description: string;
  tags: string[];
  linkedRoadmapNodeIds: string[];
  isUserAdded?: boolean;
}
