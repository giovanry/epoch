const KEY_MAP: Record<string, string> = {
  axion_progress: "epoch_progress",
  axion_notes: "epoch_lab_notes",
  axion_imported_decks: "epoch_imported_decks",
  axion_groq_key: "epoch_groq_api_key",
  axion_error_log: "epoch_review_queue",
  axiom_curriculum_progress_v1: "epoch_legacy_curriculum_progress",
  axiom_ai_roadmap_status_v1: "epoch_legacy_roadmap_status",
  axiom_feynman_notes_v1: "epoch_legacy_feynman_notes",
  axiom_video_notes_v1: "epoch_legacy_video_notes",
  axiom_experiment_logbook_v1: "epoch_legacy_experiments",
  axiom_local_datasets_v1: "epoch_legacy_datasets",
};

export interface MigratedSeedData {
  completedModules: string[];
  labNotes: Record<string, string>;
  groqApiKey: string;
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function migrateAxionStorage(): MigratedSeedData {
  const empty: MigratedSeedData = { completedModules: [], labNotes: {}, groqApiKey: "" };
  if (typeof window === "undefined" || typeof window.localStorage === "undefined") {
    return empty;
  }

  if (localStorage.getItem("epoch_migration_v1_done") !== "true") {
    for (const [oldKey, newKey] of Object.entries(KEY_MAP)) {
      const legacyValue = localStorage.getItem(oldKey);
      if (legacyValue !== null && localStorage.getItem(newKey) === null) {
        localStorage.setItem(newKey, legacyValue);
      }
    }

    localStorage.removeItem("axion_active_app");
    localStorage.removeItem("arc_redirect_flag");
    localStorage.setItem("epoch_migration_v1_done", "true");
  }

  const completedSet = new Set<string>();
  const axionProg = safeParse<unknown>(localStorage.getItem("epoch_progress"), []);
  if (Array.isArray(axionProg)) {
    axionProg.forEach((v) => typeof v === "string" && completedSet.add(v));
  }

  const axiomCurr = safeParse<{ completedLessonIds?: string[] }>(
    localStorage.getItem("epoch_legacy_curriculum_progress"),
    {}
  );
  if (Array.isArray(axiomCurr.completedLessonIds)) {
    axiomCurr.completedLessonIds.forEach((v) => typeof v === "string" && completedSet.add(v));
  }

  const roadmapStatus = safeParse<Record<string, string>>(
    localStorage.getItem("epoch_legacy_roadmap_status"),
    {}
  );
  for (const [nodeId, status] of Object.entries(roadmapStatus)) {
    if (status === "completed") completedSet.add(nodeId);
  }

  const labNotes: Record<string, string> = {};
  const axionNotes = safeParse<Record<string, string>>(localStorage.getItem("epoch_lab_notes"), {});
  if (axionNotes && typeof axionNotes === "object" && !Array.isArray(axionNotes)) {
    Object.assign(labNotes, axionNotes);
  }

  const feynmanNotes = safeParse<Record<string, { summaryText?: string }>>(
    localStorage.getItem("epoch_legacy_feynman_notes"),
    {}
  );
  if (feynmanNotes && typeof feynmanNotes === "object") {
    for (const [topicId, entry] of Object.entries(feynmanNotes)) {
      if (entry?.summaryText && !labNotes[topicId]) {
        labNotes[topicId] = entry.summaryText;
      }
    }
  }

  const groqApiKey = localStorage.getItem("epoch_groq_api_key") || "";

  return {
    completedModules: Array.from(completedSet),
    labNotes,
    groqApiKey,
  };
}
