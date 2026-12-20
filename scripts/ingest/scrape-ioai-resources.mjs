import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "frontend", "src", "data", "ioai");
const LINKS_PATH = path.join(ROOT, "frontend", "src", "data", "ingested", "useful-links.json");
const MATERI_URL = "https://ioai.toki.id/materi.html";

const NUMPY_QUESTIONS_URL =
  "https://raw.githubusercontent.com/rougier/numpy-100/master/100_Numpy_exercises.md";
const NUMPY_SOLUTIONS_URL =
  "https://raw.githubusercontent.com/rougier/numpy-100/master/100_Numpy_exercises_with_solutions.md";

fs.mkdirSync(OUT_DIR, { recursive: true });

function parseNumpyExercises(qText, sText) {
  const blocks = qText.split(/(?=^####\s+\d+\.\s+)/m).slice(1);
  const solBlocks = sText.split(/(?=^####\s+\d+\.\s+)/m).slice(1);

  const solMap = new Map();
  for (const sb of solBlocks) {
    const header = sb.match(/^####\s+(\d+)\.\s+(.+)$/m);
    if (!header) continue;
    const num = Number(header[1]);
    const codeMatch = sb.match(/```python\s*([\s\S]*?)```/i);
    if (codeMatch) solMap.set(num, codeMatch[1].trim());
  }

  const exercises = [];
  for (const b of blocks) {
    const header = b.match(/^####\s+(\d+)\.\s+(.+)$/m);
    if (!header) continue;
    const num = Number(header[1]);
    const rawTitle = header[2].trim();
    const starCount = Math.min(3, Math.max(1, (rawTitle.match(/★/g) || []).length));
    const prompt = rawTitle
      .replace(/\s*\(★+\)\s*/g, "")
      .replace(/\u2014/g, ", ")
      .trim();
    const hintMatch = b.match(/\(`hint:([^)]+)`\)/i) || b.match(/hint:\s*([^\n]+)/i);
    const hint = hintMatch ? hintMatch[1].replace(/[`*]/g, "").trim() : "";
    const solution = solMap.get(num) || "";
    exercises.push({
      id: `np100-${String(num).padStart(3, "0")}`,
      number: num,
      difficulty: starCount,
      prompt,
      hint,
      solution,
      starterCode: "import numpy as np\n\n# Tulis solusi NumPy Anda di sini\n",
    });
  }
  return exercises;
}

function classifyIoaiLink(title, url) {
  const low = `${title} ${url}`.toLowerCase();
  if (/khan|3blue1brown|openintro|mml-book|mathematics|linear algebra|calculus|statistics/.test(low)) {
    return { category: "Matematika AI", stage: "Tahap 1", nodes: ["math-linalg", "math-calc", "math-prob"] };
  }
  if (/python|tlx|pandas|numpy|handbook|missing\.csail|colab|kaggle\.com\/code/.test(low)) {
    return { category: "Python & Data Science", stage: "Tahap 1", nodes: ["python-core", "data-numpy", "data-fe", "tools-linux-git-ssh"] };
  }
  if (/crash-course|kaggle\.com\/learn|scikit-learn|statlearning|statquest|uci/.test(low)) {
    return { category: "Machine Learning", stage: "Tahap 2", nodes: ["ml-classical", "ml-supervised", "ml-evaluation"] };
  }
  if (/fast\.ai|d2l|pytorch|6\.s191|cs231n|cs224n|huggingface|deeplearning|sutton|barto|yearning/.test(low)) {
    if (/audio/.test(low)) {
      return { category: "Deep Learning & LLM", stage: "Tahap 4", nodes: ["audio-speech", "nlp-transformer"] };
    }
    if (/rl|sutton|barto/.test(low)) {
      return { category: "Deep Learning & LLM", stage: "Tahap 4", nodes: ["q-learning"] };
    }
    if (/cs231n/.test(low)) {
      return { category: "Deep Learning & LLM", stage: "Tahap 3", nodes: ["cnn-resnet-architectures", "object-detection-yolo-unet"] };
    }
    return { category: "Deep Learning & LLM", stage: "Tahap 3", nodes: ["dl-core", "nlp-transformer"] };
  }
  return { category: "Peta Belajar & Referensi", stage: "Tahap 4", nodes: ["olympiad-ai-patterns"] };
}

function linkTypeFor(url) {
  if (/github\.com/.test(url)) return "Repositori";
  if (/youtube\.com|3blue1brown|statquest/.test(url)) return "Playlist";
  if (/colab\.|kaggle\.com/.test(url)) return "Portal";
  return "Artikel";
}

function safeDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "ioai.toki.id";
  }
}

async function fetchTextSafe(url) {
  const res = await fetch(url, { headers: { "User-Agent": "EpochIngest/1.0" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return await res.text();
}

async function main() {
  console.log("1. Fetching 100 NumPy Exercises from GitHub rougier/numpy-100...");
  const [qText, sText] = await Promise.all([
    fetchTextSafe(NUMPY_QUESTIONS_URL),
    fetchTextSafe(NUMPY_SOLUTIONS_URL),
  ]);
  const numpyExercises = parseNumpyExercises(qText, sText);
  fs.writeFileSync(
    path.join(OUT_DIR, "numpy-100.json"),
    JSON.stringify(numpyExercises, null, 2),
    "utf-8"
  );
  console.log(`   Saved ${numpyExercises.length} NumPy exercises.`);

  console.log("2. Parsing IOAI Indonesia materi.html links...");
  const materiHtml = await fetchTextSafe(MATERI_URL);
  const existingLinks = fs.existsSync(LINKS_PATH)
    ? JSON.parse(fs.readFileSync(LINKS_PATH, "utf-8"))
    : [];
  const existingUrls = new Set(existingLinks.map((l) => String(l.url || "").replace(/\/+$/, "").toLowerCase()));

  const linkMatches = [...materiHtml.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)];
  const addedLinks = [];

  for (const m of linkMatches) {
    const rawHref = m[1].trim();
    const rawLabel = m[2].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").replace(/&amp;/g, "&").trim();
    if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("/")) continue;
    if (!rawHref.startsWith("http")) continue;
    const norm = rawHref.replace(/\/+$/, "").toLowerCase();
    if (existingUrls.has(norm)) continue;
    if (rawLabel.length < 3) continue;

    existingUrls.add(norm);
    const meta = classifyIoaiLink(rawLabel, rawHref);
    addedLinks.push({
      id: `ioai-link-${addedLinks.length + 1}`,
      title: rawLabel,
      url: rawHref,
      sourceDomain: safeDomain(rawHref),
      category: meta.category,
      type: linkTypeFor(rawHref),
      difficulty: meta.stage === "Tahap 1" ? "Pemula" : meta.stage === "Tahap 2" ? "Menengah" : "Lanjutan",
      description: `Rujukan resmi ${meta.stage} dari bahan persiapan IOAI Indonesia (ioai.toki.id).`,
      tags: ["IOAI Indonesia", meta.stage],
      linkedRoadmapNodeIds: meta.nodes,
    });
  }

  const mergedLinks = [...existingLinks, ...addedLinks];
  fs.writeFileSync(LINKS_PATH, JSON.stringify(mergedLinks, null, 2), "utf-8");
  console.log(`   Added ${addedLinks.length} new IOAI links (total ${mergedLinks.length}).`);

  console.log("3. Collecting MIT Missing Semester & course references metadata...");
  const mitLectures = [
    { slug: "shell", title: "Course overview + the shell", url: "https://missing.csail.mit.edu/2020/course-shell/" },
    { slug: "shell-tools", title: "Shell Tools and Scripting", url: "https://missing.csail.mit.edu/2020/shell-tools/" },
    { slug: "editors", title: "Editors (Vim)", url: "https://missing.csail.mit.edu/2020/editors/" },
    { slug: "data-wrangling", title: "Data Wrangling", url: "https://missing.csail.mit.edu/2020/data-wrangling/" },
    { slug: "command-line", title: "Command-line Environment & SSH", url: "https://missing.csail.mit.edu/2020/command-line/" },
    { slug: "version-control", title: "Version Control (Git)", url: "https://missing.csail.mit.edu/2020/version-control/" },
  ];

  const resourcesSummary = {
    generatedAt: new Date().toISOString(),
    sourcePage: MATERI_URL,
    numpyExercisesCount: numpyExercises.length,
    ioaiLinksAdded: addedLinks.length,
    mitMissingSemester: mitLectures,
    externalRepositories: [
      { name: "Python Data Science Handbook", url: "https://github.com/jakevdp/PythonDataScienceHandbook", topic: "NumPy, Pandas, Matplotlib, Scikit-Learn" },
      { name: "Hugging Face NLP Course", url: "https://github.com/huggingface/course", topic: "Transformers, Tokenizers, Fine-tuning" },
      { name: "Hugging Face Audio Course", url: "https://github.com/huggingface/audio-course", topic: "Spectrograms, Whisper, HuBERT" },
      { name: "Hugging Face Deep RL Course", url: "https://github.com/huggingface/deep-rl-class", topic: "Q-Learning, DQN, Policy Gradient, PPO" },
      { name: "INRIA Scikit-Learn MOOC", url: "https://github.com/INRIA/scikit-learn-mooc", topic: "Pipelines, Cross-Validation, Ensembles" },
      { name: "Dive into Deep Learning (d2l.ai)", url: "https://d2l.ai/", topic: "CNN, RNN, Attention, Optimization" },
    ],
  };

  fs.writeFileSync(
    path.join(OUT_DIR, "resources-summary.json"),
    JSON.stringify(resourcesSummary, null, 2),
    "utf-8"
  );
  console.log("   Saved resources-summary.json");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
