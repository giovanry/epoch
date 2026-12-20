import fs from "node:fs";
import path from "node:path";

const DEFAULT_SOURCE =
  process.argv[2] ||
  process.env.MS_DSFB_PATH ||
  "C:\\Users\\Giovanry Silalahi\\Desktop\\National Science Olympics\\Microsoft Basic To Data Science\\Data-Science-For-Beginners";

const WORKSPACE_ROOT = process.cwd();
const OUT_ROOT = path.join(WORKSPACE_ROOT, "content", "ms-dsfb");
const LESSONS_OUT = path.join(OUT_ROOT, "lessons");
const NOTEBOOKS_OUT = path.join(OUT_ROOT, "notebooks");
const FRONTEND_DATA_OUT = path.join(WORKSPACE_ROOT, "frontend", "src", "data", "ms-dsfb");
const DATASET_REGISTRY_PATH = path.join(WORKSPACE_ROOT, "frontend", "src", "data", "datasets-registry.json");

const GITHUB_REPO = "microsoft/Data-Science-For-Beginners";
const GITHUB_RAW_BASE = `https://raw.githubusercontent.com/${GITHUB_REPO}/main`;
const GITHUB_BLOB_BASE = `https://github.com/${GITHUB_REPO}/blob/main`;

const IGNORED_DIRS = new Set([
  "translations",
  "translated_images",
  "pdf",
  ".git",
  ".github",
  "node_modules",
  ".ipynb_checkpoints",
  "venv",
  "__pycache__",
  "tests",
]);

const SECTION_TITLES = {
  "1-Introduction": "Introduction to Data Science",
  "2-Working-With-Data": "Working with Data",
  "3-Data-Visualization": "Data Visualization",
  "4-Data-Science-Lifecycle": "Data Science Lifecycle",
  "5-Data-Science-In-Cloud": "Data Science in the Cloud",
  "6-Data-Science-In-Wild": "Data Science in the Wild",
};

const WEEK_RANGES = {
  1: "Minggu 1",
  2: "Minggu 1",
  3: "Minggu 2",
  4: "Minggu 2",
  5: "Minggu 3",
  6: "Minggu 3",
  7: "Minggu 4",
  8: "Minggu 4",
  9: "Minggu 5",
  10: "Minggu 5",
  11: "Minggu 6",
  12: "Minggu 6",
  13: "Minggu 7",
  14: "Minggu 7",
  15: "Minggu 8",
  16: "Minggu 8",
  17: "Minggu 9",
  18: "Minggu 9",
  19: "Minggu 10",
  20: "Minggu 10",
};

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function toPosix(p) {
  return p.split(path.sep).join("/");
}

function cleanDir(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  ensureDir(dir);
}

function extractTitleFromMarkdown(md, fallback) {
  const m = md.match(/^#\s+(.+)$/m);
  if (!m) return fallback;
  return m[1].replace(/[*_`]/g, "").trim();
}

function estimateReadingMinutes(md) {
  const words = md.replace(/```[\s\S]*?```/g, " ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(5, Math.round(words / 200));
}

function extractYouTubeIds(md) {
  const ids = new Set();
  const re = /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/g;
  let m;
  while ((m = re.exec(md)) !== null) {
    ids.add(m[1]);
  }
  return Array.from(ids);
}

function resolveRepoRelativePath(fromRepoDir, rawTarget) {
  const cleanTarget = rawTarget.split("#")[0].split("?")[0].trim();
  if (!cleanTarget) return null;
  const joined = path.posix.normalize(path.posix.join(fromRepoDir, cleanTarget));
  if (joined.startsWith("../")) return null;
  return joined.replace(/^\/+/, "");
}

function buildLessonSlugMap(sourceRoot) {
  const map = new Map(); // repoRelDir -> slug
  const list = [];
  const entries = fs
    .readdirSync(sourceRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^[1-6]-/.test(d.name))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const sec of entries) {
    const secDir = path.join(sourceRoot, sec.name);
    const subDirs = fs
      .readdirSync(secDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && /^\d{2}-/.test(d.name))
      .sort((a, b) => a.name.localeCompare(b.name));
    for (const les of subDirs) {
      const slug = les.name.toLowerCase();
      const repoRelDir = `${sec.name}/${les.name}`;
      map.set(repoRelDir, slug);
      list.push({
        sectionId: sec.name,
        sectionTitle: SECTION_TITLES[sec.name] || sec.name,
        folderName: les.name,
        repoRelDir,
        slug,
        lessonNumber: parseInt(les.name.slice(0, 2), 10),
        absDir: path.join(secDir, les.name),
      });
    }
  }
  return { map, list };
}

function rewriteDocsifyMarkdown(rawMd, repoRelDir, lessonSlugMap) {
  let md = rawMd.replace(/\r\n/g, "\n");

  // Strip top GitHub status badges & translated README links
  md = md.replace(/^\s*\[!\[.*?\]\(https:\/\/img\.shields\.io.*?\)\]\(.*?\)\s*$/gm, "");
  md = md.replace(/^\s*\[!\[.*?\]\(https:\/\/github\.com\/[^)]+\/badge\.svg\)\]\(.*?\)\s*$/gm, "");
  md = md.replace(/^.*translations\/[a-zA-Z_-]+\/README\.md.*$/gm, "");

  // Rewrite markdown image paths: ![alt](path)
  md = md.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (full, alt, target, title) => {
    if (/^https?:\/\//i.test(target) || target.startsWith("data:")) return full;
    const resolved = resolveRepoRelativePath(repoRelDir, target);
    if (!resolved) return full;
    const cdnUrl = `${GITHUB_RAW_BASE}/${encodeURI(resolved)}`;
    return title ? `![${alt}](${cdnUrl} "${title}")` : `![${alt}](${cdnUrl})`;
  });

  // Rewrite HTML <img src="..."> tags
  md = md.replace(/(<img\b[^>]*\bsrc=["'])([^"']+)(["'])/gi, (full, pre, target, post) => {
    if (/^https?:\/\//i.test(target) || target.startsWith("data:")) return full;
    const resolved = resolveRepoRelativePath(repoRelDir, target);
    if (!resolved) return full;
    return `${pre}${GITHUB_RAW_BASE}/${encodeURI(resolved)}${post}`;
  });

  // Rewrite internal relative markdown links
  md = md.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (full, text, target) => {
    if (/^(https?:|mailto:|#)/i.test(target)) return full;
    if (/ff-quizzes\.netlify\.app/i.test(target)) return full;

    const cleanTarget = target.split("#")[0].split("?")[0];
    if (/(?:^|\/)assignment\.md$/i.test(cleanTarget) && !cleanTarget.startsWith("../")) {
      return `[${text}](#assignment)`;
    }
    if (/examples\/README\.md$/i.test(cleanTarget)) {
      return `[${text}](/ms-dsfb/examples)`;
    }
    const resolved = resolveRepoRelativePath(repoRelDir, cleanTarget);
    if (!resolved) return full;

    const dirWithoutReadme = resolved.replace(/\/README\.md$/i, "").replace(/\/$/, "");
    if (lessonSlugMap.has(dirWithoutReadme)) {
      return `[${text}](/ms-dsfb/lesson/${lessonSlugMap.get(dirWithoutReadme)})`;
    }
    if (resolved.endsWith(".ipynb")) {
      return `[${text}](${GITHUB_BLOB_BASE}/${encodeURI(resolved)})`;
    }
    if (/\.(csv|tsv|json)$/i.test(resolved)) {
      return `[${text}](${GITHUB_RAW_BASE}/${encodeURI(resolved)})`;
    }
    return `[${text}](${GITHUB_BLOB_BASE}/${encodeURI(resolved)})`;
  });

  // Rewrite HTML <a href="..."> relative links
  md = md.replace(/(<a\b[^>]*\bhref=["'])([^"']+)(["'])/gi, (full, pre, target, post) => {
    if (/^(https?:|mailto:|#)/i.test(target)) return full;
    const resolved = resolveRepoRelativePath(repoRelDir, target);
    if (!resolved) return full;
    const dirWithoutReadme = resolved.replace(/\/README\.md$/i, "").replace(/\/$/, "");
    if (lessonSlugMap.has(dirWithoutReadme)) {
      return `${pre}/ms-dsfb/lesson/${lessonSlugMap.get(dirWithoutReadme)}${post}`;
    }
    return `${pre}${GITHUB_BLOB_BASE}/${encodeURI(resolved)}${post}`;
  });

  // Clean excessive blank lines
  md = md.replace(/\n{4,}/g, "\n\n\n").trim();
  return md;
}

function ingestQuizzes(sourceRoot) {
  const enDir = path.join(sourceRoot, "quiz-app", "src", "assets", "translations", "en");
  if (!fs.existsSync(enDir)) return [];

  const allQuizzes = [];
  const files = fs
    .readdirSync(enDir)
    .filter((f) => /^group-\d+\.json$/i.test(f))
    .sort();

  for (const file of files) {
    const raw = JSON.parse(fs.readFileSync(path.join(enDir, file), "utf-8"));
    const rootObj = Array.isArray(raw) ? raw[0] : raw;
    const list = Array.isArray(rootObj?.quizzes) ? rootObj.quizzes : [];
    for (const q of list) {
      const qId = Number(q.id);
      const lessonNumber = Math.floor(qId / 2) + 1;
      const type = qId % 2 === 0 ? "pre" : "post";
      const questions = (q.quiz || []).map((item) => ({
        questionText: String(item.questionText || "").trim(),
        answerOptions: (item.answerOptions || []).map((opt) => ({
          answerText: String(opt.answerText || "").trim(),
          isCorrect: opt.isCorrect === true || opt.isCorrect === "true",
        })),
        explanation: item.explanation ? String(item.explanation).trim() : "",
      }));
      allQuizzes.push({
        quizId: `ms-dsfb-quiz-${qId}`,
        rawId: qId,
        lessonNumber: Math.min(20, Math.max(1, lessonNumber)),
        type,
        title: String(q.title || `Lesson ${lessonNumber} ${type === "pre" ? "Pre" : "Post"}-Quiz`).trim(),
        questions,
      });
    }
  }
  return allQuizzes.sort((a, b) => a.rawId - b.rawId);
}

function ingestDatasets(sourceRoot) {
  const dataDir = path.join(sourceRoot, "data");
  const registry = [];
  const slugByFilename = new Map();
  if (!fs.existsSync(dataDir)) return { registry, slugByFilename };

  function walkData(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!IGNORED_DIRS.has(entry.name)) walkData(full);
      } else if (/\.(csv|tsv|json)$/i.test(entry.name)) {
        const rel = toPosix(path.relative(sourceRoot, full));
        const st = fs.statSync(full);
        const base = path.basename(entry.name, path.extname(entry.name));
        const slug = `ms-dsfb-${base.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
        const ext = path.extname(entry.name).toLowerCase().replace(".", "");
        const item = {
          id: slug,
          slug,
          title: `MS-DSFB: ${entry.name}`,
          category: "Microsoft DS for Beginners",
          filename: entry.name,
          format: ext,
          sizeBytes: st.size,
          repoPath: rel,
          sourceUrl: `${GITHUB_RAW_BASE}/${encodeURI(rel)}`,
          mountPath: `/epoch/input/ms-dsfb/${entry.name}`,
        };
        registry.push(item);
        slugByFilename.set(entry.name.toLowerCase(), slug);
      }
    }
  }
  walkData(dataDir);
  return { registry, slugByFilename };
}

function detectLibraries(codeText) {
  const libs = new Set();
  const importRe = /(?:^|\n)\s*(?:import|from)\s+([a-zA-Z_][a-zA-Z0-9_]*)/g;
  let m;
  while ((m = importRe.exec(codeText)) !== null) {
    const mod = m[1];
    if (["os", "sys", "re", "json", "math", "time", "csv", "random", "collections", "pathlib", "datetime", "typing"].includes(mod)) {
      continue;
    }
    libs.add(mod);
  }
  return Array.from(libs).sort();
}

function detectDatasets(codeText, slugByFilename) {
  const found = new Set();
  const re = /read_(?:csv|table|json|excel)\(\s*[rf]?['"]([^'"]+)['"]/gi;
  let m;
  while ((m = re.exec(codeText)) !== null) {
    const target = m[1];
    const fname = target.split(/[\\/]/).pop()?.split("?")[0]?.toLowerCase() || "";
    if (slugByFilename.has(fname)) {
      found.add(slugByFilename.get(fname));
    } else if (fname.endsWith(".csv") || fname.endsWith(".tsv")) {
      found.add(fname);
    }
  }
  return Array.from(found);
}

function stripLargeOutputs(cells) {
  return (cells || []).map((cell) => {
    const cleaned = {
      cell_type: cell.cell_type === "markdown" ? "markdown" : "code",
      source: Array.isArray(cell.source) ? cell.source : [String(cell.source || "")],
      metadata: {},
    };
    if (cleaned.cell_type === "code") {
      cleaned.execution_count = cell.execution_count ?? null;
      cleaned.outputs = (cell.outputs || [])
        .map((out) => {
          if (out?.data && typeof out.data === "object") {
            const nextData = { ...out.data };
            for (const key of ["image/png", "image/jpeg", "image/svg+xml"]) {
              if (nextData[key]) {
                const strVal = Array.isArray(nextData[key]) ? nextData[key].join("") : String(nextData[key]);
                if (strVal.length > 50000) {
                  delete nextData[key];
                }
              }
            }
            if (Object.keys(nextData).length === 0) return null;
            return { ...out, data: nextData };
          }
          return out;
        })
        .filter(Boolean);
    }
    return cleaned;
  });
}

function ingestNotebooks(sourceRoot, lessonSlugMap, slugByFilename) {
  const index = [];
  const rawNotebooks = [];

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!IGNORED_DIRS.has(entry.name)) walk(full);
      } else if (entry.name.toLowerCase().endsWith(".ipynb")) {
        rawNotebooks.push(full);
      }
    }
  }
  walk(sourceRoot);
  rawNotebooks.sort();

  for (const absPath of rawNotebooks) {
    const rel = toPosix(path.relative(sourceRoot, absPath));
    const parts = rel.split("/");
    const sectionId = parts[0] || "general";
    const sectionTitle = SECTION_TITLES[sectionId] || sectionId;
    const isSolution = rel.toLowerCase().includes("/solution/");
    const isAssignment = path.basename(rel).toLowerCase().includes("assignment");
    const isR = rel.toLowerCase().includes("/r/");

    let lessonSlug = null;
    for (const [dirKey, slug] of lessonSlugMap.entries()) {
      if (rel.startsWith(dirKey + "/")) {
        lessonSlug = slug;
        break;
      }
    }

    const idBase = rel
      .replace(/\.ipynb$/i, "")
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .toLowerCase()
      .replace(/^-|-$/g, "");
    const id = `ms-dsfb-${idBase}`;

    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(absPath, "utf-8"));
    } catch {
      continue;
    }

    const cleanedCells = stripLargeOutputs(parsed.cells || []);
    const codeText = cleanedCells
      .filter((c) => c.cell_type === "code")
      .map((c) => c.source.join(""))
      .join("\n");
    const detectedLibraries = isR ? ["R"] : detectLibraries(codeText);
    const datasets = detectDatasets(codeText, slugByFilename);

    const firstHeading = cleanedCells
      .filter((c) => c.cell_type === "markdown")
      .map((c) => c.source.join(""))
      .join("\n")
      .match(/^#{1,3}\s+(.+)$/m);

    const defaultLabel = `${lessonSlug || path.basename(rel, ".ipynb")}${isSolution ? " (Solution)" : isAssignment ? " (Assignment)" : ""}${isR ? " [R]" : ""}`;
    const title = firstHeading
      ? `${firstHeading[1].replace(/[*_`]/g, "").trim()}${isSolution ? " (Solution)" : isR ? " [R]" : ""}`
      : defaultLabel;

    const normalizedNb = {
      nbformat: 4,
      nbformat_minor: 5,
      metadata: {
        title,
        lessonSlug,
        sectionTitle,
        isSolution,
        language: isR ? "r" : "python",
      },
      cells: cleanedCells,
    };

    fs.writeFileSync(path.join(NOTEBOOKS_OUT, `${id}.json`), JSON.stringify(normalizedNb), "utf-8");

    index.push({
      id,
      title,
      repoPath: rel,
      lessonSlug,
      sectionId,
      sectionTitle,
      isSolution,
      isAssignment,
      language: isR ? "r" : "python",
      cellCount: cleanedCells.length,
      codeCellCount: cleanedCells.filter((c) => c.cell_type === "code").length,
      detectedLibraries,
      datasets,
      githubUrl: `${GITHUB_BLOB_BASE}/${encodeURI(rel)}`,
      jsonPath: `content/ms-dsfb/notebooks/${id}.json`,
    });
  }

  return index;
}

function ingestExamples(sourceRoot) {
  const exDir = path.join(sourceRoot, "examples");
  if (!fs.existsSync(exDir)) return [];

  const examples = [];
  const files = fs
    .readdirSync(exDir)
    .filter((f) => f.endsWith(".py"))
    .sort();

  for (const file of files) {
    const code = fs.readFileSync(path.join(exDir, file), "utf-8").replace(/\r\n/g, "\n");
    const docMatch = code.match(/"""([\s\S]*?)"""/);
    const docLines = (docMatch ? docMatch[1] : "").trim().split("\n").map((l) => l.trim()).filter(Boolean);
    const title = docLines[0] || file.replace(/\.py$/, "").replace(/_/g, " ");
    const description = docLines.slice(1).join(" ") || "Skrip contoh pemula Data Science dari Microsoft.";
    const slug = file.replace(/\.py$/, "").replace(/_/g, "-");
    examples.push({
      id: `ms-dsfb-ex-${slug}`,
      filename: file,
      title,
      description,
      code,
      githubUrl: `${GITHUB_BLOB_BASE}/examples/${encodeURI(file)}`,
    });
  }
  return examples;
}

function getDirSizeBytes(dir) {
  if (!fs.existsSync(dir)) return 0;
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) total += getDirSizeBytes(full);
    else total += fs.statSync(full).size;
  }
  return total;
}

function main() {
  if (!fs.existsSync(DEFAULT_SOURCE)) {
    console.error(`ERROR: Folder Data-Science-For-Beginners tidak ditemukan: ${DEFAULT_SOURCE}`);
    process.exit(1);
  }

  cleanDir(LESSONS_OUT);
  cleanDir(NOTEBOOKS_OUT);
  ensureDir(FRONTEND_DATA_OUT);

  const { map: lessonSlugMap, list: lessonDirs } = buildLessonSlugMap(DEFAULT_SOURCE);
  const quizzes = ingestQuizzes(DEFAULT_SOURCE);
  const { registry: datasets, slugByFilename } = ingestDatasets(DEFAULT_SOURCE);
  const notebooksIndex = ingestNotebooks(DEFAULT_SOURCE, lessonSlugMap, slugByFilename);
  const examples = ingestExamples(DEFAULT_SOURCE);

  const manifestLessons = [];

  for (const les of lessonDirs) {
    const readmePath = path.join(les.absDir, "README.md");
    if (!fs.existsSync(readmePath)) continue;

    const rawReadme = fs.readFileSync(readmePath, "utf-8");
    const rewrittenReadme = rewriteDocsifyMarkdown(rawReadme, les.repoRelDir, lessonSlugMap);
    const title = extractTitleFromMarkdown(rawReadme, les.slug);
    const youtubeIds = extractYouTubeIds(rawReadme);

    let assignmentMarkdown = "";
    const assignPath = path.join(les.absDir, "assignment.md");
    if (fs.existsSync(assignPath)) {
      const rawAssign = fs.readFileSync(assignPath, "utf-8");
      assignmentMarkdown = rewriteDocsifyMarkdown(rawAssign, les.repoRelDir, lessonSlugMap);
    }

    const fullMarkdown = assignmentMarkdown
      ? `${rewrittenReadme}\n\n---\n\n## Tugas & Tantangan {#assignment}\n\n${assignmentMarkdown}\n`
      : `${rewrittenReadme}\n`;

    fs.writeFileSync(path.join(LESSONS_OUT, `${les.slug}.md`), fullMarkdown, "utf-8");

    const preQuiz = quizzes.find((q) => q.lessonNumber === les.lessonNumber && q.type === "pre");
    const postQuiz = quizzes.find((q) => q.lessonNumber === les.lessonNumber && q.type === "post");
    const linkedNbs = notebooksIndex.filter((n) => n.lessonSlug === les.slug);
    const linkedDs = Array.from(new Set(linkedNbs.flatMap((n) => n.datasets)));

    manifestLessons.push({
      id: les.slug,
      lessonNumber: les.lessonNumber,
      sectionId: les.sectionId,
      sectionTitle: les.sectionTitle,
      title,
      weekRange: WEEK_RANGES[les.lessonNumber] || "Minggu 1",
      estimatedMinutes: estimateReadingMinutes(fullMarkdown),
      markdownPath: `content/ms-dsfb/lessons/${les.slug}.md`,
      githubUrl: `${GITHUB_BLOB_BASE}/${encodeURI(les.repoRelDir)}/README.md`,
      youtubeIds,
      preQuizId: preQuiz?.quizId,
      postQuizId: postQuiz?.quizId,
      linkedNotebookIds: linkedNbs.map((n) => n.id),
      linkedDatasetSlugs: linkedDs,
      roadmapNodeId: les.slug,
    });
  }

  const manifest = {
    sourceRepo: GITHUB_REPO,
    generatedAt: new Date().toISOString(),
    sections: Object.entries(SECTION_TITLES).map(([id, title]) => ({
      id,
      title,
      lessonIds: manifestLessons.filter((l) => l.sectionId === id).map((l) => l.id),
    })),
    lessons: manifestLessons,
    examplesCount: examples.length,
    quizzesCount: quizzes.length,
    notebooksCount: notebooksIndex.length,
    datasetsCount: datasets.length,
  };

  fs.writeFileSync(path.join(OUT_ROOT, "manifest.json"), JSON.stringify(manifest, null, 2), "utf-8");
  fs.writeFileSync(path.join(OUT_ROOT, "quizzes.json"), JSON.stringify(quizzes, null, 2), "utf-8");
  fs.writeFileSync(path.join(OUT_ROOT, "examples.json"), JSON.stringify(examples, null, 2), "utf-8");
  fs.writeFileSync(path.join(OUT_ROOT, "notebooks-index.json"), JSON.stringify(notebooksIndex, null, 2), "utf-8");

  // Copy compact indexes into frontend/src/data/ms-dsfb/ and dataset registry for Vercel SSG imports
  fs.writeFileSync(path.join(FRONTEND_DATA_OUT, "manifest.json"), JSON.stringify(manifest, null, 2), "utf-8");
  fs.writeFileSync(path.join(FRONTEND_DATA_OUT, "quizzes.json"), JSON.stringify(quizzes, null, 2), "utf-8");
  fs.writeFileSync(path.join(FRONTEND_DATA_OUT, "examples.json"), JSON.stringify(examples, null, 2), "utf-8");
  fs.writeFileSync(path.join(FRONTEND_DATA_OUT, "notebooks-index.json"), JSON.stringify(notebooksIndex, null, 2), "utf-8");
  fs.writeFileSync(DATASET_REGISTRY_PATH, JSON.stringify(datasets, null, 2), "utf-8");

  const lessonsContent = {};
  for (const les of manifestLessons) {
    lessonsContent[les.id] = fs.readFileSync(path.join(LESSONS_OUT, `${les.id}.md`), "utf-8");
  }
  fs.writeFileSync(path.join(FRONTEND_DATA_OUT, "lessons-content.json"), JSON.stringify(lessonsContent), "utf-8");

  const notebooksContent = {};
  for (const nb of notebooksIndex) {
    notebooksContent[nb.id] = JSON.parse(fs.readFileSync(path.join(NOTEBOOKS_OUT, `${nb.id}.json`), "utf-8"));
  }
  fs.writeFileSync(path.join(FRONTEND_DATA_OUT, "notebooks-content.json"), JSON.stringify(notebooksContent), "utf-8");

  const sizeMb = (getDirSizeBytes(OUT_ROOT) / (1024 * 1024)).toFixed(2);
  console.log("=== MS-DSFB Ingestion Summary ===");
  console.log(`Lessons extracted   : ${manifestLessons.length}`);
  console.log(`Examples extracted  : ${examples.length}`);
  console.log(`Quizzes extracted   : ${quizzes.length}`);
  console.log(`Notebooks extracted : ${notebooksIndex.length}`);
  console.log(`Datasets registered : ${datasets.length}`);
  console.log(`content/ms-dsfb size: ${sizeMb} MB`);
}

main();
