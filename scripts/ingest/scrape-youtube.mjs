import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "scripts", "ingest", "_cache");
fs.mkdirSync(OUT_DIR, { recursive: true });

const CORE_SERIES = [
  {
    seriesName: "Stanford CS229",
    playlistId: "PLoROMvodv4rMiGQp3WXShtMGgzqpfVfbU",
    channel: "Stanford Online",
    topicTags: ["classical-ml", "supervised-reg", "eval-metrics", "math-linalg"],
    seedVideos: [
      { youtubeId: "jYdJDICpQ_0", title: "TA Lecture 1: Linear Algebra Review" },
      { youtubeId: "UzxYlbK2c7E", title: "Lecture 1: Introduction (Machine Learning)", backupId: "Bl4Feh_Mjvo" },
      { youtubeId: "5u4G23_OohI", title: "Lecture 2: Linear Regression & Gradient Descent" },
    ],
  },
  {
    seriesName: "3Blue1Brown",
    playlistId: "PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi",
    channel: "3Blue1Brown",
    topicTags: ["dl-core", "nlp-transformers", "math-calc", "neural-networks-backprop"],
    seedVideos: [
      { youtubeId: "aircAruvnKk", title: "Chapter 1: But what is a neural network?" },
      { youtubeId: "IHZwWFHWa-w", title: "Chapter 2: Gradient descent, how neural networks learn" },
      { youtubeId: "Ilg3gGewQ5U", title: "Chapter 3: Backpropagation, intuitively" },
      { youtubeId: "tIeHLnjs5U8", title: "Chapter 4: Backpropagation calculus" },
      { youtubeId: "wjZofJX0v4M", title: "Chapter 5: Transformers, the tech behind LLMs" },
      { youtubeId: "eMlx5fFNoYc", title: "Chapter 6: Attention in transformers, visually explained" },
    ],
  },
  {
    seriesName: "fast.ai",
    playlistId: "PLfYUBJiXbdtSvpQjSnJJ_PmDQB_VyT5iU",
    channel: "Jeremy Howard (fast.ai)",
    topicTags: ["dl-core", "cv-resnet", "mlops-deploy", "gbdt-boosting"],
    seedVideos: [
      { youtubeId: "gGxe2mN3kAg", title: "Lesson 0: Practical Deep Learning for Coders" },
      { youtubeId: "8SF_h3xF3cE", title: "Lesson 1: Getting Started & Training Your First Model" },
      { youtubeId: "F4tvM4Vb3A0", title: "Lesson 2: Deployment & Production" },
      { youtubeId: "hBBOjCiFcuo", title: "Lesson 3: Neural Net Foundations" },
      { youtubeId: "_rXzeWq4C6w", title: "Lesson 5: From-Scratch Model & Random Forests" },
    ],
  },
  {
    seriesName: "Zero to Hero",
    playlistId: "PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ",
    channel: "Andrej Karpathy",
    topicTags: ["dl-core", "makemore-mlp", "build-gpt", "nlp-transformers"],
    seedVideos: [
      { youtubeId: "VMj-3S1tku0", title: "The spelled-out intro to neural networks and backpropagation: building micrograd" },
      { youtubeId: "PaCmpygFfXo", title: "The spelled-out intro to language modeling: building makemore" },
      { youtubeId: "TCH_1BHY58I", title: "Building makemore Part 2: MLP" },
      { youtubeId: "P6sfmUTpUmc", title: "Building makemore Part 3: Activations & Gradients, BatchNorm" },
      { youtubeId: "q8SA3rM6ckI", title: "Building makemore Part 4: Becoming a Backprop Ninja" },
      { youtubeId: "t3YJ5hKiMQ0", title: "Building makemore Part 5: Building a WaveNet" },
      { youtubeId: "kCc8FmEb1nY", title: "Let's build GPT: from scratch, in code, spelled out" },
    ],
  },
];

// Existing project YouTube lectures
const EXISTING_PROJECT_VIDEOS = [
  { youtubeId: "rfscVS0vtbw", title: "Python Core & Data Structures (Full Course)", seriesName: "Python Foundations", channel: "freeCodeCamp", topicTags: ["python-memory-vectors", "cs50p-functions-variables", "python-ml"] },
  { youtubeId: "D6xkbGLQesk", title: "Big-O Asymptotic Complexity & Hash Tables", seriesName: "Python Foundations", channel: "CS Dojo", topicTags: ["py-bigo-complexity"] },
  { youtubeId: "JP7ITIXGpHk", title: "CS50P Functions & Pandas DataFrames", seriesName: "CS50P / Python", channel: "Harvard CS50 / Corey Schafer", topicTags: ["cs50p-functions-variables", "pandas-data-cleaning"] },
  { youtubeId: "_b6NgY_pMdw", title: "Conditionals & Exploratory Data Statistics", seriesName: "CS50P / Python", channel: "Python Tutorials", topicTags: ["cs50p-conditionals", "exploratory-statistics"] },
  { youtubeId: "-7xg8pGcP6w", title: "Train-Test Splitting & Preventing Leakage", seriesName: "Data Science", channel: "StatQuest", topicTags: ["data-splitting-leakage"] },
  { youtubeId: "WvhQxXnnpk8", title: "Linear Algebra Matrices & Dot Products", seriesName: "Mathematics for AI", channel: "MIT / 3B1B Review", topicTags: ["linear-algebra-matrices", "math-linalg"] },
  { youtubeId: "fR_P3mngoxg", title: "Multivariate Gradients & Chain Rule", seriesName: "Mathematics for AI", channel: "Calculus Visualized", topicTags: ["multivariate-calculus-gradients", "math-calc"] },
  { youtubeId: "tIrcGEbpt48", title: "Gradient Descent & Learning Rate Stability", seriesName: "Mathematics for AI", channel: "StatQuest", topicTags: ["gradient-descent-optimization"] },
  { youtubeId: "e4Wq_u2U-dY", title: "Loss Functions, Bias-Variance & L1/L2 Regularization", seriesName: "Classical ML", channel: "StatQuest", topicTags: ["loss-functions-regularization"] },
  { youtubeId: "hy3ZdJduqJU", title: "ROC-AUC, F1 Score & Validation Tuning", seriesName: "Classical ML", channel: "StatQuest", topicTags: ["complexity-validation-tuning", "roc-auc-f1-evaluation"] },
];

async function extractPlaylistVideos(playlistId) {
  const xmlUrl = `https://www.youtube.com/feeds/videos.xml?playlist_id=${playlistId}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(xmlUrl, {
      headers: { "User-Agent": "Epoch-Content-Ingestor/2.0" },
      signal: ctrl.signal,
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const extracted = [];
    const entryRx = /<entry>([\s\S]*?)<\/entry>/g;
    let em;
    while ((em = entryRx.exec(xml)) !== null) {
      const chunk = em[1];
      const idM = chunk.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
      const titleM = chunk.match(/<title>([^<]+)<\/title>/);
      if (idM && titleM) {
        const cleanTitle = titleM[1]
          .replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&#39;/g, "'")
          .replace(/&quot;/g, '"')
          .trim();
        extracted.push({ youtubeId: idM[1].trim(), title: cleanTitle, duration: "" });
      }
    }
    return extracted;
  } catch (err) {
    console.warn(`Playlist XML warning for ${playlistId}: ${err.message}`);
    return [];
  } finally {
    clearTimeout(timer);
  }
}

const byYoutubeId = new Map();

// 1. Seed existing project videos
for (const v of EXISTING_PROJECT_VIDEOS) {
  byYoutubeId.set(v.youtubeId, {
    id: `vid-${v.youtubeId}`,
    youtubeId: v.youtubeId,
    title: v.title,
    channel: v.channel,
    seriesName: v.seriesName,
    topicTags: v.topicTags,
    embeddable: true,
    verifiedAt: "",
  });
}

// 2. Fetch full playlists for all 4 Core Series + merge curated seeds cleanly
for (const series of CORE_SERIES) {
  console.log(`Extracting playlist ${series.seriesName} (${series.playlistId})...`);
  const fetched = await extractPlaylistVideos(series.playlistId);
  console.log(`  Found ${fetched.length} playlist items from YouTube HTML`);

  // Put curated core seed items first so ordering matches curriculum lectures
  for (const s of series.seedVideos) {
    byYoutubeId.set(s.youtubeId, {
      id: `vid-${s.youtubeId}`,
      youtubeId: s.youtubeId,
      playlistId: series.playlistId,
      title: s.title,
      channel: series.channel,
      seriesName: series.seriesName,
      topicTags: series.topicTags,
      backupId: s.backupId,
      embeddable: true,
      verifiedAt: "",
    });
  }

  // Add remaining items from playlist (cap at 24 per series so CS229 Lectures 3-20 & fast.ai 4,6,7,8 all enter cleanly)
  for (const item of fetched.slice(0, 24)) {
    const existing = byYoutubeId.get(item.youtubeId);
    if (existing) {
      if (item.duration && !existing.duration) existing.duration = item.duration;
      continue;
    }
    byYoutubeId.set(item.youtubeId, {
      id: `vid-${item.youtubeId}`,
      youtubeId: item.youtubeId,
      playlistId: series.playlistId,
      title: item.title,
      channel: series.channel,
      seriesName: series.seriesName,
      duration: item.duration || undefined,
      topicTags: series.topicTags,
      embeddable: true,
      verifiedAt: "",
    });
  }
}

const videos = Array.from(byYoutubeId.values());
fs.writeFileSync(path.join(OUT_DIR, "raw-videos.json"), JSON.stringify(videos, null, 2));
console.log(`=== YOUTUBE INGEST SUMMARY: ${videos.length} unique videos collected ===`);
