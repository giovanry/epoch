import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, "content", "ioai");

function walkMarkdownFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkMarkdownFiles(full, out);
    else if (entry.name.endsWith(".md")) out.push(full);
  }
  return out.sort();
}

function stripFrontmatterAndCode(raw) {
  let body = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n*/, "");
  // Remove fenced code blocks and inline code spans before prose/math checks.
  body = body.replace(/```[\s\S]*?```/g, "\n");
  body = body.replace(/`[^`\n]+`/g, "");
  return body;
}

function countUnescapedSingleDollars(text) {
  // Remove display math pairs first so we count remaining inline `$` delimiters accurately.
  const withoutDisplay = text.replace(/\$\$[\s\S]*?\$\$/g, (m) => {
    return "";
  });
  let count = 0;
  for (let i = 0; i < withoutDisplay.length; i++) {
    if (withoutDisplay[i] === "$" && withoutDisplay[i - 1] !== "\\") {
      count++;
    }
  }
  return count;
}

function countDoubleDollars(text) {
  let count = 0;
  for (let i = 0; i < text.length - 1; i++) {
    if (text[i] === "$" && text[i + 1] === "$" && text[i - 1] !== "\\") {
      count++;
      i++;
    }
  }
  return count;
}

function lintFile(filePath) {
  const rel = path.relative(ROOT, filePath).replace(/\\/g, "/");
  const raw = fs.readFileSync(filePath, "utf-8");
  const errors = [];
  const warnings = [];

  if (!raw.trim()) {
    errors.push(`${rel}: file kosong.`);
    return { errors, warnings };
  }

  const bodyNoCode = stripFrontmatterAndCode(raw);
  const lines = bodyNoCode.split(/\r?\n/);

  let h1Count = 0;
  let proseWords = 0;

  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    const lineNo = i + 1;

    if (/^#\s+\S/.test(ln)) h1Count++;
    if (/(\.\s*){4,}/.test(ln)) {
      errors.push(`${rel}:${lineNo}: ditemukan dot-leader Daftar Isi.`);
    }
    if (/\bDaftar Isi\b/i.test(ln)) {
      errors.push(`${rel}:${lineNo}: ditemukan teks "Daftar Isi" di dalam konten bab.`);
    }
    if (/^\s*(I|II|III|IV|V|VI|VII|VIII|IX|X)\s*$/.test(ln)) {
      errors.push(`${rel}:${lineNo}: ditemukan angka Romawi berdiri sendiri ("${ln.trim()}").`);
    }
    if (/^\s*\d{1,3}\s*$/.test(ln)) {
      errors.push(`${rel}:${lineNo}: ditemukan nomor halaman berdiri sendiri ("${ln.trim()}").`);
    }
    if (/^\s*#{1,4}\s+\d+\.\d+(?:\.\d+)?\b.*\s+\d+\.\d+(?:\.\d+)?\b/.test(ln)) {
      errors.push(`${rel}:${lineNo}: dua nomor subbab menempel dalam satu baris heading ("${ln.trim()}").`);
    }
    if (/^\s*Bab\s+\d+\.?\s*$/i.test(ln)) {
      errors.push(`${rel}:${lineNo}: header running "Bab N" tertinggal.`);
    }
    if (/^\s*Modul\s+Pelatnas\s+IOAI\s+Indonesia\s*$/i.test(ln)) {
      errors.push(`${rel}:${lineNo}: header running "Modul Pelatnas IOAI Indonesia" tertinggal.`);
    }
    if (ln.includes("\uFFFD")) {
      errors.push(`${rel}:${lineNo}: karakter korup Unicode (U+FFFD).`);
    }

    const trimmed = ln.trim();
    if (trimmed && !trimmed.startsWith("#") && !trimmed.startsWith("$$")) {
      proseWords += trimmed.split(/\s+/).length;
    }
  }

  if (h1Count !== 1) {
    errors.push(`${rel}: harus memiliki tepat 1 heading H1 (ditemukan ${h1Count}).`);
  }

  if (proseWords < 15) {
    errors.push(`${rel}: bab hanya berisi judul tanpa isi paragraf atau rumus.`);
  }

  const ddCount = countDoubleDollars(bodyNoCode);
  if (ddCount % 2 !== 0) {
    errors.push(`${rel}: jumlah delimiter display math "$$" ganjil (${ddCount}).`);
  }

  const singleDollarCount = countUnescapedSingleDollars(bodyNoCode);
  if (singleDollarCount % 2 !== 0) {
    errors.push(`${rel}: jumlah delimiter inline math "$" ganjil (${singleDollarCount}).`);
  }

  // Validate every fenced ```python block through Python's AST parser.
  const pyBlocks = [];
  const rawLines = raw.split(/\r?\n/);
  let inPy = false;
  let pyStart = 0;
  let buf = [];
  for (let i = 0; i < rawLines.length; i++) {
    const t = rawLines[i].trim();
    if (!inPy && t === "```python") {
      inPy = true;
      pyStart = i + 1;
      buf = [];
    } else if (inPy && t === "```") {
      inPy = false;
      pyBlocks.push({ line: pyStart, code: buf.join("\n") });
    } else if (inPy) {
      buf.push(rawLines[i]);
    }
  }
  if (inPy) {
    errors.push(`${rel}:${pyStart}: blok \`\`\`python tidak ditutup.`);
  }
  if (pyBlocks.length > 0) {
    const pyScript = [
      "import ast, json, sys",
      "blocks = json.load(sys.stdin)",
      "errs = []",
      "for b in blocks:",
      "    try:",
      "        ast.parse(b['code'])",
      "    except SyntaxError as e:",
      "        errs.append(f\"{b['line']}: {type(e).__name__}: {e.msg} (baris kode {e.lineno})\")",
      "print(json.dumps(errs))",
    ].join("\n");
    const res = spawnSync("python", ["-c", pyScript], {
      input: JSON.stringify(pyBlocks),
      encoding: "utf-8",
    });
    if (res.error) {
      errors.push(`${rel}: gagal menjalankan python ast.parse (${res.error.message}).`);
    } else if (res.status !== 0) {
      errors.push(`${rel}: python ast.parse error (${(res.stderr || "").trim()}).`);
    } else {
      try {
        const astErrs = JSON.parse((res.stdout || "[]").trim());
        for (const ae of astErrs) {
          errors.push(`${rel}:${ae}`);
        }
      } catch (e) {
        errors.push(`${rel}: gagal parse output ast checker.`);
      }
    }
  }

  return { errors, warnings };
}

const files = walkMarkdownFiles(CONTENT_DIR);
if (files.length === 0) {
  console.error("ERROR: tidak ada file Markdown di content/ioai/.");
  process.exit(1);
}

let totalErrors = 0;
let totalWarnings = 0;

for (const file of files) {
  const { errors, warnings } = lintFile(file);
  for (const e of errors) console.error("ERROR:", e);
  for (const w of warnings) console.warn("WARN :", w);
  totalErrors += errors.length;
  totalWarnings += warnings.length;
}

console.log(`Linted ${files.length} IOAI chapter file(s): ${totalErrors} error(s), ${totalWarnings} warning(s).`);
if (totalErrors > 0) {
  process.exit(1);
}
