import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "scripts", "ingest", "_cache");
fs.mkdirSync(OUT_DIR, { recursive: true });

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
};

const WEB_SOURCES = [
  {
    id: "notion-ml-free",
    title: "Resources That Teach You Machine Learning for Free",
    url: "https://app.notion.com/p/Resources-That-Teach-You-Machine-Learning-for-Free-3c2fc6987d028033a98acd82202b61b2",
    category: "Machine Learning",
    type: "Notion",
    difficulty: "Semua Tingkat",
    linkedRoadmapNodeIds: ["classical-ml", "supervised-reg", "dl-core"],
    fallbackTopics: [
      "Andrew Ng Machine Learning Specialization & CS229",
      "fast.ai Practical Deep Learning for Coders",
      "StatQuest Illustrated ML & Optimization Intuitions",
      "Hands-On Machine Learning & Scikit-Learn Projects",
    ],
    fallbackDescription:
      "Kompilasi sumber belajar Machine Learning gratis terkurasi: kuliah Stanford CS229, fast.ai, StatQuest, serta jalur proyek praktis.",
  },
  {
    id: "notion-math-ml-roadmap",
    title: "Mathematics for ML Roadmap",
    url: "https://app.notion.com/p/Mathematics-for-ML-Roadmap-3b1fc6987d0280a39f62c0e82c26fd4f",
    category: "Matematika AI",
    type: "Notion",
    difficulty: "Semua Tingkat",
    linkedRoadmapNodeIds: ["math-linalg", "math-calc", "math-prob"],
    fallbackTopics: [
      "Aljabar Linear: Vektor, Matriks, Eigenvalue, Singular Value Decomposition (SVD)",
      "Kalkulus Multivariabel: Gradien Parsial, Jacobian, Aturan Rantai (Backpropagation)",
      "Probabilitas & Statistika: Distribusi Peluang, Teorema Bayes, Maximum Likelihood Estimation",
      "Optimasi Numerik: Gradient Descent Konveks, Momentum, Regularisasi L1/L2",
    ],
    fallbackDescription:
      "Peta jalan terstruktur matematika untuk Machine Learning: Aljabar Linear, Kalkulus Multivariabel, Probabilitas, dan Optimasi.",
  },
  {
    id: "pirknn-python-ml",
    title: "Pirknn - Python for ML Resources",
    url: "https://pirknn.com/p/Python-for-ML-Resources-c674f70da98746e89940a6dcfae04fe5",
    category: "Python & Data Science",
    type: "Portal",
    difficulty: "Pemula",
    linkedRoadmapNodeIds: ["python-ml", "data-pandas", "data-fe"],
    fallbackTopics: [
      "Sintaksis Inti Python, Struktur Data & Vectorization Mindset",
      "NumPy Array Broadcasting & Manipulasi Tensor Cepat",
      "Pandas DataFrame Filtering, Merging, Missing Value Imputation",
      "Visualisasi Eksploratif & Scikit-Learn Transformer Pipelines",
    ],
    fallbackDescription:
      "Kumpulan sumber daya praktik Python untuk Machine Learning: dasar Python, NumPy, Pandas, visualisasi, dan ekosistem Scikit-Learn.",
  },
  {
    id: "kader-xai-portal",
    title: "Kader XAI Portal - AI & Data Science Learning Hub",
    url: "https://kader-xai.github.io/",
    category: "Peta Belajar & Referensi",
    type: "Portal",
    difficulty: "Semua Tingkat",
    linkedRoadmapNodeIds: ["data-pandas", "classical-ml", "house-prices-case"],
    fallbackTopics: [
      "Peta Jalan Data Science & Kurasi Sumber Belajar Terbuka",
      "Kumpulan Notebook Latihan Pandas, NumPy & EDA",
      "Studi Kasus Regresi 9 Algoritma & Proyek Terstruktur",
    ],
    fallbackDescription:
      "Portal belajar AI & Data Science oleh Kader XAI dengan peta jalan kurikulum, catatan kursus ML, dan notebook terapan.",
  },
];

function extractMeta(html) {
  const titleM = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const descM =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i);
  const anchors = [];
  const aRx = /<a[^>]+href=["'](https?:\/\/[^"']+)["'][^>]*>([^<]{3,90})<\/a>/gi;
  let m;
  while ((m = aRx.exec(html)) !== null) {
    const href = m[1].split("?mcp_token=")[0];
    const label = m[2].replace(/\s+/g, " ").trim();
    if (label && !href.includes("notion.so/login") && !href.includes("cloudflare")) {
      anchors.push({ title: label, url: href });
    }
  }
  return {
    title: titleM ? titleM[1].trim() : "",
    description: descM ? descM[1].trim() : "",
    anchors: anchors.slice(0, 25),
  };
}

async function fetchSafe(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(url, { headers: HEADERS, signal: ctrl.signal });
    const text = await res.text();
    return { ok: res.ok, status: res.status, text };
  } catch (err) {
    return { ok: false, status: 0, error: err.message, text: "" };
  } finally {
    clearTimeout(timer);
  }
}

const scrapedPages = [];
const discoveredWebLinks = [];

for (const src of WEB_SOURCES) {
  console.log(`Fetching web resource: ${src.url}`);
  const resp = await fetchSafe(src.url);
  let extractedTitle = src.title;
  let extractedDesc = src.fallbackDescription;
  let usedFallback = false;

  if (resp.ok && resp.text.length > 400) {
    const meta = extractMeta(resp.text);
    const isJsShell =
      /enable javascript|checking your browser|just a moment/i.test(resp.text) ||
      (src.type === "Notion" && meta.anchors.length === 0 && !meta.description);

    if (meta.title && meta.title.length > 5 && !/notion|just a moment/i.test(meta.title)) {
      extractedTitle = meta.title.slice(0, 100);
    }
    if (meta.description && meta.description.length > 20) {
      extractedDesc = meta.description.slice(0, 260);
    }
    if (isJsShell) {
      usedFallback = true;
      console.warn(`  [Notice] ${src.id} rendered via JS shell; preserving structured fallback topics & link metadata.`);
    }
    for (const a of meta.anchors) {
      let domain = "web";
      try {
        domain = new URL(a.url).hostname.replace(/^www\./, "");
      } catch {
        // ignore
      }
      if (!/notion\.so|pirknn\.com\/login/i.test(a.url)) {
        discoveredWebLinks.push({
          title: a.title,
          url: a.url,
          sourceDomain: domain,
          parentSource: src.id,
          category: src.category,
          linkedRoadmapNodeIds: src.linkedRoadmapNodeIds,
        });
      }
    }
  } else {
    usedFallback = true;
    console.warn(`  [Notice] Fetch status=${resp.status} for ${src.id}; using verified structured fallback.`);
  }

  scrapedPages.push({
    ...src,
    extractedTitle,
    extractedDesc,
    httpStatus: resp.status,
    usedFallback,
  });
}

// Fetch live public repositories of kader-xai via GitHub API
console.log("Fetching GitHub profile repos: https://api.github.com/users/kader-xai/repos");
const ghApi = await fetchSafe("https://api.github.com/users/kader-xai/repos?per_page=20&sort=updated");
if (ghApi.ok) {
  try {
    const repos = JSON.parse(ghApi.text);
    if (Array.isArray(repos)) {
      for (const r of repos) {
        if (!r.html_url || !r.name) continue;
        discoveredWebLinks.push({
          title: `kader-xai/${r.name}`,
          url: r.html_url,
          sourceDomain: "github.com",
          parentSource: "kader-xai-github",
          category: "Repositori & Notebook",
          description: r.description || `Repositori praktik ${r.name} oleh Kader XAI.`,
          linkedRoadmapNodeIds: ["data-pandas", "classical-ml"],
        });
      }
    }
  } catch {
    // ignore parse error
  }
}

fs.writeFileSync(path.join(OUT_DIR, "web-pages.json"), JSON.stringify(scrapedPages, null, 2));
fs.writeFileSync(path.join(OUT_DIR, "web-links.json"), JSON.stringify(discoveredWebLinks, null, 2));

console.log("=== WEB INGEST SUMMARY ===");
console.log(`Scraped primary portals : ${scrapedPages.length}`);
console.log(`Discovered portal links : ${discoveredWebLinks.length}`);
