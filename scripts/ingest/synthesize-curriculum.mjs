import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CACHE = path.join(ROOT, "scripts", "ingest", "_cache");
const INGESTED_DIR = path.join(ROOT, "frontend", "src", "data", "ingested");
fs.mkdirSync(INGESTED_DIR, { recursive: true });

function readJson(p, fallback = []) {
  try {
    return JSON.parse(fs.readFileSync(p, "utf-8"));
  } catch {
    return fallback;
  }
}

function cleanText(s) {
  return String(s || "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, "")
    .replace(/\u2014/g, " - ")
    .replace(/\bAxiom\b/g, "Epoch")
    .replace(/\bAxion\b/g, "Epoch")
    .trim();
}

const rawNotebooks = readJson(path.join(CACHE, "github-notebooks.json"), []);
const rawLessons = readJson(path.join(CACHE, "github-lessons.json"), []);
const rawGhLinks = readJson(path.join(CACHE, "github-links.json"), []);
const rawWebPages = readJson(path.join(CACHE, "web-pages.json"), []);
const rawWebLinks = readJson(path.join(CACHE, "web-links.json"), []);
const rawVideos = readJson(path.join(CACHE, "raw-videos.json"), []);

// 1. Deduplicate notebooks cleanly
const seenNb = new Set();
const notebooks = [];
for (const nb of rawNotebooks) {
  const key = `${nb.repoName}:${nb.filePath}`;
  if (seenNb.has(key)) continue;
  seenNb.add(key);
  notebooks.push({
    ...nb,
    title: cleanText(nb.title),
    summary: cleanText(nb.summary),
    cells: (nb.cells || []).map((c) => ({
      cellType: c.cellType,
      source: cleanText(c.source),
      ...(c.outputPreview ? { outputPreview: cleanText(c.outputPreview) } : {}),
    })),
  });
}

// 2. Build Useful Links (Mandated core sources + Notion + Pirknn + Kader XAI + scraped markdown links)
function normalizeUrl(url) {
  let u = String(url || "").trim();
  if (u.includes("?mcp_token=")) u = u.split("?")[0];
  u = u.replace(/\/+$/, "");
  return u;
}

function inferCategory(title, heading, url) {
  const txt = `${title} ${heading} ${url}`.toLowerCase();
  if (/algebra|calc|math|probab|stat|linalg|3blue1brown/.test(txt)) return "Matematika AI";
  if (/python|pandas|numpy|eda|pirknn|scipy|seaborn/.test(txt)) return "Python & Data Science";
  if (/neural|deep|pytorch|fast\.ai|fastai|transformer|llm|gpt|karpathy|vision|nlp/.test(txt)) {
    return "Deep Learning & LLM";
  }
  if (/scikit|sklearn|regression|xgboost|ml|machine learning|cs229|kaggle/.test(txt)) {
    return "Machine Learning";
  }
  if (/notebook|github\.com\/.*\/(datascience|ml-course|9-algorithms|scikit-learn|nn-zero|fastbook)/.test(txt)) {
    return "Repositori & Notebook";
  }
  return "Peta Belajar & Referensi";
}

function inferType(url, fallbackType = "Artikel") {
  const u = url.toLowerCase();
  if (u.includes("notion.com") || u.includes("notion.so")) return "Notion";
  if (u.includes("youtube.com/playlist")) return "Playlist";
  if (u.includes("github.com") && !u.includes(".github.io")) return "Repositori";
  if (u.includes("github.io") || u.includes("pirknn.com") || u.includes("fast.ai")) return "Portal";
  return fallbackType;
}

function inferNodesForLink(cat, title) {
  const t = title.toLowerCase();
  if (cat === "Matematika AI") return ["math-linalg", "math-calc", "math-prob"];
  if (cat === "Python & Data Science") return ["python-ml", "data-pandas", "data-fe"];
  if (t.includes("house") || t.includes("9-algorithm")) return ["house-prices-case", "supervised-reg", "gbdt-boosting"];
  if (cat === "Deep Learning & LLM") return ["dl-core", "makemore-mlp", "build-gpt"];
  if (cat === "Machine Learning") return ["classical-ml", "supervised-reg", "eval-metrics"];
  return ["classical-ml", "dl-core"];
}

const MANDATORY_LINKS = [
  {
    id: "link-ms-ds-beginners",
    title: "Microsoft Data Science For Beginners (20 Lessons)",
    url: "https://github.com/microsoft/Data-Science-For-Beginners",
    category: "Python & Data Science",
    type: "Repositori",
    difficulty: "Pemula",
    description: "Kurikulum 20 pelajaran resmi dari Microsoft Cloud Advocates: statistika, manipulasi data, visualisasi, dan DS terapan.",
    tags: ["microsoft", "eda", "pandas", "notebooks"],
    linkedRoadmapNodeIds: ["data-pandas", "eda-stats", "classical-ml"],
  },
  {
    id: "link-kader-xai-portal",
    title: "Kader XAI Learning Portal",
    url: "https://kader-xai.github.io/",
    category: "Peta Belajar & Referensi",
    type: "Portal",
    difficulty: "Semua Tingkat",
    description: "Portal belajar Data Science & Machine Learning dengan panduan jalur riset, notebook praktik, dan studi kasus.",
    tags: ["kader-xai", "portal", "roadmap"],
    linkedRoadmapNodeIds: ["python-ml", "classical-ml", "house-prices-case"],
  },
  {
    id: "link-kader-xai-gh",
    title: "Kader XAI GitHub Organization",
    url: "https://github.com/kader-xai",
    category: "Repositori & Notebook",
    type: "Repositori",
    difficulty: "Semua Tingkat",
    description: "Indeks repositori terbuka Kader XAI berisi koleksi notebook EDA, ML, kurasi link, dan peta belajar AI.",
    tags: ["kader-xai", "github"],
    linkedRoadmapNodeIds: ["data-pandas", "classical-ml"],
  },
  {
    id: "link-kader-ds-roadmap",
    title: "Kader XAI - Data Science Roadmap",
    url: "https://github.com/kader-xai/data-science-roadmap",
    category: "Peta Belajar & Referensi",
    type: "Repositori",
    difficulty: "Semua Tingkat",
    description: "Peta jalan bertahap dari fondasi matematika & Python hingga penerapan Machine Learning produksi.",
    tags: ["roadmap", "data-science", "curriculum"],
    linkedRoadmapNodeIds: ["math-linalg", "python-ml", "classical-ml"],
  },
  {
    id: "link-kader-house-prices",
    title: "9 Algorithms for House Prices Prediction (Case Study)",
    url: "https://github.com/kader-xai/9-algorithms-house-prices",
    category: "Repositori & Notebook",
    type: "Repositori",
    difficulty: "Menengah",
    description: "Studi kasus komparasi 9 algoritma regresi ML untuk prediksi harga rumah lengkap dengan preprocessing & metrik.",
    tags: ["regression", "benchmark", "house-prices"],
    linkedRoadmapNodeIds: ["house-prices-case", "supervised-reg", "gbdt-boosting"],
  },
  {
    id: "link-kader-ai-resources",
    title: "Kader XAI - AI Full Resources Directory",
    url: "https://github.com/kader-xai/AI-Full-Resources",
    category: "Peta Belajar & Referensi",
    type: "Repositori",
    difficulty: "Semua Tingkat",
    description: "Direktori referensi buku, paper, kursus, dan repositori praktik kecerdasan buatan yang terkurasi.",
    tags: ["curated", "books", "courses", "ai"],
    linkedRoadmapNodeIds: ["classical-ml", "dl-core", "nlp-transformers"],
  },
  {
    id: "link-kader-ds-practice",
    title: "Kader XAI - Datascience Practice Notebooks",
    url: "https://github.com/kader-xai/Datascience-Practice-Notebooks",
    category: "Python & Data Science",
    type: "Repositori",
    difficulty: "Pemula",
    description: "Kumpulan notebook latihan NumPy, Pandas, pembersihan data, dan Exploratory Data Analysis.",
    tags: ["pandas", "numpy", "eda", "practice"],
    linkedRoadmapNodeIds: ["data-pandas", "data-fe", "eda-stats"],
  },
  {
    id: "link-kader-ml-course",
    title: "Kader XAI - ML Course Notebooks",
    url: "https://github.com/kader-xai/ml-course-notebooks",
    category: "Machine Learning",
    type: "Repositori",
    difficulty: "Menengah",
    description: "Seri notebook kursus Machine Learning mencakup regresi, klasifikasi, clustering, dan evaluasi.",
    tags: ["ml", "notebooks", "scikit-learn"],
    linkedRoadmapNodeIds: ["classical-ml", "supervised-reg", "eval-metrics"],
  },
  {
    id: "link-gmonce-sklearn",
    title: "Learning scikit-learn Book Notebooks (gmonce)",
    url: "https://github.com/gmonce/scikit-learn-book",
    category: "Machine Learning",
    type: "Repositori",
    difficulty: "Menengah",
    description: "Implementasi notebook Bab 1-4 buku Learning scikit-learn: klasifikasi, regresi, feature extraction, dan model selection.",
    tags: ["scikit-learn", "classification", "book"],
    linkedRoadmapNodeIds: ["classical-ml", "supervised-reg", "eval-metrics"],
  },
  {
    id: "link-pirknn-python-ml",
    title: "Pirknn - Python for ML Resources",
    url: "https://pirknn.com/p/Python-for-ML-Resources-c674f70da98746e89940a6dcfae04fe5",
    category: "Python & Data Science",
    type: "Portal",
    difficulty: "Pemula",
    description: "Sumber referensi terpadu ekosistem Python untuk ML: NumPy, Pandas, visualisasi, dan pipeline awal.",
    tags: ["python", "pirknn", "numpy", "pandas"],
    linkedRoadmapNodeIds: ["python-ml", "data-pandas"],
  },
  {
    id: "link-notion-ml-free",
    title: "Notion - Resources That Teach You Machine Learning for Free",
    url: "https://app.notion.com/p/Resources-That-Teach-You-Machine-Learning-for-Free-3c2fc6987d028033a98acd82202b61b2",
    category: "Machine Learning",
    type: "Notion",
    difficulty: "Semua Tingkat",
    description: "Peta kurasi sumber belajar Machine Learning gratis terbaik: kuliah universitas, buku teks, dan jalur praktik.",
    tags: ["notion", "free-courses", "ml"],
    linkedRoadmapNodeIds: ["classical-ml", "supervised-reg"],
  },
  {
    id: "link-notion-math-ml",
    title: "Notion - Mathematics for ML Roadmap",
    url: "https://app.notion.com/p/Mathematics-for-ML-Roadmap-3b1fc6987d0280a39f62c0e82c26fd4f",
    category: "Matematika AI",
    type: "Notion",
    difficulty: "Semua Tingkat",
    description: "Rute terstruktur Matematika untuk ML: Aljabar Linear, Kalkulus Multivariabel, Probabilitas, dan Optimasi.",
    tags: ["notion", "math", "linear-algebra", "calculus"],
    linkedRoadmapNodeIds: ["math-linalg", "math-calc", "math-prob"],
  },
  {
    id: "link-pl-cs229",
    title: "Playlist: Stanford CS229 Machine Learning (Andrew Ng)",
    url: "https://www.youtube.com/playlist?list=PLoROMvodv4rMiGQp3WXShtMGgzqpfVfbU",
    category: "Machine Learning",
    type: "Playlist",
    difficulty: "Menengah",
    description: "Kuliah resmi Stanford CS229 membahas regresi, regularisasi, kernel SVM, generative learning, dan teori learning.",
    tags: ["stanford", "cs229", "andrew-ng", "video"],
    linkedRoadmapNodeIds: ["math-linalg", "classical-ml", "supervised-reg"],
  },
  {
    id: "link-pl-3b1b",
    title: "Playlist: 3Blue1Brown Neural Networks & Transformers",
    url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi",
    category: "Matematika AI",
    type: "Playlist",
    difficulty: "Pemula",
    description: "Visualisasi geometris intuitif cara kerja neural network, gradient descent, backpropagation, dan Transformer.",
    tags: ["3blue1brown", "intuition", "attention", "backprop"],
    linkedRoadmapNodeIds: ["math-calc", "dl-core", "nlp-transformers"],
  },
  {
    id: "link-pl-fastai",
    title: "Playlist: fast.ai Practical Deep Learning for Coders",
    url: "https://www.youtube.com/playlist?list=PLfYUBJiXbdtSvpQjSnJJ_PmDQB_VyT5iU",
    category: "Deep Learning & LLM",
    type: "Playlist",
    difficulty: "Menengah",
    description: "Kursus top-down Jeremy Howard dari pelatihan model vision/tabular pertama hingga deployment produksi.",
    tags: ["fastai", "pytorch", "deployment", "vision"],
    linkedRoadmapNodeIds: ["dl-core", "cv-resnet", "mlops-deploy"],
  },
  {
    id: "link-pl-karpathy",
    title: "Playlist: Andrej Karpathy - Neural Networks: Zero to Hero",
    url: "https://www.youtube.com/playlist?list=PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ",
    category: "Deep Learning & LLM",
    type: "Playlist",
    difficulty: "Lanjutan",
    description: "Membangun micrograd autograd engine, MLP makemore, BatchNorm, WaveNet, hingga GPT dari nol dalam Python.",
    tags: ["karpathy", "micrograd", "makemore", "gpt"],
    linkedRoadmapNodeIds: ["dl-core", "makemore-mlp", "build-gpt"],
  },
  {
    id: "link-karpathy-repo",
    title: "Andrej Karpathy - nn-zero-to-hero Notebooks",
    url: "https://github.com/karpathy/nn-zero-to-hero",
    category: "Repositori & Notebook",
    type: "Repositori",
    difficulty: "Lanjutan",
    description: "Repositori notebook resmi pendamping seri Neural Networks: Zero to Hero.",
    tags: ["karpathy", "notebooks", "from-scratch"],
    linkedRoadmapNodeIds: ["dl-core", "makemore-mlp", "build-gpt"],
  },
  {
    id: "link-fastai-book",
    title: "fastai/fastbook - Practical Deep Learning Notebooks",
    url: "https://github.com/fastai/fastbook",
    category: "Repositori & Notebook",
    type: "Repositori",
    difficulty: "Menengah",
    description: "Versi notebook bersih buku Deep Learning for Coders dengan PyTorch dan fastai.",
    tags: ["fastai", "fastbook", "notebooks"],
    linkedRoadmapNodeIds: ["dl-core", "cv-resnet", "mlops-deploy"],
  },
];

const linksByUrl = new Map();
for (const ml of MANDATORY_LINKS) {
  const norm = normalizeUrl(ml.url);
  let domain = "web";
  try {
    domain = new URL(norm).hostname.replace(/^www\./, "");
  } catch {
    // ignore
  }
  linksByUrl.set(norm, {
    ...ml,
    url: norm,
    sourceDomain: domain,
  });
}

function appendDiscoveredLink(item, defaultDesc = "") {
  const norm = normalizeUrl(item.url);
  if (!norm || linksByUrl.has(norm)) return;
  let domain = item.sourceDomain || "web";
  try {
    domain = new URL(norm).hostname.replace(/^www\./, "");
  } catch {
    return;
  }
  const title = cleanText(item.title).slice(0, 100);
  if (!title || title.length < 3) return;
  const category = item.category || inferCategory(title, item.heading || "", norm);
  const type = inferType(norm, "Artikel");
  linksByUrl.set(norm, {
    id: `link-${linksByUrl.size + 1}`,
    title,
    url: norm,
    sourceDomain: domain,
    category,
    type,
    difficulty: "Semua Tingkat",
    description: cleanText(
      item.description ||
        defaultDesc ||
        `Referensi ${item.heading || category} dari ${item.repoName || domain}.`
    ).slice(0, 240),
    tags: [
      category.split(" ")[0].toLowerCase(),
      domain.split(".")[0],
    ],
    linkedRoadmapNodeIds: item.linkedRoadmapNodeIds || inferNodesForLink(category, title),
  });
}

for (const gl of rawGhLinks.slice(0, 80)) {
  appendDiscoveredLink(gl);
}
for (const wl of rawWebLinks.slice(0, 40)) {
  appendDiscoveredLink(wl);
}

const usefulLinks = Array.from(linksByUrl.values());

// 3. Build Synthesized Ingestion Lessons (MS Data Science + Math + Pirknn + Video Lectures)
const mathPage = rawWebPages.find((p) => p.id === "notion-math-ml-roadmap");
const mlFreePage = rawWebPages.find((p) => p.id === "notion-ml-free");
const pirknnPage = rawWebPages.find((p) => p.id === "pirknn-python-ml");

const lessons = [];

// Add Microsoft DS lessons from extracted READMEs
for (let idx = 0; idx < rawLessons.length; idx++) {
  const doc = rawLessons[idx];
  const rel = doc.relPath || `doc-${idx}`;
  const isMs = /^[1-6]-/.test(rel);
  const matchedNbs = notebooks
    .filter((nb) => nb.repoName === "microsoft/Data-Science-For-Beginners" && rel.startsWith(nb.filePath.split("/").slice(0, 2).join("/")))
    .map((nb) => nb.id);

  lessons.push({
    id: `ing-lesson-${idx + 1}`,
    moduleId: isMs ? "data-science-ms" : "curated-github-docs",
    title: cleanText(doc.title),
    difficulty: isMs ? "Pemula" : "Menengah",
    summary: cleanText(
      doc.markdown
        .replace(/^#+\s+.*$/gm, "")
        .replace(/[!`*_>\[\]()]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 200)
    ),
    whyItMatters: {
      problem: "Materi teori sering terpisah dari kode eksplorasi data riil.",
      realWorldUse: "Menghubungkan konsep pembersihan & analisis data langsung ke notebook Python standar industri.",
      outcome: "Memahami alur kerja Data Science ujung-ke-ujung siap untuk Kaggle dan kompetisi sains data.",
    },
    contentMarkdown: cleanText(doc.markdown),
    videos: [],
    linkedNotebookIds: matchedNbs.slice(0, 3),
    linkedRoadmapNodeId: rel.includes("Visual") ? "eda-stats" : "data-pandas",
    sourceAttributions: [{ label: "GitHub Source", url: doc.githubUrl }],
  });
}

// Inject structured synthesis lessons for Notion Math, Notion ML Free, and Pirknn Python
const webSyntheses = [
  {
    id: "ing-notion-math-ml",
    moduleId: "math-for-ai",
    title: "Matematika untuk Machine Learning (Aljabar Linear, Kalkulus & Probabilitas)",
    difficulty: "Menengah",
    summary: mathPage?.extractedDesc || "Peta konsep wajib matematika dibalik model neural network dan optimasi.",
    whyItMatters: {
      problem: "Banyak pembelajar menggunakan library AI sebagai black-box tanpa memahami alasan konvergensi model.",
      realWorldUse: "Mendiagnosis vanishing gradient, mengoptimasi arsitektur attention, dan menurunkan fungsi loss custom.",
      outcome: "Mampu menurunkan gradien matriks serta membaca paper riset AI dengan percaya diri.",
    },
    contentMarkdown: cleanText([
      "# Matematika Inti untuk Kecerdasan Artifisial",
      "",
      "Ringkasan terstruktur dari **Mathematics for ML Roadmap**:",
      ...(mathPage?.fallbackTopics || []).map((t) => `- **${t}**`),
      "",
      "## Mengapa Vektor & Kalkulus Matrix Wajib Dikuasai?",
      "Seluruh lapisan jaringan saraf melakukan transformasi linear $y = W x + b$ yang diikuti fungsi non-linear dan optimasi berbasis gradien $\\nabla_W \\mathcal{L}$.",
    ].join("\n")),
    videos: rawVideos.filter((v) => ["WvhQxXnnpk8", "fR_P3mngoxg", "IHZwWFHWa-w"].includes(v.youtubeId)),
    linkedNotebookIds: notebooks.filter((n) => n.category === "Deep Learning From Scratch").slice(0, 2).map((n) => n.id),
    linkedRoadmapNodeId: "math-linalg",
    sourceAttributions: [{ label: "Mathematics for ML Roadmap (Notion)", url: mathPage?.url || "https://app.notion.com" }],
  },
  {
    id: "ing-pirknn-python-ml",
    moduleId: "python-data-science",
    title: "Python & Ekosistem Data untuk Machine Learning (Pirknn Synthesis)",
    difficulty: "Pemula",
    summary: pirknnPage?.extractedDesc || "Ringkasan alat bantu inti Python, NumPy, dan Pandas untuk rekayasa fitur.",
    whyItMatters: {
      problem: "Loop Python standar lambat ketika mengolah ratusan ribu baris tabel fitur.",
      realWorldUse: "Vektorisasi array NumPy dan agregasi Pandas memangkas waktu prapemrosesan secara drastis.",
      outcome: "Menguasai transformasi DataFrame dan pipeline fitur siap latih Scikit-Learn.",
    },
    contentMarkdown: cleanText([
      "# Python untuk Machine Learning",
      "",
      "Sumber tersintesis dari **Pirknn Python for ML Resources**:",
      ...(pirknnPage?.fallbackTopics || []).map((t) => `- ${t}`),
    ].join("\n")),
    videos: rawVideos.filter((v) => ["rfscVS0vtbw", "JP7ITIXGpHk"].includes(v.youtubeId)),
    linkedNotebookIds: notebooks.filter((n) => n.category === "Latihan EDA & Data").slice(0, 3).map((n) => n.id),
    linkedRoadmapNodeId: "python-ml",
    sourceAttributions: [{ label: "Pirknn Python for ML Resources", url: pirknnPage?.url || "https://pirknn.com" }],
  },
  {
    id: "ing-notion-ml-free",
    moduleId: "classical-ml",
    title: "Pengantar Machine Learning & Studi Kasus 9 Algoritma Regresi",
    difficulty: "Menengah",
    summary: mlFreePage?.extractedDesc || "Fondasi pembelajaran terawasi hingga evaluasi komparasi model.",
    whyItMatters: {
      problem: "Sulit menentukan algoritma paling akurat untuk data tabular heterogen tanpa tolok ukur empiris.",
      realWorldUse: "Membandingkan Linear Regression, Ridge, Random Forest, dan Gradient Boosting secara adil lewat Cross-Validation.",
      outcome: "Menjalankan eksperimen komparasi 9 algoritma serta membaca metrik RMSE dan R2.",
    },
    contentMarkdown: cleanText([
      "# Jalur Belajar & Studi Kasus Classical Machine Learning",
      "",
      "Poin kunci dari **Resources That Teach You ML for Free**:",
      ...(mlFreePage?.fallbackTopics || []).map((t) => `- ${t}`),
      "",
      "## Studi Kasus: Prediksi Harga Rumah (9 Algoritma)",
      "Eksplorasi notebook `kader-xai/9-algorithms-house-prices` membandingkan performa regresi linear, regularized linear models, tree ensembles, dan boosting.",
    ].join("\n")),
    videos: rawVideos.filter((v) => ["UzxYlbK2c7E", "5u4G23_OohI"].includes(v.youtubeId)),
    linkedNotebookIds: notebooks.filter((n) => n.category === "Studi Kasus Komparasi" || n.category === "Classical ML & Scikit-Learn").slice(0, 4).map((n) => n.id),
    linkedRoadmapNodeId: "house-prices-case",
    sourceAttributions: [{ label: "Resources That Teach You ML for Free", url: mlFreePage?.url || "https://app.notion.com" }],
  },
];

const allLessons = [...webSyntheses, ...lessons];

fs.writeFileSync(path.join(INGESTED_DIR, "notebooks.json"), JSON.stringify(notebooks, null, 2));
fs.writeFileSync(path.join(INGESTED_DIR, "useful-links.json"), JSON.stringify(usefulLinks, null, 2));
fs.writeFileSync(path.join(INGESTED_DIR, "lessons.json"), JSON.stringify(allLessons, null, 2));
fs.writeFileSync(path.join(INGESTED_DIR, "videos.json"), JSON.stringify(rawVideos, null, 2));

const manifest = {
  generatedAt: new Date().toISOString(),
  notebooksCount: notebooks.length,
  lessonsCount: allLessons.length,
  usefulLinksCount: usefulLinks.length,
  videosCount: rawVideos.length,
  categories: notebooks.reduce((acc, nb) => {
    acc[nb.category] = (acc[nb.category] || 0) + 1;
    return acc;
  }, {}),
};
fs.writeFileSync(path.join(INGESTED_DIR, "manifest.json"), JSON.stringify(manifest, null, 2));

console.log("=== SYNTHESIS COMPLETE ===");
console.log(manifest);
