import rawNotebooks from "./notebooks.json";
import rawLessons from "./lessons.json";
import rawUsefulLinks from "./useful-links.json";
import rawVideos from "./videos.json";
import type {
  CurriculumLesson,
  CurriculumVideo,
  IngestedNotebook,
  UsefulLinkItem,
} from "@/types/content";

export const INGESTED_NOTEBOOKS = rawNotebooks as IngestedNotebook[];
export const INGESTED_LESSONS = rawLessons as CurriculumLesson[];
export const INGESTED_USEFUL_LINKS = rawUsefulLinks as UsefulLinkItem[];
export const INGESTED_VIDEOS = rawVideos as CurriculumVideo[];

export function getNotebookById(id: string): IngestedNotebook | undefined {
  return INGESTED_NOTEBOOKS.find((n) => n.id === id);
}

export function getNotebooksForNode(nodeIds: string[]): IngestedNotebook[] {
  const keys = new Set(nodeIds);
  const direct = INGESTED_NOTEBOOKS.filter((nb) =>
    nb.linkedRoadmapNodeIds.some((nid) => keys.has(nid))
  );
  return (direct.length > 0 ? direct : INGESTED_NOTEBOOKS).slice(0, 6);
}

export function getLinksForNode(nodeIds: string[]): UsefulLinkItem[] {
  const keys = new Set(nodeIds);
  const direct = INGESTED_USEFUL_LINKS.filter((link) =>
    link.linkedRoadmapNodeIds.some((nid) => keys.has(nid))
  );
  return (direct.length > 0 ? direct : INGESTED_USEFUL_LINKS).slice(0, 6);
}

export function getVideosForNode(nodeIds: string[]): CurriculumVideo[] {
  const keys = new Set(nodeIds);
  const matched = INGESTED_VIDEOS.filter((v) =>
    v.topicTags.some((tag) => keys.has(tag))
  );
  return (matched.length > 0 ? matched : INGESTED_VIDEOS).slice(0, 6);
}

export function getLessonsForNode(nodeIds: string[]): CurriculumLesson[] {
  const keys = new Set(nodeIds);
  return INGESTED_LESSONS.filter((l) => keys.has(l.linkedRoadmapNodeId));
}
