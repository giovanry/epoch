"use client";

export type MsDsfbRoadmapStatus = "todo" | "in_progress" | "done";

export interface MsDsfbQuizScore {
  score: number;
  total: number;
  completedAt: string;
}

export interface MsDsfbProgressState {
  completedLessons: string[];
  quizScores: Record<string, MsDsfbQuizScore>;
  roadmapStates: Record<string, MsDsfbRoadmapStatus>;
}

const STORAGE_KEY = "epoch_ms_dsfb_progress_v1";

const EMPTY_STATE: MsDsfbProgressState = {
  completedLessons: [],
  quizScores: {},
  roadmapStates: {},
};

function emitUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("epoch-ms-dsfb-progress-updated"));
  }
}

export function loadMsDsfbProgress(): MsDsfbProgressState {
  if (typeof window === "undefined") return EMPTY_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { completedLessons: [], quizScores: {}, roadmapStates: {} };
    const parsed = JSON.parse(raw) as Partial<MsDsfbProgressState>;
    return {
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      quizScores:
        parsed.quizScores && typeof parsed.quizScores === "object" ? parsed.quizScores : {},
      roadmapStates:
        parsed.roadmapStates && typeof parsed.roadmapStates === "object"
          ? parsed.roadmapStates
          : {},
    };
  } catch {
    return { completedLessons: [], quizScores: {}, roadmapStates: {} };
  }
}

export function saveMsDsfbProgress(next: MsDsfbProgressState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    emitUpdate();
  } catch {
    // Ignore storage quota errors
  }
}

export function toggleMsDsfbLessonComplete(slug: string): MsDsfbProgressState {
  const cur = loadMsDsfbProgress();
  const set = new Set(cur.completedLessons);
  const nextStates = { ...cur.roadmapStates };
  if (set.has(slug)) {
    set.delete(slug);
    nextStates[slug] = "in_progress";
  } else {
    set.add(slug);
    nextStates[slug] = "done";
  }
  const next: MsDsfbProgressState = {
    ...cur,
    completedLessons: Array.from(set),
    roadmapStates: nextStates,
  };
  saveMsDsfbProgress(next);
  return next;
}

export function setMsDsfbRoadmapStatus(
  nodeId: string,
  status: MsDsfbRoadmapStatus
): MsDsfbProgressState {
  const cur = loadMsDsfbProgress();
  const set = new Set(cur.completedLessons);
  if (status === "done") set.add(nodeId);
  else set.delete(nodeId);
  const next: MsDsfbProgressState = {
    ...cur,
    completedLessons: Array.from(set),
    roadmapStates: {
      ...cur.roadmapStates,
      [nodeId]: status,
    },
  };
  saveMsDsfbProgress(next);
  return next;
}

export function recordMsDsfbQuizScore(
  quizId: string,
  score: number,
  total: number
): MsDsfbProgressState {
  const cur = loadMsDsfbProgress();
  const prev = cur.quizScores[quizId];
  const bestScore = prev ? Math.max(prev.score, score) : score;
  const next: MsDsfbProgressState = {
    ...cur,
    quizScores: {
      ...cur.quizScores,
      [quizId]: {
        score: bestScore,
        total,
        completedAt: new Date().toISOString(),
      },
    },
  };
  saveMsDsfbProgress(next);
  return next;
}

export function mergeMsDsfbProgressState(
  remote?: Partial<MsDsfbProgressState> | null
): MsDsfbProgressState {
  const local = loadMsDsfbProgress();
  if (!remote) return local;

  const completedLessons = Array.from(
    new Set([...local.completedLessons, ...(Array.isArray(remote.completedLessons) ? remote.completedLessons : [])])
  );

  const quizScores: Record<string, MsDsfbQuizScore> = { ...local.quizScores };
  if (remote.quizScores && typeof remote.quizScores === "object") {
    for (const [qid, rec] of Object.entries(remote.quizScores)) {
      const prev = quizScores[qid];
      if (!prev || rec.score >= prev.score) {
        quizScores[qid] = rec;
      }
    }
  }

  const roadmapStates: Record<string, MsDsfbRoadmapStatus> = { ...local.roadmapStates };
  if (remote.roadmapStates && typeof remote.roadmapStates === "object") {
    for (const [nodeId, st] of Object.entries(remote.roadmapStates)) {
      const prev = roadmapStates[nodeId];
      if (prev === "done" || st === "done") roadmapStates[nodeId] = "done";
      else if (prev === "in_progress" || st === "in_progress") roadmapStates[nodeId] = "in_progress";
      else roadmapStates[nodeId] = "todo";
    }
  }
  for (const slug of completedLessons) {
    roadmapStates[slug] = "done";
  }

  const merged: MsDsfbProgressState = { completedLessons, quizScores, roadmapStates };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // ignore storage errors
  }
  return merged;
}
