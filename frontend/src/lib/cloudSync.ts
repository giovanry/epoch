"use client";

import { useEpochStore, type ExperimentRun } from "@/store/useEpochStore";
import { applyMergedIoaiState, loadIoaiLocalState } from "@/lib/ioaiProgress";
import { loadMsDsfbProgress, mergeMsDsfbProgressState } from "@/lib/msDsfbProgress";

export interface SyncCloudResult {
  authenticated: boolean;
  driveConnected: boolean;
  syncedAt?: string;
  error?: string;
}

function buildSyncPayload() {
  const state = useEpochStore.getState();
  const solvedProblemScores: Record<string, number> = {};
  for (const [probId, rec] of Object.entries(state.solvedProblems)) {
    solvedProblemScores[probId] = rec.score;
  }
  const todayKey = new Date().toISOString().slice(0, 10);
  const dailyActions =
    state.completedModules.length +
    state.completedNotebooks.length +
    Object.keys(state.solvedProblems).length;

  const ioai = loadIoaiLocalState();
  const msDsfb = loadMsDsfbProgress();

  return {
    completedModules: state.completedModules,
    inProgressModules: state.inProgressModules,
    completedNotebooks: state.completedNotebooks,
    solvedProblemScores,
    heatmapLog: dailyActions > 0 ? { [todayKey]: dailyActions } : {},
    experimentLogbook: state.experimentRuns,
    ioaiModuleProgress: ioai.ioaiModuleProgress,
    syllabus2027Progress: ioai.syllabus2027Progress,
    infermlWatchedIds: ioai.infermlWatchedIds,
    arenaIoaiAttempts: ioai.arenaIoaiAttempts,
    msDsfbProgress: msDsfb,
  };
}

/** Pushes local Zustand progress to Neon Postgres and merges the returned canonical snapshot. */
export async function pushMergedProgressToCloud(): Promise<SyncCloudResult> {
  const store = useEpochStore.getState();
  if (!store.cloudAuthenticated) {
    return { authenticated: false, driveConnected: store.driveConnected };
  }

  store.setCloudSessionStatus({ syncState: "syncing" });
  try {
    const res = await fetch("/api/progress/merge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildSyncPayload()),
    });

    if (res.status === 401) {
      store.setCloudSessionStatus({ authenticated: false, syncState: "idle" });
      return { authenticated: false, driveConnected: false };
    }
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      store.setCloudSessionStatus({ syncState: "error" });
      return {
        authenticated: true,
        driveConnected: store.driveConnected,
        error: errData?.error || `HTTP ${res.status}`,
      };
    }

    const data = await res.json();
    store.applyCloudProgressMerge({
      completedModules: Array.isArray(data.completedModules) ? data.completedModules : [],
      inProgressModules: Array.isArray(data.inProgressModules) ? data.inProgressModules : [],
      completedNotebooks: Array.isArray(data.completedNotebooks) ? data.completedNotebooks : [],
      solvedProblemScores:
        data.solvedProblemScores && typeof data.solvedProblemScores === "object"
          ? data.solvedProblemScores
          : {},
      experimentRuns: Array.isArray(data.experimentLogbook)
        ? (data.experimentLogbook as ExperimentRun[])
        : [],
    });
    applyMergedIoaiState({
      ioaiModuleProgress: data.ioaiModuleProgress,
      syllabus2027Progress: data.syllabus2027Progress,
      infermlWatchedIds: data.infermlWatchedIds,
      arenaIoaiAttempts: data.arenaIoaiAttempts,
    });
    if (data.msDsfbProgress) {
      mergeMsDsfbProgressState(data.msDsfbProgress);
    }

    const syncedAt = typeof data.syncedAt === "string" ? data.syncedAt : new Date().toISOString();
    store.setCloudSessionStatus({ syncState: "synced", lastSyncedAt: syncedAt });
    return { authenticated: true, driveConnected: store.driveConnected, syncedAt };
  } catch (err) {
    store.setCloudSessionStatus({ syncState: "error" });
    return {
      authenticated: true,
      driveConnected: store.driveConnected,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}

/** Pulls auth session + cloud progress from `/api/profile`, merges locally, and persists back. */
export async function syncCloudBidirectional(): Promise<SyncCloudResult> {
  const store = useEpochStore.getState();
  try {
    const res = await fetch("/api/profile");
    if (!res.ok) {
      return { authenticated: false, driveConnected: false, error: `HTTP ${res.status}` };
    }
    const data = await res.json();
    if (!data?.authenticated) {
      store.setCloudSessionStatus({
        authenticated: false,
        user: null,
        driveConnected: false,
        syncState: "idle",
      });
      return { authenticated: false, driveConnected: false };
    }

    store.setCloudSessionStatus({
      authenticated: true,
      user: data.user ?? null,
      driveConnected: Boolean(data.driveConnected),
    });

    if (data.progress) {
      const roadmap = (data.progress.roadmapStates ?? {}) as Record<string, string>;
      const cloudCompletedModules: string[] = [];
      const cloudInProgressModules: string[] = [];
      const cloudNotebooks: string[] = [];
      for (const [key, val] of Object.entries(roadmap)) {
        if (key.startsWith("nb:")) {
          if (val === "done") cloudNotebooks.push(key.slice(3));
        } else if (val === "done") {
          cloudCompletedModules.push(key);
        } else if (val === "in_progress") {
          cloudInProgressModules.push(key);
        }
      }

      const branchScores = (data.progress.branchScores ?? {}) as Record<string, number>;
      const cloudSolvedScores: Record<string, number> = {};
      for (const [key, score] of Object.entries(branchScores)) {
        if (key.startsWith("prob:")) {
          cloudSolvedScores[key.slice(5)] = Number(score) || 1;
        }
      }

      store.applyCloudProgressMerge({
        completedModules: cloudCompletedModules,
        inProgressModules: cloudInProgressModules,
        completedNotebooks: cloudNotebooks,
        solvedProblemScores: cloudSolvedScores,
        experimentRuns: Array.isArray(data.progress.experimentLogbook)
          ? (data.progress.experimentLogbook as ExperimentRun[])
          : [],
      });
      applyMergedIoaiState({
        ioaiModuleProgress: data.progress.ioaiModuleProgress,
        syllabus2027Progress: data.progress.syllabus2027Progress,
        infermlWatchedIds: data.progress.infermlWatchedIds,
        arenaIoaiAttempts: data.progress.arenaIoaiAttempts,
      });
      if (data.progress.msDsfbProgress) {
        mergeMsDsfbProgressState(data.progress.msDsfbProgress);
      }
    }

    return await pushMergedProgressToCloud();
  } catch (err) {
    store.setCloudSessionStatus({ syncState: "error" });
    return {
      authenticated: store.cloudAuthenticated,
      driveConnected: store.driveConnected,
      error: err instanceof Error ? err.message : "Sync failed",
    };
  }
}
