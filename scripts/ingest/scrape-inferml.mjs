import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "frontend", "src", "data", "ioai");
const VIDEOS_PATH = path.join(ROOT, "frontend", "src", "data", "ingested", "videos.json");
const CHANNEL_URL = "https://www.youtube.com/@InferML/videos";

fs.mkdirSync(OUT_DIR, { recursive: true });

function mapInfermlTopics(title) {
  const low = title.toLowerCase();
  const chapterMatch = title.match(/\b(\d+)\.(\d+)\b/);
  const secNum = chapterMatch ? Number(chapterMatch[1]) : 0;

  if (secNum === 1 || /sampling|central limit|clt|probability|distribution|estimat/.test(low)) {
    return ["math-prob", "probability-bayes-theorem", "exploratory-statistics"];
  }
  if (secNum === 2 || /dimension|pca|eigen|matrix|vector|curse of/.test(low)) {
    return ["math-linalg", "linear-algebra-matrices", "feature-scaling-pca", "pca"];
  }
  if (secNum === 3 || /tf-idf|tfidf|bm25|bow|bag of words|word2vec|glove|fasttext|doc2vec|bert|text vector|ngram|n-gram|stem|lemma/.test(low)) {
    return ["nlp-vectorization", "nlp-embeddings", "text-tfidf-word-embeddings"];
  }
  if (secNum === 4 || /knn|nearest neighbor|kd-tree|ball tree|lsh|lof|outlier|distance|feature engineer/.test(low)) {
    return ["data-fe", "ml-classical", "pandas-data-cleaning"];
  }
  if (secNum === 5 || /metric|roc|auc|precision|recall|f1|calibrat|cost matri|confusion/.test(low)) {
    return ["ml-evaluation", "classification-metrics-precision", "roc-auc-f1-evaluation"];
  }
  if (secNum === 6 || /naive bayes|bayes|laplace/.test(low)) {
    return ["ml-supervised", "probability-bayes-theorem", "classical-ml-linear-logistic"];
  }
  if (secNum === 7 || /logistic|sigmoid|log-loss|softmax|ovr/.test(low)) {
    return ["ml-supervised", "classical-ml-linear-logistic", "loss-functions-regularization"];
  }
  if (secNum >= 8 || /linear regression|ols|normal equation|gradient descent|regulariz/.test(low)) {
    return ["ml-supervised", "ml-classical", "gradient-descent-optimization"];
  }
  return ["classical-ml-linear-logistic", "ml-classical"];
}

function extractVideoEntries(obj, out = []) {
  if (!obj || typeof obj !== "object") return out;
  if (obj.lockupViewModel?.contentId) {
    const lv = obj.lockupViewModel;
    const title = lv.metadata?.lockupMetadataViewModel?.title?.content || lv.contentId;
    const overlays = lv.contentImage?.thumbnailViewModel?.overlays || [];
    let duration = "";
    for (const ov of overlays) {
      const text = ov.thumbnailBottomOverlayViewModel?.badges?.[0]?.thumbnailBadgeViewModel?.text;
      if (text) {
        duration = text;
        break;
      }
    }
    out.push({ videoId: lv.contentId, title, duration });
    return out;
  }
  if (obj.videoRenderer?.videoId) {
    const vr = obj.videoRenderer;
    const title =
      vr.title?.runs?.map((r) => r.text).join("") || vr.title?.simpleText || vr.videoId;
    const duration = vr.lengthText?.simpleText || "";
    out.push({ videoId: vr.videoId, title, duration });
    return out;
  }
  if (Array.isArray(obj)) {
    for (const item of obj) extractVideoEntries(item, out);
  } else {
    for (const val of Object.values(obj)) extractVideoEntries(val, out);
  }
  return out;
}

function findContinuationToken(obj) {
  if (!obj || typeof obj !== "object") return null;
  if (obj.continuationCommand?.token) return obj.continuationCommand.token;
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const t = findContinuationToken(item);
      if (t) return t;
    }
  } else {
    for (const val of Object.values(obj)) {
      const t = findContinuationToken(val);
      if (t) return t;
    }
  }
  return null;
}

function parseChaptersFromDescription(desc) {
  if (!desc) return [];
  const chapters = [];
  const lines = desc.split("\n");
  for (const raw of lines) {
    const m = raw.trim().match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+[-|:]?\s*(.+)$/);
    if (!m) continue;
    const parts = m[1].split(":").map(Number);
    const seconds =
      parts.length === 3 ? parts[0] * 3600 + parts[1] * 60 + parts[2] : parts[0] * 60 + parts[1];
    chapters.push({ timestamp: m[1], seconds, title: m[2].trim().slice(0, 80) });
  }
  return chapters.slice(0, 20);
}

async function fetchChaptersForVideo(videoId) {
  try {
    const res = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" },
    });
    if (!res.ok) return [];
    const html = await res.text();
    const match = html.match(/"shortDescription":"((?:\\.|[^"\\])*)"/);
    if (!match) return [];
    const desc = JSON.parse(`"${match[1]}"`);
    return parseChaptersFromDescription(desc);
  } catch {
    return [];
  }
}

async function main() {
  console.log("Fetching @InferML videos page...");
  const res = await fetch(CHANNEL_URL, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      "Accept-Language": "en-US,en;q=0.9",
    },
  });
  const html = await res.text();
  const dataMatch = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
  const keyMatch = html.match(/"INNERTUBE_API_KEY":"([^"]+)"/);
  const verMatch = html.match(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/);

  if (!dataMatch) {
    throw new Error("Could not extract ytInitialData from @InferML/videos");
  }

  let data = JSON.parse(dataMatch[1]);
  const apiKey = keyMatch?.[1];
  const clientVersion = verMatch?.[1] || "2.20250101.00.00";

  const seenIds = new Set();
  const collected = [];

  function ingestFromPayload(payload) {
    const entries = extractVideoEntries(payload);
    let added = 0;
    for (const vr of entries) {
      const id = vr.videoId;
      if (!id || seenIds.has(id)) continue;
      seenIds.add(id);
      const title = vr.title || id;
      const duration = vr.duration || "";
      const chapterMatch = title.match(/\b(\d+\.\d+)\b/);
      collected.push({
        youtubeId: id,
        title: title.replace(/\u2014/g, ", ").trim(),
        chapterRef: chapterMatch ? chapterMatch[1] : null,
        duration,
        topicTags: mapInfermlTopics(title),
      });
      added++;
    }
    return added;
  }

  ingestFromPayload(data);
  let continuation = findContinuationToken(data);
  let pages = 1;

  while (continuation && apiKey && pages < 8) {
    const contRes = await fetch(
      `https://www.youtube.com/youtubei/v1/browse?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          context: { client: { clientName: "WEB", clientVersion } },
          continuation,
        }),
      }
    );
    if (!contRes.ok) break;
    const contJson = await contRes.json();
    const added = ingestFromPayload(contJson);
    if (added === 0) break;
    continuation = findContinuationToken(contJson);
    pages++;
  }

  console.log(`Discovered ${collected.length} videos from @InferML across ${pages} page(s).`);

  // Enrich chapters concurrently across all discovered videos.
  let idx = 0;
  async function worker() {
    while (idx < collected.length) {
      const cur = idx++;
      collected[cur].chapters = await fetchChaptersForVideo(collected[cur].youtubeId);
    }
  }
  await Promise.all(Array.from({ length: Math.min(6, collected.length) }, () => worker()));

  const nowIso = new Date().toISOString();
  const formattedInferml = collected.map((v) => ({
    id: `inferml-${v.youtubeId}`,
    youtubeId: v.youtubeId,
    title: v.title,
    channel: "InferML",
    seriesName: "InferML Theory",
    duration: v.duration || undefined,
    chapterRef: v.chapterRef || undefined,
    chapters: v.chapters && v.chapters.length > 0 ? v.chapters : undefined,
    topicTags: v.topicTags,
    embeddable: true,
    verifiedAt: nowIso,
  }));

  fs.writeFileSync(
    path.join(OUT_DIR, "inferml-videos.json"),
    JSON.stringify(formattedInferml, null, 2),
    "utf-8"
  );

  const existing = fs.existsSync(VIDEOS_PATH)
    ? JSON.parse(fs.readFileSync(VIDEOS_PATH, "utf-8"))
    : [];
  const byYtId = new Map(existing.map((v) => [v.youtubeId, v]));
  let inserted = 0;
  for (const v of formattedInferml) {
    if (!byYtId.has(v.youtubeId)) {
      existing.push(v);
      byYtId.set(v.youtubeId, v);
      inserted++;
    } else {
      const prev = byYtId.get(v.youtubeId);
      if (v.chapters && !prev.chapters) prev.chapters = v.chapters;
      if (v.chapterRef && !prev.chapterRef) prev.chapterRef = v.chapterRef;
    }
  }
  fs.writeFileSync(VIDEOS_PATH, JSON.stringify(existing, null, 2), "utf-8");
  console.log(`Saved inferml-videos.json (${formattedInferml.length}) and added ${inserted} to videos.json (total ${existing.length}).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
