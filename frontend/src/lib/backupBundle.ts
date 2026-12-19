import type {
  EpochState,
  ExperimentRun,
  ImportedExamDeck,
  ImportedExamProblem,
  ReviewItem,
} from "@/store/useEpochStore";

export interface EpochBackupBundle {
  schema_version: "epoch-backup-v1";
  exported_at: string;
  state: {
    completedModules: string[];
    solvedProblems: EpochState["solvedProblems"];
    reviewQueue: ReviewItem[];
    labNotes: Record<string, string>;
    experimentRuns: ExperimentRun[];
    importedDecks: ImportedExamDeck[];
  };
}

export function buildBackupBundle(state: EpochState): EpochBackupBundle {
  return {
    schema_version: "epoch-backup-v1",
    exported_at: new Date().toISOString(),
    state: {
      completedModules: state.completedModules,
      solvedProblems: state.solvedProblems,
      reviewQueue: state.reviewQueue,
      labNotes: state.labNotes,
      experimentRuns: state.experimentRuns,
      importedDecks: state.importedDecks,
    },
  };
}

export function downloadBackupBundle(state: EpochState): EpochBackupBundle {
  const bundle = buildBackupBundle(state);
  const blob = new Blob([JSON.stringify(bundle, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `epoch-backup-${new Date().toISOString().slice(0, 10)}.epoch.json`;
  document.body.appendChild(anchor);
  anchor.click();
  URL.revokeObjectURL(url);
  anchor.remove();
  return bundle;
}

export function validateBackupBundle(raw: unknown): EpochBackupBundle | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  if (obj.schema_version !== "epoch-backup-v1") return null;
  if (!obj.state || typeof obj.state !== "object") return null;
  const st = obj.state as Record<string, unknown>;

  return {
    schema_version: "epoch-backup-v1",
    exported_at: typeof obj.exported_at === "string" ? obj.exported_at : new Date().toISOString(),
    state: {
      completedModules: Array.isArray(st.completedModules)
        ? st.completedModules.filter((x): x is string => typeof x === "string")
        : [],
      solvedProblems:
        st.solvedProblems && typeof st.solvedProblems === "object" && !Array.isArray(st.solvedProblems)
          ? (st.solvedProblems as EpochState["solvedProblems"])
          : {},
      reviewQueue: Array.isArray(st.reviewQueue) ? (st.reviewQueue as ReviewItem[]) : [],
      labNotes:
        st.labNotes && typeof st.labNotes === "object" && !Array.isArray(st.labNotes)
          ? (st.labNotes as Record<string, string>)
          : {},
      experimentRuns: Array.isArray(st.experimentRuns)
        ? (st.experimentRuns as ExperimentRun[])
        : [],
      importedDecks: Array.isArray(st.importedDecks)
        ? (st.importedDecks as ImportedExamDeck[])
        : [],
    },
  };
}

export function normalizeImportedDeck(
  raw: unknown,
  fileName: string,
  assets: Record<string, string> = {}
): ImportedExamDeck | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const rawProblems = Array.isArray(obj.problems)
    ? obj.problems
    : Array.isArray(obj.questions)
    ? obj.questions
    : Array.isArray(raw)
    ? raw
    : null;

  if (!rawProblems || rawProblems.length === 0) return null;

  const problems: ImportedExamProblem[] = rawProblems
    .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === "object"))
    .map((p, idx) => {
      const kindRaw = String(p.kind || p.type || "mcq").toLowerCase();
      const kind: ImportedExamProblem["kind"] =
        kindRaw.includes("coding")
          ? "coding"
          : kindRaw.includes("math") || kindRaw.includes("numeric")
          ? "math-derivation"
          : "mcq";

      const optionsRaw = Array.isArray(p.options) ? p.options : undefined;
      const options = optionsRaw?.map((opt, optIdx) => {
        if (typeof opt === "string") {
          return { id: String.fromCharCode(97 + optIdx), labelMarkdown: opt };
        }
        const o = opt as Record<string, unknown>;
        return {
          id: String(o.id ?? String.fromCharCode(97 + optIdx)),
          labelMarkdown: String(o.labelMarkdown ?? o.label ?? ""),
        };
      });

      return {
        id: String(p.id || `imported-${idx + 1}`),
        track: (p.track as ImportedExamProblem["track"]) || "harness-ai",
        moduleSlug: typeof p.moduleSlug === "string" ? p.moduleSlug : "imported",
        title: String(p.title || `Problem ${idx + 1}`),
        kind,
        difficulty: (p.difficulty as ImportedExamProblem["difficulty"]) || "intermediate",
        promptMarkdown: String(p.promptMarkdown ?? p.prompt ?? p.text ?? ""),
        diagram:
          p.diagram && typeof p.diagram === "object"
            ? (p.diagram as ImportedExamProblem["diagram"])
            : undefined,
        options,
        correctOptionId:
          typeof p.correctOptionId === "string"
            ? p.correctOptionId
            : typeof p.correctIndex === "number" && options?.[p.correctIndex]
            ? options[p.correctIndex].id
            : undefined,
        expectedNumericValue:
          typeof p.expectedNumericValue === "number" ? p.expectedNumericValue : undefined,
        tolerance: typeof p.tolerance === "number" ? p.tolerance : 1e-4,
        expectedLatexHint:
          typeof p.expectedLatexHint === "string" ? p.expectedLatexHint : undefined,
        starterCode: typeof p.starterCode === "string" ? p.starterCode : undefined,
        testCases: Array.isArray(p.testCases)
          ? (p.testCases as ImportedExamProblem["testCases"])
          : undefined,
        hints:
          p.hints && typeof p.hints === "object"
            ? (p.hints as ImportedExamProblem["hints"])
            : undefined,
        explanationMarkdown:
          typeof p.explanationMarkdown === "string"
            ? p.explanationMarkdown
            : typeof p.explanation === "string"
            ? p.explanation
            : undefined,
      };
    });

  if (problems.length === 0) return null;

  return {
    id: String(obj.id || `deck-${Date.now()}`),
    title: String(obj.title || fileName.replace(/\.(zip|json)$/i, "")),
    description: typeof obj.description === "string" ? obj.description : undefined,
    importedAt: new Date().toISOString(),
    sourceFileName: fileName,
    problems,
    assets,
  };
}

async function inflateRawBytes(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("DecompressionStream unavailable");
  }
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const ds = new DecompressionStream("deflate-raw");
  const writer = ds.writable.getWriter();
  await writer.write(copy);
  await writer.close();
  const outBuf = await new Response(ds.readable).arrayBuffer();
  return new Uint8Array(outBuf);
}

export async function parseZipExamArchive(file: File): Promise<ImportedExamDeck | null> {
  const buf = await file.arrayBuffer();
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);
  const decoder = new TextDecoder("utf-8");

  // Locate End of Central Directory signature 0x06054b50 from tail
  let eocdOffset = -1;
  for (let i = Math.max(0, bytes.length - 65558); i <= bytes.length - 22; i++) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
    }
  }
  if (eocdOffset < 0) return null;

  const entryCount = view.getUint16(eocdOffset + 10, true);
  let cursor = view.getUint32(eocdOffset + 16, true);

  const files: Record<string, Uint8Array> = {};
  for (let idx = 0; idx < entryCount && cursor + 46 <= bytes.length; idx++) {
    if (view.getUint32(cursor, true) !== 0x02014b50) break;
    const method = view.getUint16(cursor + 10, true);
    const compSize = view.getUint32(cursor + 20, true);
    const nameLen = view.getUint16(cursor + 28, true);
    const extraLen = view.getUint16(cursor + 30, true);
    const commentLen = view.getUint16(cursor + 32, true);
    const localHeaderOffset = view.getUint32(cursor + 42, true);
    const name = decoder.decode(bytes.subarray(cursor + 46, cursor + 46 + nameLen));
    cursor += 46 + nameLen + extraLen + commentLen;

    if (name.endsWith("/")) continue;
    if (view.getUint32(localHeaderOffset, true) !== 0x04034b50) continue;
    const localNameLen = view.getUint16(localHeaderOffset + 26, true);
    const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const compressed = bytes.subarray(dataStart, dataStart + compSize);

    if (method === 0) {
      files[name] = compressed;
    } else if (method === 8) {
      files[name] = await inflateRawBytes(compressed);
    }
  }

  let manifestMeta: { title?: string; description?: string; id?: string } = {};
  if (files["manifest.json"]) {
    try {
      manifestMeta = JSON.parse(decoder.decode(files["manifest.json"]));
    } catch {
      manifestMeta = {};
    }
  }

  const assets: Record<string, string> = {};
  const collectedProblems: unknown[] = [];

  for (const [name, content] of Object.entries(files)) {
    const lower = name.toLowerCase();
    if (lower.endsWith(".svg")) {
      assets[name] = decoder.decode(content);
    } else if (lower.endsWith(".json") && name !== "manifest.json") {
      try {
        const parsed = JSON.parse(decoder.decode(content));
        if (Array.isArray(parsed)) {
          collectedProblems.push(...parsed);
        } else if (parsed && Array.isArray(parsed.problems)) {
          collectedProblems.push(...parsed.problems);
        } else if (parsed && Array.isArray(parsed.questions)) {
          collectedProblems.push(...parsed.questions);
        } else if (parsed && typeof parsed === "object" && (parsed.promptMarkdown || parsed.prompt)) {
          collectedProblems.push(parsed);
        }
      } catch {
        // Ignore malformed secondary json entries inside zip archive.
      }
    }
  }

  return normalizeImportedDeck(
    {
      id: manifestMeta.id,
      title: manifestMeta.title || file.name.replace(/\.zip$/i, ""),
      description: manifestMeta.description,
      problems: collectedProblems,
    },
    file.name,
    assets
  );
}
