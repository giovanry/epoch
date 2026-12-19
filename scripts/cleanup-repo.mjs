import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const FRONTEND_SRC = path.join(ROOT, "frontend", "src");

const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  ".next",
  ".pytest_cache",
  "__pycache__",
  ".venv",
  "venv",
]);

const MEDIA_EXTS = new Set([
  ".mp4",
  ".mkv",
  ".mov",
  ".avi",
  ".webm",
  ".m4v",
  ".flv",
  ".m4a",
]);

const ZOOM_EXACT_OR_PREFIX = [
  /^GMT202/i,
  /^zoom_/i,
  /^video[0-9]+/i,
  /^audio_only/i,
  /^audio[0-9]+/i,
  /^chat\.txt$/i,
  /^recording\.conf$/i,
];

const TEMP_PATTERNS = [
  /copy\./i,
  / - copy/i,
  /\.bak$/i,
  /\.old$/i,
  /\.tmp$/i,
];

const deletedFiles = [];
const removedDirs = [];
let freedBytes = 0;

function walk(dir, callback) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, callback);
    } else if (entry.isFile()) {
      callback(full, entry.name);
    }
  }
}

function deleteFile(fullPath, category) {
  try {
    const stat = fs.statSync(fullPath);
    fs.unlinkSync(fullPath);
    freedBytes += stat.size;
    deletedFiles.push({
      path: path.relative(ROOT, fullPath).replace(/\\/g, "/"),
      category,
      bytes: stat.size,
    });
  } catch (err) {
    console.warn(`Failed to delete ${fullPath}: ${err.message}`);
  }
}

// 1. Delete local video/Zoom/temp recordings
walk(ROOT, (full, name) => {
  const rel = path.relative(ROOT, full).replace(/\\/g, "/");
  const ext = path.extname(name).toLowerCase();

  const isMediaExt = MEDIA_EXTS.has(ext);
  const isZoomFile = ZOOM_EXACT_OR_PREFIX.some((rx) => rx.test(name));
  const isZoomScreenshot =
    rel.startsWith("materials/ai/Beginner_AI/") && /^Screenshot\[.+\]\.png$/i.test(name);
  const isTemp = TEMP_PATTERNS.some((rx) => rx.test(name));

  if (isMediaExt || isZoomFile || isZoomScreenshot) {
    deleteFile(full, "local-video-or-zoom");
  } else if (isTemp && !rel.startsWith("curriculum/")) {
    deleteFile(full, "temp-or-backup");
  }
});

// Prune empty media/recording directories
function pruneEmptyDirs(dir) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      pruneEmptyDirs(full);
    }
  }
  try {
    const remaining = fs.readdirSync(dir).filter((f) => f !== ".DS_Store");
    const rel = path.relative(ROOT, dir).replace(/\\/g, "/");
    if (
      remaining.length === 0 &&
      (rel.startsWith("materials/") ||
        rel.startsWith("videos") ||
        rel.startsWith("recordings") ||
        rel.startsWith("frontend/public/videos") ||
        rel.startsWith("frontend/public/recordings"))
    ) {
      // Remove .DS_Store inside empty media dir if present
      for (const f of fs.readdirSync(dir)) {
        fs.unlinkSync(path.join(dir, f));
      }
      fs.rmdirSync(dir);
      removedDirs.push(rel);
    }
  } catch {
    // ignore
  }
}

pruneEmptyDirs(ROOT);

// 2. Remove legacy /local-video API route since all video playback is streaming-only
const localVideoRoute = path.join(FRONTEND_SRC, "app", "local-video", "route.ts");
if (fs.existsSync(localVideoRoute)) {
  deleteFile(localVideoRoute, "obsolete-local-video-route");
  const routeDir = path.dirname(localVideoRoute);
  try {
    if (fs.readdirSync(routeDir).length === 0) {
      fs.rmdirSync(routeDir);
      removedDirs.push(path.relative(ROOT, routeDir).replace(/\\/g, "/"));
    }
  } catch {
    // ignore
  }
}

// 3. Dead-code audit across frontend/src/components and frontend/src/lib
const allSourceFiles = [];
walk(FRONTEND_SRC, (full, name) => {
  if (/\.(ts|tsx|js|jsx|mjs)$/.test(name)) {
    allSourceFiles.push(full);
  }
});

const allContents = new Map();
for (const f of allSourceFiles) {
  allContents.set(f, fs.readFileSync(f, "utf-8"));
}

const deadCodeRemoved = [];
const targetsToAudit = allSourceFiles.filter((f) => {
  const rel = path.relative(FRONTEND_SRC, f).replace(/\\/g, "/");
  return rel.startsWith("components/") || rel.startsWith("lib/");
});

for (const candidate of targetsToAudit) {
  const relFromSrc = path.relative(FRONTEND_SRC, candidate).replace(/\\/g, "/");
  const importToken = "@/" + relFromSrc.replace(/\.(tsx?|jsx?|mjs)$/, "");
  const baseName = path.basename(candidate).replace(/\.(tsx?|jsx?|mjs)$/, "");
  // Keep UI index/core helpers or files referenced dynamically/via relative path
  let isReferenced = false;
  for (const [otherFile, content] of allContents.entries()) {
    if (otherFile === candidate) continue;
    if (content.includes(importToken) || content.includes(`/${baseName}"`) || content.includes(`/${baseName}'`)) {
      isReferenced = true;
      break;
    }
  }
  // Keep VideoTheatre until replaced cleanly or explicitly migrated
  if (!isReferenced && baseName !== "VideoTheatre") {
    deadCodeRemoved.push(relFromSrc);
    deleteFile(candidate, "unused-dead-code");
  }
}

// Clean obsolete backup file curriculum.json.bak if any outside curriculum
const report = {
  executedAt: new Date().toISOString(),
  deletedCount: deletedFiles.length,
  freedBytes,
  freedMB: Number((freedBytes / (1024 * 1024)).toFixed(2)),
  freedGB: Number((freedBytes / (1024 * 1024 * 1024)).toFixed(3)),
  removedDirectories: removedDirs,
  deadCodeRemoved,
  deletedFiles,
};

const reportPath = path.join(ROOT, "scripts", "cleanup-report.json");
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), "utf-8");

console.log("=== EPOCH CLEANUP REPORT ===");
console.log(`Files removed : ${report.deletedCount}`);
console.log(`Space freed   : ${report.freedMB} MB (${report.freedGB} GB)`);
console.log(`Empty dirs    : ${removedDirs.length}`);
console.log(`Dead code     : ${deadCodeRemoved.length}`);
console.log(`Report saved  : ${path.relative(ROOT, reportPath)}`);
