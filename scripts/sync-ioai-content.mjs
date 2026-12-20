import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, "content", "ioai");
const DATA_OUT_DIR = path.join(ROOT, "frontend", "src", "data", "ioai");

function slugify(text) {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 52) || "bab"
  );
}

function stripFrontmatter(raw) {
  return raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n*/, "").trim() + "\n";
}

function extractHeadings(md) {
  const headings = [];
  const noCode = md.replace(/```[\s\S]*?```/g, "");
  for (const ln of noCode.split(/\r?\n/)) {
    const m = ln.match(/^(#{2,3})\s+(.+)$/);
    if (!m) continue;
    headings.push({
      level: m[1].length,
      slug: slugify(m[2]),
      title: m[2].trim(),
    });
  }
  return headings;
}

const modules = [];
const chunks = [];
const existingChunksPath = path.join(DATA_OUT_DIR, "module-chunks.json");
const existingTargetByKey = new Map();
if (fs.existsSync(existingChunksPath)) {
  for (const c of JSON.parse(fs.readFileSync(existingChunksPath, "utf-8"))) {
    existingTargetByKey.set(`${c.moduleId}/${c.chapterSlug}`, {
      targetCurriculumModuleId: c.targetCurriculumModuleId,
      targetRoadmapNodeId: c.targetRoadmapNodeId,
    });
  }
}

for (let modNum = 1; modNum <= 5; modNum++) {
  const modDir = path.join(CONTENT_DIR, `modul-${modNum}`);
  const metaPath = path.join(modDir, "meta.json");
  if (!fs.existsSync(metaPath)) continue;

  const meta = JSON.parse(fs.readFileSync(metaPath, "utf-8"));
  const updatedChapters = [];
  const metaChapters = [];

  for (const ch of meta.chapters) {
    const mdPath = path.join(modDir, ch.file);
    if (!fs.existsSync(mdPath)) continue;
    const raw = fs.readFileSync(mdPath, "utf-8");
    const contentMarkdown = stripFrontmatter(raw);
    const headings = extractHeadings(contentMarkdown);
    const estimatedMinutes = Math.max(4, Math.round(contentMarkdown.split(/\s+/).length / 190));

    const entryMeta = {
      slug: ch.slug,
      chapterNumber: ch.chapterNumber,
      title: ch.title,
      estimatedMinutes,
      headings,
      file: ch.file,
    };
    metaChapters.push(entryMeta);
    updatedChapters.push({ ...entryMeta, contentMarkdown });

    if (ch.chapterNumber > 0) {
      const mapping = existingTargetByKey.get(`${meta.moduleId}/${ch.slug}`) || {
        targetCurriculumModuleId: "python-memory-vectors",
        targetRoadmapNodeId: "python-core",
      };
      const excerpt = contentMarkdown
        .replace(/^#\s+.+\r?\n+/, "")
        .slice(0, 1600)
        .trim();
      chunks.push({
        id: `ioai-m${modNum}-${ch.slug}`,
        moduleId: meta.moduleId,
        chapterSlug: ch.slug,
        moduleTitle: meta.title,
        sectionSlug: ch.slug,
        heading: ch.title,
        excerptMarkdown: excerpt,
        targetCurriculumModuleId: mapping.targetCurriculumModuleId,
        targetRoadmapNodeId: mapping.targetRoadmapNodeId,
        sourcePdfUrl: meta.sourcePdfUrl,
      });
    }
  }

  const nextMeta = { ...meta, chapters: metaChapters };
  fs.writeFileSync(metaPath, JSON.stringify(nextMeta, null, 2), "utf-8");
  modules.push({ ...nextMeta, chapters: updatedChapters });
}

fs.writeFileSync(path.join(DATA_OUT_DIR, "chapters-data.json"), JSON.stringify(modules, null, 2), "utf-8");
fs.writeFileSync(path.join(DATA_OUT_DIR, "module-chunks.json"), JSON.stringify(chunks, null, 2), "utf-8");
console.log(`Synced ${modules.length} module(s) and ${chunks.length} chunk(s) from content/ioai/ into frontend/src/data/ioai/.`);
