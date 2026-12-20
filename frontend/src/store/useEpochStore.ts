"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { migrateAxionStorage } from "@/lib/migration";

export type ThemeMode = "dark" | "light";
export type LocaleCode = "en" | "id";
export type TrackId = "explore-python" | "optimize-code" | "harness-ai";
export type GroqModelId =
  | "llama-3.3-70b-versatile"
  | "llama-3.1-8b-instant"
  | "openai/gpt-oss-120b"
  | "openai/gpt-oss-20b"
  | "local-fallback";

export interface ExperimentRun {
  id: string;
  moduleSlug: string;
  timestamp: string;
  hyperparams: Record<string, number | string>;
  metrics: {
    loss?: number;
    accuracy?: number;
    f1Score?: number;
    rmse?: number;
  };
  notes?: string;
}

export interface ReviewItem {
  problemId: string;
  moduleSlug: string;
  failedCount: number;
  intervalDays: number;
  lastAttemptedAt: string;
  nextReviewAt: string;
  lastErrorSummary: string;
}

export interface ImportedExamProblem {
  id: string;
  track?: TrackId;
  moduleSlug?: string;
  title: string;
  kind: "mcq" | "math-derivation" | "coding";
  difficulty?: "foundational" | "intermediate" | "olympiad";
  promptMarkdown: string;
  diagram?: {
    id: string;
    caption: string;
    svgMarkup: string;
  };
  options?: { id: string; labelMarkdown: string }[];
  correctOptionId?: string;
  expectedNumericValue?: number;
  tolerance?: number;
  expectedLatexHint?: string;
  starterCode?: string;
  testCases?: {
    id: string;
    description: string;
    assertionCode: string;
    hidden?: boolean;
  }[];
  hints?: {
    tier1Concept: string;
    tier2Pseudocode: string;
    tier3CodeDiff: string;
  };
  explanationMarkdown?: string;
}

export interface ImportedExamDeck {
  id: string;
  title: string;
  description?: string;
  importedAt: string;
  sourceFileName: string;
  problems: ImportedExamProblem[];
  assets?: Record<string, string>;
}

export interface ExamAnswerRecord {
  selectedOptionId?: string;
  numericValue?: string;
  latexWork?: string;
  code?: string;
  flagged?: boolean;
}

export interface ExamSessionState {
  deckId: string;
  deckTitle: string;
  strictMode: boolean;
  durationMinutes: number;
  startedAt: string;
  endsAt: string;
  currentIndex: number;
  problemIds: string[];
  answers: Record<string, ExamAnswerRecord>;
  submitted: boolean;
}

export interface NotebookCell {
  id: string;
  kind: "code" | "markdown";
  content: string;
  stdout?: string;
  stderr?: string;
  executionTimeMs?: number;
  variables?: { name: string; type: string; shape?: number[]; dtype?: string }[];
  plotData?: string | null;
}

export interface EpochState {
  theme: ThemeMode;
  locale: LocaleCode;
  kernelUrl: string;
  groqApiKey: string;
  groqModel: GroqModelId;
  completedModules: string[];
  inProgressModules: string[];
  completedNotebooks: string[];
  solvedProblems: Record<
    string,
    { score: number; solvedAt: string; attempts: number; assisted?: boolean }
  >;
  reviewQueue: ReviewItem[];
  labNotes: Record<string, string>;
  experimentRuns: ExperimentRun[];
  importedDecks: ImportedExamDeck[];
  activeExamSession: ExamSessionState | null;
  notebookCellsByModule: Record<string, NotebookCell[]>;

  // Transient UI drawer and modal state
  hasHydrated: boolean;
  isSidebarOpen: boolean;
  isCommandPaletteOpen: boolean;
  isGlossaryOpen: boolean;
  activeGlossaryTermId: string | null;
  isLabNotesOpen: boolean;
  labNotesModuleSlug: string;
  isDropzoneOpen: boolean;
  isKernelModalOpen: boolean;
  isAssistantOpen: boolean;

  // Transient cloud session and sync state (never persisted locally)
  cloudAuthenticated: boolean;
  cloudUser: { id: string; name?: string | null; email?: string | null; image?: string | null } | null;
  driveConnected: boolean;
  cloudSyncState: "idle" | "syncing" | "synced" | "error";
  lastSyncedAt: string | null;

  // Actions
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setLocale: (locale: LocaleCode) => void;
  toggleLocale: () => void;
  setKernelUrl: (url: string) => void;
  setGroqConfig: (apiKey: string, model: GroqModelId) => void;
  markModuleInProgress: (slug: string) => void;
  toggleModuleComplete: (slug: string, forceState?: boolean) => void;
  toggleNotebookComplete: (notebookId: string) => void;
  recordProblemAttempt: (params: {
    problemId: string;
    moduleSlug: string;
    passed: boolean;
    assisted?: boolean;
    errorSummary?: string;
  }) => void;
  addMissedToReviewQueue: (
    items: { problemId: string; moduleSlug: string; errorSummary: string }[]
  ) => void;
  saveLabNote: (moduleSlug: string, content: string) => void;
  logExperimentRun: (run: Omit<ExperimentRun, "id" | "timestamp">) => void;
  setNotebookCells: (moduleSlug: string, cells: NotebookCell[]) => void;
  addImportedDeck: (deck: ImportedExamDeck) => void;
  startExamSession: (session: ExamSessionState) => void;
  updateExamAnswer: (problemId: string, patch: Partial<ExamAnswerRecord>) => void;
  setExamCurrentIndex: (index: number) => void;
  finishExamSession: () => void;
  clearExamSession: () => void;
  mergeBackupState: (payload: {
    completedModules: string[];
    solvedProblems: EpochState["solvedProblems"];
    reviewQueue: ReviewItem[];
    labNotes: Record<string, string>;
    experimentRuns: ExperimentRun[];
    importedDecks: ImportedExamDeck[];
  }) => void;
  replaceBackupState: (payload: {
    completedModules: string[];
    solvedProblems: EpochState["solvedProblems"];
    reviewQueue: ReviewItem[];
    labNotes: Record<string, string>;
    experimentRuns: ExperimentRun[];
    importedDecks: ImportedExamDeck[];
  }) => void;
  resetLocalProgress: () => void;
  runStartupMigration: () => void;

  // UI toggles & cloud sync actions
  setSidebarOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  openGlossary: (termId?: string | null) => void;
  closeGlossary: () => void;
  openLabNotes: (moduleSlug: string) => void;
  closeLabNotes: () => void;
  setDropzoneOpen: (open: boolean) => void;
  setKernelModalOpen: (open: boolean) => void;
  setAssistantOpen: (open: boolean) => void;
  setCloudSessionStatus: (payload: {
    authenticated?: boolean;
    user?: { id: string; name?: string | null; email?: string | null; image?: string | null } | null;
    driveConnected?: boolean;
    syncState?: "idle" | "syncing" | "synced" | "error";
    lastSyncedAt?: string | null;
  }) => void;
  applyCloudProgressMerge: (payload: {
    completedModules?: string[];
    inProgressModules?: string[];
    completedNotebooks?: string[];
    solvedProblemScores?: Record<string, number>;
    experimentRuns?: ExperimentRun[];
  }) => void;
}

const DEFAULT_PERSISTED = {
  theme: "dark" as ThemeMode,
  locale: "en" as LocaleCode,
  kernelUrl: "http://127.0.0.1:8000",
  groqApiKey: "",
  groqModel: "llama-3.3-70b-versatile" as GroqModelId,
  completedModules: [] as string[],
  inProgressModules: [] as string[],
  completedNotebooks: [] as string[],
  solvedProblems: {} as EpochState["solvedProblems"],
  reviewQueue: [] as ReviewItem[],
  labNotes: {} as Record<string, string>,
  experimentRuns: [] as ExperimentRun[],
  importedDecks: [] as ImportedExamDeck[],
  activeExamSession: null as ExamSessionState | null,
  notebookCellsByModule: {} as Record<string, NotebookCell[]>,
};

function syncDocumentAttributes(theme: ThemeMode, locale: LocaleCode) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
  document.documentElement.lang = locale;
}

const NEXT_INTERVAL_DAYS: Record<number, number> = {
  1: 3,
  3: 7,
};

export const useEpochStore = create<EpochState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_PERSISTED,
      hasHydrated: false,
      isSidebarOpen: false,
      isCommandPaletteOpen: false,
      isGlossaryOpen: false,
      activeGlossaryTermId: null,
      isLabNotesOpen: false,
      labNotesModuleSlug: "python-memory-vectors",
      isDropzoneOpen: false,
      isKernelModalOpen: false,
      isAssistantOpen: false,
      cloudAuthenticated: false,
      cloudUser: null,
      driveConnected: false,
      cloudSyncState: "idle",
      lastSyncedAt: null,

      setTheme: (theme) => {
        syncDocumentAttributes(theme, get().locale);
        set({ theme });
      },
      toggleTheme: () => {
        const next: ThemeMode = get().theme === "dark" ? "light" : "dark";
        syncDocumentAttributes(next, get().locale);
        set({ theme: next });
      },
      setLocale: (locale) => {
        syncDocumentAttributes(get().theme, locale);
        set({ locale });
      },
      toggleLocale: () => {
        const next: LocaleCode = get().locale === "en" ? "id" : "en";
        syncDocumentAttributes(get().theme, next);
        set({ locale: next });
      },
      setKernelUrl: (kernelUrl) => set({ kernelUrl: kernelUrl.trim() || "http://127.0.0.1:8000" }),
      setGroqConfig: (groqApiKey, groqModel) => {
        if (typeof window !== "undefined") {
          localStorage.setItem("epoch_groq_api_key", groqApiKey);
        }
        set({ groqApiKey, groqModel });
      },

      markModuleInProgress: (slug) =>
        set((state) => {
          if (state.completedModules.includes(slug) || state.inProgressModules.includes(slug)) {
            return state;
          }
          return { inProgressModules: [...state.inProgressModules, slug] };
        }),

      toggleModuleComplete: (slug, forceState) =>
        set((state) => {
          const isDone = state.completedModules.includes(slug);
          const nextDone = forceState !== undefined ? forceState : !isDone;
          const completedModules = nextDone
            ? Array.from(new Set([...state.completedModules, slug]))
            : state.completedModules.filter((s) => s !== slug);
          const inProgressModules = state.inProgressModules.filter((s) => s !== slug);
          return { completedModules, inProgressModules };
        }),

      toggleNotebookComplete: (notebookId) =>
        set((state) => {
          const exists = state.completedNotebooks.includes(notebookId);
          const nextNotebooks = exists
            ? state.completedNotebooks.filter((id) => id !== notebookId)
            : [...state.completedNotebooks, notebookId];
          const xpKey = `nb:${notebookId}`;
          const nextSolved = { ...state.solvedProblems };
          if (!exists) {
            nextSolved[xpKey] = {
              score: 1.0,
              solvedAt: new Date().toISOString(),
              attempts: 1,
            };
          } else {
            delete nextSolved[xpKey];
          }
          return {
            completedNotebooks: nextNotebooks,
            solvedProblems: nextSolved,
          };
        }),

      recordProblemAttempt: ({ problemId, moduleSlug, passed, assisted = false, errorSummary }) =>
        set((state) => {
          const now = new Date();
          const nowIso = now.toISOString();
          const existing = state.solvedProblems[problemId];

          if (passed) {
            const nextSolved = {
              ...state.solvedProblems,
              [problemId]: {
                score: assisted ? 0.7 : 1.0,
                solvedAt: nowIso,
                attempts: (existing?.attempts ?? 0) + 1,
                assisted,
              },
            };

            let nextQueue = [...state.reviewQueue];
            const queueItem = nextQueue.find((q) => q.problemId === problemId);
            if (queueItem && !assisted) {
              const nextInterval = NEXT_INTERVAL_DAYS[queueItem.intervalDays];
              if (!nextInterval) {
                nextQueue = nextQueue.filter((q) => q.problemId !== problemId);
              } else {
                const nextDue = new Date(now.getTime() + nextInterval * 86400_000).toISOString();
                nextQueue = nextQueue.map((q) =>
                  q.problemId === problemId
                    ? {
                        ...q,
                        intervalDays: nextInterval,
                        lastAttemptedAt: nowIso,
                        nextReviewAt: nextDue,
                      }
                    : q
                );
              }
            }
            return { solvedProblems: nextSolved, reviewQueue: nextQueue };
          }

          const nextDue = new Date(now.getTime() + 86400_000).toISOString();
          const prevQueue = state.reviewQueue.find((q) => q.problemId === problemId);
          const nextQueue = prevQueue
            ? state.reviewQueue.map((q) =>
                q.problemId === problemId
                  ? {
                      ...q,
                      failedCount: q.failedCount + 1,
                      intervalDays: 1,
                      lastAttemptedAt: nowIso,
                      nextReviewAt: nextDue,
                      lastErrorSummary: errorSummary || q.lastErrorSummary,
                    }
                  : q
              )
            : [
                ...state.reviewQueue,
                {
                  problemId,
                  moduleSlug,
                  failedCount: 1,
                  intervalDays: 1,
                  lastAttemptedAt: nowIso,
                  nextReviewAt: nextDue,
                  lastErrorSummary: errorSummary || "Incorrect submission",
                },
              ];

          return {
            solvedProblems: existing
              ? {
                  ...state.solvedProblems,
                  [problemId]: { ...existing, attempts: existing.attempts + 1 },
                }
              : state.solvedProblems,
            reviewQueue: nextQueue,
          };
        }),

      addMissedToReviewQueue: (items) =>
        set((state) => {
          const now = new Date();
          const nowIso = now.toISOString();
          const dueIso = nowIso;
          const nextQueue = [...state.reviewQueue];

          for (const item of items) {
            const idx = nextQueue.findIndex((q) => q.problemId === item.problemId);
            if (idx >= 0) {
              nextQueue[idx] = {
                ...nextQueue[idx],
                failedCount: nextQueue[idx].failedCount + 1,
                intervalDays: 1,
                lastAttemptedAt: nowIso,
                nextReviewAt: dueIso,
                lastErrorSummary: item.errorSummary,
              };
            } else {
              nextQueue.push({
                problemId: item.problemId,
                moduleSlug: item.moduleSlug,
                failedCount: 1,
                intervalDays: 1,
                lastAttemptedAt: nowIso,
                nextReviewAt: dueIso,
                lastErrorSummary: item.errorSummary,
              });
            }
          }
          return { reviewQueue: nextQueue };
        }),

      saveLabNote: (moduleSlug, content) =>
        set((state) => ({
          labNotes: { ...state.labNotes, [moduleSlug]: content },
        })),

      logExperimentRun: (run) =>
        set((state) => ({
          experimentRuns: [
            {
              ...run,
              id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              timestamp: new Date().toISOString(),
            },
            ...state.experimentRuns,
          ],
        })),

      setNotebookCells: (moduleSlug, cells) =>
        set((state) => ({
          notebookCellsByModule: { ...state.notebookCellsByModule, [moduleSlug]: cells },
        })),

      addImportedDeck: (deck) =>
        set((state) => ({
          importedDecks: [
            deck,
            ...state.importedDecks.filter((d) => d.id !== deck.id),
          ],
        })),

      startExamSession: (session) =>
        set({
          activeExamSession: session,
          isAssistantOpen: session.strictMode ? false : get().isAssistantOpen,
        }),

      updateExamAnswer: (problemId, patch) =>
        set((state) => {
          if (!state.activeExamSession) return state;
          const prev = state.activeExamSession.answers[problemId] || {};
          return {
            activeExamSession: {
              ...state.activeExamSession,
              answers: {
                ...state.activeExamSession.answers,
                [problemId]: { ...prev, ...patch },
              },
            },
          };
        }),

      setExamCurrentIndex: (currentIndex) =>
        set((state) =>
          state.activeExamSession
            ? { activeExamSession: { ...state.activeExamSession, currentIndex } }
            : state
        ),

      finishExamSession: () =>
        set((state) =>
          state.activeExamSession
            ? { activeExamSession: { ...state.activeExamSession, submitted: true } }
            : state
        ),

      clearExamSession: () => set({ activeExamSession: null }),

      mergeBackupState: (payload) =>
        set((state) => {
          const mergedQueueMap = new Map<string, ReviewItem>();
          for (const q of state.reviewQueue) mergedQueueMap.set(q.problemId, q);
          for (const q of payload.reviewQueue) {
            if (!mergedQueueMap.has(q.problemId)) mergedQueueMap.set(q.problemId, q);
          }

          const mergedDecksMap = new Map<string, ImportedExamDeck>();
          for (const d of state.importedDecks) mergedDecksMap.set(d.id, d);
          for (const d of payload.importedDecks) mergedDecksMap.set(d.id, d);

          const mergedRunsMap = new Map<string, ExperimentRun>();
          for (const r of state.experimentRuns) mergedRunsMap.set(r.id, r);
          for (const r of payload.experimentRuns) mergedRunsMap.set(r.id, r);

          return {
            completedModules: Array.from(
              new Set([...state.completedModules, ...payload.completedModules])
            ),
            solvedProblems: { ...state.solvedProblems, ...payload.solvedProblems },
            reviewQueue: Array.from(mergedQueueMap.values()),
            labNotes: { ...state.labNotes, ...payload.labNotes },
            experimentRuns: Array.from(mergedRunsMap.values()),
            importedDecks: Array.from(mergedDecksMap.values()),
          };
        }),

      replaceBackupState: (payload) =>
        set({
          completedModules: payload.completedModules,
          solvedProblems: payload.solvedProblems,
          reviewQueue: payload.reviewQueue,
          labNotes: payload.labNotes,
          experimentRuns: payload.experimentRuns,
          importedDecks: payload.importedDecks,
        }),

      resetLocalProgress: () =>
        set({
          completedModules: [],
          inProgressModules: [],
          solvedProblems: {},
          reviewQueue: [],
          labNotes: {},
          experimentRuns: [],
          importedDecks: [],
          activeExamSession: null,
          notebookCellsByModule: {},
        }),

      runStartupMigration: () => {
        const migrated = migrateAxionStorage();
        useEpochStore.persist.rehydrate();
        const state = get();
        syncDocumentAttributes(state.theme, state.locale);

        const mergedModules = Array.from(
          new Set([...state.completedModules, ...migrated.completedModules])
        );
        const mergedNotes = { ...migrated.labNotes, ...state.labNotes };
        const groqApiKey = state.groqApiKey || migrated.groqApiKey;

        set({
          hasHydrated: true,
          completedModules: mergedModules,
          labNotes: mergedNotes,
          groqApiKey,
        });
      },

      setSidebarOpen: (isSidebarOpen) => set({ isSidebarOpen }),
      setCommandPaletteOpen: (isCommandPaletteOpen) => set({ isCommandPaletteOpen }),
      openGlossary: (termId = null) =>
        set({ isGlossaryOpen: true, activeGlossaryTermId: termId }),
      closeGlossary: () => set({ isGlossaryOpen: false }),
      openLabNotes: (moduleSlug) =>
        set({ isLabNotesOpen: true, labNotesModuleSlug: moduleSlug }),
      closeLabNotes: () => set({ isLabNotesOpen: false }),
      setDropzoneOpen: (isDropzoneOpen) => set({ isDropzoneOpen }),
      setKernelModalOpen: (isKernelModalOpen) => set({ isKernelModalOpen }),
      setAssistantOpen: (isAssistantOpen) => set({ isAssistantOpen }),
      setCloudSessionStatus: (payload) =>
        set((state) => ({
          cloudAuthenticated:
            payload.authenticated !== undefined
              ? payload.authenticated
              : state.cloudAuthenticated,
          cloudUser: payload.user !== undefined ? payload.user : state.cloudUser,
          driveConnected:
            payload.driveConnected !== undefined ? payload.driveConnected : state.driveConnected,
          cloudSyncState:
            payload.syncState !== undefined ? payload.syncState : state.cloudSyncState,
          lastSyncedAt:
            payload.lastSyncedAt !== undefined ? payload.lastSyncedAt : state.lastSyncedAt,
        })),
      applyCloudProgressMerge: (payload) =>
        set((state) => {
          const completedModules = Array.from(
            new Set([...state.completedModules, ...(payload.completedModules ?? [])])
          );
          const inProgressModules = Array.from(
            new Set([...state.inProgressModules, ...(payload.inProgressModules ?? [])])
          ).filter((slug) => !completedModules.includes(slug));
          const completedNotebooks = Array.from(
            new Set([...state.completedNotebooks, ...(payload.completedNotebooks ?? [])])
          );
          const solvedProblems = { ...state.solvedProblems };
          for (const [probId, score] of Object.entries(payload.solvedProblemScores ?? {})) {
            const existing = solvedProblems[probId];
            if (!existing || score > existing.score) {
              solvedProblems[probId] = {
                score,
                solvedAt: existing?.solvedAt || new Date().toISOString(),
                attempts: existing?.attempts || 1,
                assisted: existing?.assisted,
              };
            }
          }
          const runMap = new Map<string, ExperimentRun>();
          for (const run of payload.experimentRuns ?? []) {
            if (run?.id) runMap.set(run.id, run);
          }
          for (const run of state.experimentRuns) {
            runMap.set(run.id, run);
          }
          return {
            completedModules,
            inProgressModules,
            completedNotebooks,
            solvedProblems,
            experimentRuns: Array.from(runMap.values()).slice(-100),
          };
        }),
    }),
    {
      name: "epoch_app_state_v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        theme: state.theme,
        locale: state.locale,
        kernelUrl: state.kernelUrl,
        groqApiKey: state.groqApiKey,
        groqModel: state.groqModel,
        completedModules: state.completedModules,
        inProgressModules: state.inProgressModules,
        completedNotebooks: state.completedNotebooks,
        solvedProblems: state.solvedProblems,
        reviewQueue: state.reviewQueue,
        labNotes: state.labNotes,
        experimentRuns: state.experimentRuns,
        importedDecks: state.importedDecks,
        activeExamSession: state.activeExamSession,
        notebookCellsByModule: state.notebookCellsByModule,
      }),
    }
  )
);
