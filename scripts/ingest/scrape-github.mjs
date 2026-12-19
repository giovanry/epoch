import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "scripts", "ingest", "_cache");
fs.mkdirSync(OUT_DIR, { recursive: true });

const GH_HEADERS = {
  "User-Agent": "Epoch-Content-Ingestor/2.0",
  Accept: "application/vnd.github+json",
};

const REPOS = [
  {
    owner: "microsoft",
    repo: "Data-Science-For-Beginners",
    branches: ["main", "master"],
    category: "Dasar Data Science",
    difficulty: "Pemula",
    defaultNodes: ["data-pandas", "eda-stats", "classical-ml"],
    mode: "ms-ds",
  },
  {
    owner: "kader-xai",
    repo: "Datascience-Practice-Notebooks",
    branches: ["main", "master"],
    category: "Latihan EDA & Data",
    difficulty: "Pemula",
    defaultNodes: ["data-pandas", "data-fe", "eda-stats"],
    mode: "notebooks",
  },
  {
    owner: "kader-xai",
    repo: "ml-course-notebooks",
    branches: ["main", "master"],
    category: "Classical ML & Scikit-Learn",
    difficulty: "Menengah",
    defaultNodes: ["classical-ml", "supervised-reg", "eval-metrics"],
    mode: "notebooks",
  },
  {
    owner: "kader-xai",
    repo: "9-algorithms-house-prices",
    branches: ["main", "master"],
    category: "Studi Kasus Komparasi",
    difficulty: "Menengah",
    defaultNodes: ["house-prices-case", "supervised-reg", "gbdt-boosting"],
    mode: "notebooks",
  },
  {
    owner: "gmonce",
    repo: "scikit-learn-book",
    branches: ["master", "main"],
    category: "Classical ML & Scikit-Learn",
    difficulty: "Menengah",
    defaultNodes: ["classical-ml", "supervised-reg", "eval-metrics"],
    mode: "notebooks",
  },
  {
    owner: "kader-xai",
    repo: "data-science-roadmap",
    branches: ["main", "master"],
    category: "Peta Belajar & Referensi",
    difficulty: "Semua Tingkat",
    defaultNodes: ["classical-ml", "python-ml", "math-linalg"],
    mode: "markdown-links",
  },
  {
    owner: "kader-xai",
    repo: "AI-Full-Resources",
    branches: ["main", "master"],
    category: "Peta Belajar & Referensi",
    difficulty: "Semua Tingkat",
    defaultNodes: ["classical-ml", "dl-core", "nlp-transformers"],
    mode: "markdown-links",
  },
  {
    owner: "karpathy",
    repo: "nn-zero-to-hero",
    branches: ["master", "main"],
    category: "Deep Learning From Scratch",
    difficulty: "Lanjutan",
    defaultNodes: ["dl-core", "makemore-mlp", "build-gpt"],
    mode: "notebooks",
  },
  {
    owner: "fastai",
    repo: "fastbook",
    branches: ["master", "main"],
    category: "Deep Learning Praktis",
    difficulty: "Menengah",
    defaultNodes: ["dl-core", "cv-resnet", "mlops-deploy"],
    mode: "fastbook",
  },
];

function cleanStr(s) {
  return String(s || "").replace(/\u2014/g, " - ").trim();
}

async function fetchJson(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(url, { headers: GH_HEADERS, signal: ctrl.signal });
    if (!res.ok) return { ok: false, status: res.status, data: null };
    return { ok: true, status: res.status, data: await res.json() };
  } catch (err) {
    return { ok: false, status: 0, error: err.message, data: null };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchRaw(owner, repo, branch, filePath) {
  const encoded = filePath.split("/").map(encodeURIComponent).join("/");
  const url = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${encoded}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(url, { headers: { "User-Agent": "Epoch-Content-Ingestor/2.0" }, signal: ctrl.signal });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchRepoTree(spec) {
  for (const branch of spec.branches) {
    const url = `https://api.github.com/repos/${spec.owner}/${spec.repo}/git/trees/${branch}?recursive=1`;
    const r = await fetchJson(url);
    if (r.ok && Array.isArray(r.data?.tree)) {
      return { branch, tree: r.data.tree.filter((item) => item.type === "blob") };
    }
  }
  // Fallback for huge repos (e.g. microsoft/Data-Science-For-Beginners) using recursive /contents walk on top folders
  if (spec.mode === "ms-ds") {
    const branch = spec.branches[0];
    const rootRes = await fetchJson(`https://api.github.com/repos/${spec.owner}/${spec.repo}/contents?ref=${branch}`);
    if (rootRes.ok && Array.isArray(rootRes.data)) {
      const collected = [];
      const topDirs = rootRes.data.filter((x) => x.type === "dir" && /^[1-6]-/.test(x.name));
      for (const td of topDirs) {
        const subRes = await fetchJson(`https://api.github.com/repos/${spec.owner}/${spec.repo}/contents/${encodeURIComponent(td.path)}?ref=${branch}`);
        if (!subRes.ok || !Array.isArray(subRes.data)) continue;
        for (const item of subRes.data) {
          if (item.type === "file" && (item.name === "README.md" || item.name.endsWith(".ipynb"))) {
            collected.push({ path: item.path, type: "blob" });
          } else if (item.type === "dir" && !/translations|assignment/i.test(item.name)) {
            const lessonRes = await fetchJson(`https://api.github.com/repos/${spec.owner}/${spec.repo}/contents/${item.path.split("/").map(encodeURIComponent).join("/")}?ref=${branch}`);
            if (!lessonRes.ok || !Array.isArray(lessonRes.data)) continue;
            for (const lf of lessonRes.data) {
              if (lf.type === "file" && (lf.name === "README.md" || lf.name.endsWith(".ipynb"))) {
                collected.push({ path: lf.path, type: "blob" });
              } else if (lf.type === "dir" && /^solution$/i.test(lf.name)) {
                const solRes = await fetchJson(`https://api.github.com/repos/${spec.owner}/${spec.repo}/contents/${lf.path.split("/").map(encodeURIComponent).join("/")}?ref=${branch}`);
                if (solRes.ok && Array.isArray(solRes.data)) {
                  for (const sf of solRes.data) {
                    if (sf.type === "file" && sf.name.endsWith(".ipynb")) {
                      collected.push({ path: sf.path, type: "blob" });
                    }
                  }
                }
              }
            }
          }
        }
      }
      if (collected.length > 0) return { branch, tree: collected };
    }
  }
  return null;
}

function detectLibraries(codeText) {
  const libs = new Set();
  const rx = /^\s*(?:from\s+([a-zA-Z0-9_]+)|import\s+([a-zA-Z0-9_]+))/gm;
  let m;
  while ((m = rx.exec(codeText)) !== null) {
    const mod = (m[1] || m[2] || "").toLowerCase();
    if (
      [
        "numpy",
        "pandas",
        "matplotlib",
        "seaborn",
        "sklearn",
        "scipy",
        "torch",
        "fastai",
        "xgboost",
        "lightgbm",
        "statsmodels",
        "math",
        "random",
        "re",
      ].includes(mod)
    ) {
      libs.add(mod === "sklearn" ? "scikit-learn" : mod);
    }
  }
  return Array.from(libs).slice(0, 8);
}

function inferNodesFromPath(relPath, defaults) {
  const lower = relPath.toLowerCase();
  const nodes = new Set(defaults);
  if (lower.includes("pandas")) nodes.add("data-pandas");
  if (lower.includes("numpy")) nodes.add("python-ml");
  if (lower.includes("clean") || lower.includes("prep")) nodes.add("data-fe");
  if (lower.includes("visual") || lower.includes("eda")) nodes.add("eda-stats");
  if (lower.includes("regression") || lower.includes("house")) nodes.add("supervised-reg");
  if (lower.includes("classif") || lower.includes("logistic")) nodes.add("eval-metrics");
  if (lower.includes("cluster")) nodes.add("classical-ml");
  if (lower.includes("nlp") || lower.includes("text") || lower.includes("gpt") || lower.includes("makemore")) {
    nodes.add("makemore-mlp");
    nodes.add("build-gpt");
  }
  if (lower.includes("vision") || lower.includes("cnn") || lower.includes("resnet")) {
    nodes.add("cv-resnet");
  }
  return Array.from(nodes).slice(0, 4);
}

function parseIpynbText(rawText, relPath, repoSpec, branch) {
  const json = JSON.parse(rawText);
  const rawCells = Array.isArray(json.cells) ? json.cells : [];

  const cells = [];
  let codeCellCount = 0;
  let allCode = "";
  let firstHeading = "";

  for (const c of rawCells) {
    const cellType = c.cell_type === "markdown" ? "markdown" : c.cell_type === "code" ? "code" : null;
    if (!cellType) continue;
    const src = cleanStr(Array.isArray(c.source) ? c.source.join("") : c.source || "");
    if (!src) continue;

    if (cellType === "markdown" && !firstHeading) {
      const hm = src.match(/^#+\s+(.+)$/m);
      if (hm) firstHeading = cleanStr(hm[1]);
    }
    if (cellType === "code") {
      codeCellCount += 1;
      allCode += "\n" + src;
    }

    let outputPreview = "";
    if (cellType === "code" && Array.isArray(c.outputs)) {
      const textChunks = [];
      let hadLargeImage = false;
      for (const out of c.outputs) {
        if (out.text) {
          textChunks.push(Array.isArray(out.text) ? out.text.join("") : String(out.text));
        } else if (out.data) {
          if (out.data["image/png"] || out.data["image/jpeg"]) {
            const imgData = String(out.data["image/png"] || out.data["image/jpeg"] || "");
            if (imgData.length > 1000) {
              hadLargeImage = true;
            }
          }
          if (out.data["text/plain"]) {
            const tp = Array.isArray(out.data["text/plain"])
              ? out.data["text/plain"].join("")
              : String(out.data["text/plain"]);
            if (!tp.startsWith("<Figure")) {
              textChunks.push(tp);
            }
          }
        } else if (out.ename) {
          textChunks.push(`${out.ename}: ${out.evalue || ""}`);
        }
      }
      const joined = cleanStr(textChunks.join("\n"));
      const lines = joined ? joined.split("\n").slice(0, 15) : [];
      if (hadLargeImage) {
        lines.push("[Output visual grafik - jalankan di Notebook/Colab untuk melihat gambar penuh]");
      }
      outputPreview = lines.join("\n").slice(0, 800);
    }

    cells.push({
      cellType,
      source: src.slice(0, 3500),
      ...(outputPreview ? { outputPreview } : {}),
    });
  }

  const baseName = path.posix.basename(relPath, ".ipynb").replace(/[-_]+/g, " ");
  const dirPart = path.posix.dirname(relPath);
  const fallbackTitle = dirPart && dirPart !== "."
    ? `${path.posix.basename(dirPart).replace(/[-_]+/g, " ")} (${baseName})`
    : baseName;
  const title = cleanStr(firstHeading || fallbackTitle);
  const firstMd = cells.find((c) => c.cellType === "markdown" && c.source.length > 25);
  const summaryRaw = firstMd
    ? firstMd.source.replace(/^#+\s+.*$/gm, "").replace(/[`*_>\[\]]/g, "").trim()
    : `Notebook praktik Python dari ${repoSpec.owner}/${repoSpec.repo} (${relPath}).`;
  const summary = cleanStr(summaryRaw.slice(0, 220)) || `Notebook ${title}`;
  const slugId = `${repoSpec.repo}-${relPath}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 72);

  return {
    id: `nb-${slugId}`,
    title: title.slice(0, 110),
    repoName: `${repoSpec.owner}/${repoSpec.repo}`,
    filePath: relPath,
    category: repoSpec.category,
    difficulty: repoSpec.difficulty,
    summary,
    detectedLibraries: detectLibraries(allCode),
    cellCount: cells.length,
    codeCellCount,
    estimatedMinutes: Math.max(8, Math.min(45, codeCellCount * 3)),
    githubUrl: `https://github.com/${repoSpec.owner}/${repoSpec.repo}/blob/${branch}/${relPath}`,
    colabUrl: `https://colab.research.google.com/github/${repoSpec.owner}/${repoSpec.repo}/blob/${branch}/${relPath}`,
    linkedRoadmapNodeIds: inferNodesFromPath(relPath, repoSpec.defaultNodes),
    cells: cells.slice(0, 24),
  };
}

function parseMarkdownLinksAndSummary(mdText, repoSpec, relPath) {
  const cleaned = cleanStr(mdText);
  const links = [];
  const rx = /\[([^\]]{3,90})\]\((https?:\/\/[^\s)]+)\)/g;
  let m;
  let currentHeading = "Referensi Utama";

  for (const line of cleaned.split("\n")) {
    const hm = line.match(/^#{1,4}\s+(.+)$/);
    if (hm) currentHeading = cleanStr(hm[1]);

    rx.lastIndex = 0;
    while ((m = rx.exec(line)) !== null) {
      const label = cleanStr(m[1]).replace(/[*_`]/g, "");
      let url = m[2].trim();
      if (url.includes("?mcp_token=")) url = url.split("?")[0];
      if (/github\.com|youtube\.com|youtu\.be|notion\.|coursera\.org|stanford\.edu|fast\.ai|kaggle\.com|arxiv\.org|scikit-learn\.org|pytorch\.org|numpy\.org|pandas\.pydata\.org|3blue1brown\.com|deeplearning\.ai|medium\.com|towardsdatascience|pirknn\.com/i.test(url)) {
        let domain = "web";
        try {
          domain = new URL(url).hostname.replace(/^www\./, "");
        } catch {
          // ignore
        }
        links.push({
          title: label,
          url,
          sourceDomain: domain,
          heading: currentHeading,
          repoName: `${repoSpec.owner}/${repoSpec.repo}`,
          relPath,
        });
      }
    }
  }
  return links;
}

const notebooks = [];
const lessons = [];
const extractedLinks = [];
const repoStatuses = [];

for (const spec of REPOS) {
  console.log(`Fetching GitHub tree: ${spec.owner}/${spec.repo}...`);
  const info = await fetchRepoTree(spec);
  if (!info) {
    console.warn(`  [Warning] Could not fetch tree for ${spec.owner}/${spec.repo}`);
    repoStatuses.push({ repo: `${spec.owner}/${spec.repo}`, status: "rate-limited-or-missing", notebooks: 0, markdownDocs: 0, links: 0 });
    continue;
  }

  const { branch, tree } = info;
  let nbAdded = 0;
  let mdAdded = 0;
  let linkAdded = 0;

  if (spec.mode === "ms-ds") {
    const readmes = tree
      .map((t) => t.path)
      .filter((p) => /^[1-6]-[^/]+\/.*\/README\.md$/i.test(p) && !/translations/i.test(p))
      .sort()
      .slice(0, 20);

    for (const rel of readmes) {
      const rawMd = await fetchRaw(spec.owner, spec.repo, branch, rel);
      if (!rawMd) continue;
      const cleanMd = cleanStr(rawMd);
      const h1 = cleanMd.match(/^#\s+(.+)$/m);
      lessons.push({
        relPath: rel,
        title: cleanStr(h1 ? h1[1] : path.posix.basename(path.posix.dirname(rel))).slice(0, 110),
        markdown: cleanMd.slice(0, 7000),
        githubUrl: `https://github.com/${spec.owner}/${spec.repo}/blob/${branch}/${rel}`,
      });
      mdAdded += 1;
    }

    const ipynbs = tree
      .map((t) => t.path)
      .filter((p) => p.endsWith(".ipynb") && /^[1-6]-/i.test(p) && !/translations/i.test(p) && !p.includes(".ipynb_checkpoints"))
      .sort()
      .slice(0, 12);

    for (const rel of ipynbs) {
      const txt = await fetchRaw(spec.owner, spec.repo, branch, rel);
      if (!txt) continue;
      try {
        const parsed = parseIpynbText(txt, rel, spec, branch);
        if (parsed.cellCount >= 2) {
          notebooks.push(parsed);
          nbAdded += 1;
        }
      } catch {
        // skip
      }
    }
  } else if (spec.mode === "fastbook") {
    const cleanNbs = tree
      .map((t) => t.path)
      .filter((p) => /^clean\/\d+.*\.ipynb$/i.test(p))
      .sort()
      .slice(0, 8);
    for (const rel of cleanNbs) {
      const txt = await fetchRaw(spec.owner, spec.repo, branch, rel);
      if (!txt) continue;
      try {
        const parsed = parseIpynbText(txt, rel, spec, branch);
        if (parsed.cellCount >= 2) {
          notebooks.push(parsed);
          nbAdded += 1;
        }
      } catch {
        // skip
      }
    }
  } else if (spec.mode === "notebooks") {
    const ipynbs = tree
      .map((t) => t.path)
      .filter((p) => p.endsWith(".ipynb") && !p.includes(".ipynb_checkpoints"))
      .sort()
      .slice(0, 10);
    for (const rel of ipynbs) {
      const txt = await fetchRaw(spec.owner, spec.repo, branch, rel);
      if (!txt) continue;
      try {
        const parsed = parseIpynbText(txt, rel, spec, branch);
        if (parsed.cellCount >= 2) {
          notebooks.push(parsed);
          nbAdded += 1;
        }
      } catch {
        // skip
      }
    }
    const readme = tree.find((t) => /^README\.md$/i.test(t.path));
    if (readme) {
      const txt = await fetchRaw(spec.owner, spec.repo, branch, readme.path);
      if (txt) {
        lessons.push({
          relPath: `${spec.repo}/README.md`,
          title: `${spec.repo} Guide`,
          markdown: cleanStr(txt).slice(0, 4500),
          githubUrl: `https://github.com/${spec.owner}/${spec.repo}`,
        });
        mdAdded += 1;
      }
    }
  } else if (spec.mode === "markdown-links") {
    const mds = tree
      .map((t) => t.path)
      .filter((p) => p.toLowerCase().endsWith(".md") && !/translations/i.test(p))
      .slice(0, 10);
    for (const rel of mds) {
      const txt = await fetchRaw(spec.owner, spec.repo, branch, rel);
      if (!txt) continue;
      const found = parseMarkdownLinksAndSummary(txt, spec, rel);
      extractedLinks.push(...found);
      linkAdded += found.length;
      if (/^README\.md$/i.test(rel)) {
        lessons.push({
          relPath: `${spec.repo}/README.md`,
          title: `${spec.repo} Topic Guide`,
          markdown: cleanStr(txt).slice(0, 5000),
          githubUrl: `https://github.com/${spec.owner}/${spec.repo}`,
        });
        mdAdded += 1;
      }
    }
  }

  repoStatuses.push({
    repo: `${spec.owner}/${spec.repo}`,
    status: "ok",
    notebooks: nbAdded,
    markdownDocs: mdAdded,
    links: linkAdded,
  });
}

fs.writeFileSync(path.join(OUT_DIR, "github-notebooks.json"), JSON.stringify(notebooks, null, 2));
fs.writeFileSync(path.join(OUT_DIR, "github-lessons.json"), JSON.stringify(lessons, null, 2));
fs.writeFileSync(path.join(OUT_DIR, "github-links.json"), JSON.stringify(extractedLinks, null, 2));
fs.writeFileSync(path.join(OUT_DIR, "github-status.json"), JSON.stringify(repoStatuses, null, 2));

console.log("=== GITHUB API INGEST SUMMARY ===");
console.table(repoStatuses);
console.log(`Total parsed .ipynb notebooks : ${notebooks.length}`);
console.log(`Total markdown lessons/docs   : ${lessons.length}`);
console.log(`Total raw extracted links     : ${extractedLinks.length}`);
