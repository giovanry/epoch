"use client";

export type IoaiModuleProgressMap = Record<
  string,
  { completedSections: string[]; lastReadAt: string }
>;

export type Syllabus2027ProgressMap = Record<
  string,
  { theoryDone: boolean; practiceDone: boolean }
>;

export type ArenaIoaiAttemptsMap = Record<
  string,
  { status: "in_progress" | "solved" | "review"; timeSpentSec: number; updatedAt: string }
>;

const KEYS = {
  modules: "epoch_ioai_modules",
  syllabus: "epoch_ioai_syllabus",
  watched: "epoch_ioai_inferml_watched",
  attempts: "epoch_ioai_arena_attempts",
  pendingNotebook: "epoch_ioai_pending_notebook",
} as const;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("epoch-ioai-progress-updated"));
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}

export function loadIoaiLocalState() {
  return {
    ioaiModuleProgress: readJson<IoaiModuleProgressMap>(KEYS.modules, {}),
    syllabus2027Progress: readJson<Syllabus2027ProgressMap>(KEYS.syllabus, {}),
    infermlWatchedIds: readJson<string[]>(KEYS.watched, []),
    arenaIoaiAttempts: readJson<ArenaIoaiAttemptsMap>(KEYS.attempts, {}),
  };
}

export function saveIoaiModuleProgress(map: IoaiModuleProgressMap) {
  writeJson(KEYS.modules, map);
}

export function saveSyllabus2027Progress(map: Syllabus2027ProgressMap) {
  writeJson(KEYS.syllabus, map);
}

export function saveInfermlWatchedIds(ids: string[]) {
  writeJson(KEYS.watched, Array.from(new Set(ids)));
}

export function saveArenaIoaiAttempts(map: ArenaIoaiAttemptsMap) {
  writeJson(KEYS.attempts, map);
}

export function applyMergedIoaiState(payload: {
  ioaiModuleProgress?: IoaiModuleProgressMap;
  syllabus2027Progress?: Syllabus2027ProgressMap;
  infermlWatchedIds?: string[];
  arenaIoaiAttempts?: ArenaIoaiAttemptsMap;
}) {
  if (typeof window === "undefined") return;
  const cur = loadIoaiLocalState();

  const mergedModules: IoaiModuleProgressMap = { ...cur.ioaiModuleProgress };
  for (const [modId, val] of Object.entries(payload.ioaiModuleProgress ?? {})) {
    const prev = mergedModules[modId];
    mergedModules[modId] = {
      completedSections: Array.from(
        new Set([...(prev?.completedSections ?? []), ...(val?.completedSections ?? [])])
      ),
      lastReadAt:
        !prev || (val?.lastReadAt && val.lastReadAt > prev.lastReadAt)
          ? val?.lastReadAt || new Date().toISOString()
          : prev.lastReadAt,
    };
  }

  const mergedSyllabus: Syllabus2027ProgressMap = { ...cur.syllabus2027Progress };
  for (const [itemId, val] of Object.entries(payload.syllabus2027Progress ?? {})) {
    const prev = mergedSyllabus[itemId];
    mergedSyllabus[itemId] = {
      theoryDone: Boolean(prev?.theoryDone || val?.theoryDone),
      practiceDone: Boolean(prev?.practiceDone || val?.practiceDone),
    };
  }

  const mergedWatched = Array.from(
    new Set([...cur.infermlWatchedIds, ...(payload.infermlWatchedIds ?? [])])
  );

  const mergedAttempts: ArenaIoaiAttemptsMap = { ...cur.arenaIoaiAttempts };
  for (const [probId, val] of Object.entries(payload.arenaIoaiAttempts ?? {})) {
    const prev = mergedAttempts[probId];
    if (!prev || val.status === "solved" || (val.updatedAt && val.updatedAt > prev.updatedAt)) {
      mergedAttempts[probId] = {
        status: prev?.status === "solved" ? "solved" : val.status,
        timeSpentSec: Math.max(prev?.timeSpentSec ?? 0, val.timeSpentSec ?? 0),
        updatedAt: val.updatedAt || prev?.updatedAt || new Date().toISOString(),
      };
    }
  }

  try {
    localStorage.setItem(KEYS.modules, JSON.stringify(mergedModules));
    localStorage.setItem(KEYS.syllabus, JSON.stringify(mergedSyllabus));
    localStorage.setItem(KEYS.watched, JSON.stringify(mergedWatched));
    localStorage.setItem(KEYS.attempts, JSON.stringify(mergedAttempts));
  } catch {
    // Ignore storage quota errors.
  }
}

export function stagePendingNotebook(title: string, code: string) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      KEYS.pendingNotebook,
      JSON.stringify({ title, code, createdAt: new Date().toISOString() })
    );
  } catch {
    // Ignore storage quota errors.
  }
}

export function consumePendingNotebook(): { title: string; code: string } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEYS.pendingNotebook);
    if (!raw) return null;
    localStorage.removeItem(KEYS.pendingNotebook);
    const parsed = JSON.parse(raw) as { title?: string; code?: string };
    if (typeof parsed?.code !== "string") return null;
    return { title: parsed.title || "Notebook IOAI", code: parsed.code };
  } catch {
    return null;
  }
}
