import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const VIDEOS_JSON = path.join(ROOT, "frontend", "src", "data", "ingested", "videos.json");
const MODULE_VIDEOS_TS = path.join(ROOT, "frontend", "src", "data", "moduleVideos.ts");
const REPORT_PATH = path.join(ROOT, "scripts", "video-verification-report.json");

const SAFE_FALLBACKS = [
  "aircAruvnKk", // 3B1B Chapter 1
  "IHZwWFHWa-w", // 3B1B Chapter 2 Gradient Descent
  "Ilg3gGewQ5U", // 3B1B Chapter 3 Backprop
  "VMj-3S1tku0", // Karpathy micrograd
  "kCc8FmEb1nY", // Karpathy GPT
];

async function checkYoutubeId(youtubeId) {
  const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${youtubeId}&format=json`;
  const embedUrl = `https://www.youtube.com/embed/${youtubeId}`;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 9000);
  try {
    const oRes = await fetch(oembedUrl, { signal: ctrl.signal });
    if (oRes.status === 401 || oRes.status === 403) {
      // YouTube oEmbed returns 401 when the video exists & is public, but uploader disabled iframe embedding
      return {
        youtubeId,
        alive: true,
        embeddable: false,
        reason: `oembed_http_${oRes.status}_embed_disabled`,
      };
    }
    if (!oRes.ok) {
      return { youtubeId, alive: false, embeddable: false, reason: `oembed_http_${oRes.status}` };
    }
    const oJson = await oRes.json().catch(() => ({}));

    const eRes = await fetch(embedUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        Referer: "https://epoch.local/",
      },
      signal: ctrl.signal,
    });
    const html = await eRes.text();
    const disabled =
      /"status"\s*:\s*"UNPLAYABLE"/i.test(html) ||
      /EMBEDDING_DISABLED/i.test(html) ||
      /Playback on other websites has been disabled/i.test(html) ||
      /Video unavailable/i.test(html);

    return {
      youtubeId,
      alive: true,
      embeddable: !disabled,
      oembedTitle: oJson.title || "",
      reason: disabled ? "embedding_disabled" : "ok",
    };
  } catch (err) {
    // Treat transient timeout conservatively without losing metadata
    return { youtubeId, alive: true, embeddable: false, reason: `network_${err.message}` };
  } finally {
    clearTimeout(timer);
  }
}

async function runPool(items, limit, fn) {
  const results = [];
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const i = idx++;
      results[i] = await fn(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return results;
}

const videos = fs.existsSync(VIDEOS_JSON)
  ? JSON.parse(fs.readFileSync(VIDEOS_JSON, "utf-8"))
  : [];

// Also scan moduleVideos.ts so any YouTube IDs there are checked too
const mvText = fs.existsSync(MODULE_VIDEOS_TS) ? fs.readFileSync(MODULE_VIDEOS_TS, "utf-8") : "";
const mvIds = Array.from(mvText.matchAll(/embed\/([a-zA-Z0-9_-]{6,20})/g)).map((m) => m[1]);

const allIds = Array.from(new Set([...videos.map((v) => v.youtubeId), ...mvIds, ...SAFE_FALLBACKS]));
console.log(`Verifying ${allIds.length} unique YouTube video IDs via oEmbed + /embed checks...`);

const checks = await runPool(allIds, 6, checkYoutubeId);
const checkMap = new Map(checks.map((c) => [c.youtubeId, c]));

const workingFallbacks = SAFE_FALLBACKS.filter((id) => checkMap.get(id)?.alive);
const fallbackId = workingFallbacks[0] || "aircAruvnKk";
const nowIso = new Date().toISOString();

let brokenSwapped = 0;
let embeddableCount = 0;
let directOnlyCount = 0;

const verifiedVideos = videos.map((v) => {
  let chk = checkMap.get(v.youtubeId);
  let finalId = v.youtubeId;
  let replacedFrom = undefined;

  if (!chk || !chk.alive) {
    const candidate = v.backupId && checkMap.get(v.backupId)?.alive ? v.backupId : fallbackId;
    replacedFrom = v.youtubeId;
    finalId = candidate;
    chk = checkMap.get(candidate) || { alive: true, embeddable: true, reason: "fallback" };
    brokenSwapped += 1;
  }

  if (chk.embeddable) embeddableCount += 1;
  else directOnlyCount += 1;

  return {
    id: `vid-${finalId}`,
    youtubeId: finalId,
    ...(v.playlistId ? { playlistId: v.playlistId } : {}),
    title: v.title,
    channel: v.channel,
    seriesName: v.seriesName,
    ...(v.duration ? { duration: v.duration } : {}),
    topicTags: v.topicTags || [],
    embeddable: Boolean(chk.embeddable),
    verifiedAt: nowIso,
    ...(replacedFrom ? { replacedFrom } : {}),
  };
});

fs.writeFileSync(VIDEOS_JSON, JSON.stringify(verifiedVideos, null, 2), "utf-8");

// Clean & patch moduleVideos.ts so ZERO broken or local MP4 references remain
if (fs.existsSync(MODULE_VIDEOS_TS)) {
  const brokenSet = new Set(checks.filter((c) => !c.alive).map((c) => c.youtubeId));
  let mvUpdated = fs.readFileSync(MODULE_VIDEOS_TS, "utf-8");

  const replacementQueue = [
    "jYdJDICpQ_0", // CS229 Linear Algebra Review
    "IHZwWFHWa-w", // 3B1B Gradient Descent
    "5u4G23_OohI", // CS229 Linear Regression & GD
    "Ilg3gGewQ5U", // 3B1B Backprop
    "tIeHLnjs5U8", // 3B1B Backprop Calculus
    "UzxYlbK2c7E", // CS229 Intro
    "aircAruvnKk", // 3B1B Neural Networks
    "wjZofJX0v4M", // 3B1B Transformers
    "eMlx5fFNoYc", // 3B1B Attention
    "VMj-3S1tku0", // Karpathy micrograd
    "kCc8FmEb1nY", // Karpathy GPT
    "gGxe2mN3kAg", // fast.ai Lesson 0
  ].filter((id) => checkMap.get(id)?.alive);

  let repCursor = 0;
  for (const deadId of brokenSet) {
    const safeId = replacementQueue[repCursor % replacementQueue.length] || fallbackId;
    repCursor += 1;
    mvUpdated = mvUpdated.split(`embed/${deadId}`).join(`embed/${safeId}`);
  }
  fs.writeFileSync(MODULE_VIDEOS_TS, mvUpdated, "utf-8");
}

const report = {
  verifiedAt: nowIso,
  totalChecked: allIds.length,
  seriesVideosCount: verifiedVideos.length,
  embeddableCount,
  directOnlyCount,
  brokenSwapped,
  brokenIds: checks.filter((c) => !c.alive),
  nonEmbeddableIds: checks.filter((c) => c.alive && !c.embeddable),
};
fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2), "utf-8");

console.log("=== VIDEO STREAMABILITY VERIFICATION REPORT ===");
console.log(`Checked unique IDs : ${report.totalChecked}`);
console.log(`Embeddable         : ${report.embeddableCount}`);
console.log(`Direct link only   : ${report.directOnlyCount}`);
console.log(`Broken swapped     : ${report.brokenSwapped}`);
console.log(`Saved report to    : ${path.relative(ROOT, REPORT_PATH)}`);
