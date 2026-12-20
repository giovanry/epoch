import json
import os
import re
import shutil
import tempfile
from pathlib import Path
from urllib.parse import urljoin

import pymupdf
import requests
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "frontend" / "src" / "data" / "ioai"
MODULES_DIR = OUT_DIR / "modules"
MATERI_URL = "https://ioai.toki.id/materi.html"

MODULE_TARGETS = {
    1: {
        "stage": "Tahap 1",
        "title": "Modul 1: Materi Dasar (Matematika, Statistika & Python/NumPy)",
        "targets": [
            "linear-algebra-matrices",
            "multivariate-calculus-gradients",
            "probability-bayes-theorem",
            "python-memory-vectors",
            "numpy-broadcasting",
        ],
        "roadmapNodes": [
            "math-linalg",
            "math-calculus",
            "math-prob",
            "python-core",
            "data-numpy",
        ],
    },
    2: {
        "stage": "Tahap 2",
        "title": "Modul 2: Pengenalan Machine Learning (ML)",
        "targets": [
            "pandas-data-cleaning",
            "classical-ml-linear-logistic",
            "trees-ensembles-clustering",
            "classification-metrics-precision",
        ],
        "roadmapNodes": [
            "data-fe",
            "ml-classical",
            "ml-supervised",
            "ml-evaluation",
        ],
    },
    3: {
        "stage": "Tahap 3",
        "title": "Modul 3: Pengenalan Deep Learning",
        "targets": [
            "perceptron-non-linear-activations",
            "neural-networks-backprop",
            "convolutional-networks",
            "rnn-lstm-sequences",
        ],
        "roadmapNodes": ["dl-core", "cv-cnn", "nlp-sequence"],
    },
    4: {
        "stage": "Tahap 3",
        "title": "Modul 4: Pengenalan Computer Vision (CV)",
        "targets": [
            "digital-image-conv2d",
            "cnn-resnet-architectures",
            "object-detection-yolo-unet",
        ],
        "roadmapNodes": ["cv-discriminative", "cv-detection", "cv-segmentation"],
    },
    5: {
        "stage": "Tahap 3-4",
        "title": "Modul 5: Pengenalan Pengolahan Bahasa Alami (NLP)",
        "targets": [
            "text-tfidf-word-embeddings",
            "rnn-lstm-sequences",
            "transformers-self-attention",
        ],
        "roadmapNodes": ["nlp-vectorization", "nlp-embeddings", "nlp-transformer"],
    },
}

MATH_REPLACEMENTS = [
    ("\u2211", r"\sum "),
    ("\u220f", r"\prod "),
    ("\u222b", r"\int "),
    ("\u2207", r"\nabla "),
    ("\u2202", r"\partial "),
    ("\u221e", r"\infty"),
    ("\u2264", r"\le "),
    ("\u2265", r"\ge "),
    ("\u2260", r"\ne "),
    ("\u2248", r"\approx "),
    ("\u2208", r"\in "),
    ("\u2209", r"\notin "),
    ("\u211d", r"\mathbb{R}"),
    ("\u2115", r"\mathbb{N}"),
    ("\u03b1", r"\alpha"),
    ("\u03b2", r"\beta"),
    ("\u03b3", r"\gamma"),
    ("\u03b4", r"\delta"),
    ("\u03b5", r"\epsilon"),
    ("\u03b7", r"\eta"),
    ("\u03b8", r"\theta"),
    ("\u03bb", r"\lambda"),
    ("\u03bc", r"\mu"),
    ("\u03c3", r"\sigma"),
    ("\u03c0", r"\pi"),
    ("\u03c4", r"\tau"),
    ("\u2192", r"\to "),
    ("\u21d2", r"\Rightarrow "),
    ("\u00d7", r"\times "),
    ("\u00b7", r"\cdot "),
    ("\u221a", r"\sqrt{}"),
    ("\u2032", "'"),
    ("\u00b5", r"\mu "),
    ("\u00af", ""),
]

CODE_START_RE = re.compile(
    r"^\s*(import |from \w+ import |def |class |for .+ in |while |if |elif |else:|"
    r"return |print\(|assert |np\.|pd\.|torch\.|sklearn\.|plt\.|nn\.|model\.|"
    r"x_train|y_train|#|@[a-z_]+)"
)


def slugify(text: str) -> str:
    clean = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return clean[:64] or "bagian"


def normalize_math_line(line: str) -> str:
    has_math_sym = any(sym in line for sym, _ in MATH_REPLACEMENTS)
    if not has_math_sym:
        return line
    if "$" in line:
        return line
    converted = line
    for sym, latex in MATH_REPLACEMENTS:
        converted = converted.replace(sym, latex)
    # Wrap short standalone formula lines in display math, leaving prose with inline tokens.
    stripped = converted.strip()
    if len(stripped) < 90 and len(re.findall(r"[a-zA-Z]{4,}", stripped)) <= 2:
        escaped = re.sub(r"(?<!\\)%", r"\\%", stripped)
        return f"$$\n{escaped}\n$$"
    return converted


def extract_pdf_to_markdown(pdf_path: Path, module_num: int) -> tuple[str, list[dict]]:
    doc = pymupdf.open(str(pdf_path))
    raw_lines: list[str] = []

    for page in doc:
        blocks = page.get_text("dict").get("blocks", [])
        body_sizes: list[float] = []
        for blk in blocks:
            if blk.get("type") != 0:
                continue
            for ln in blk.get("lines", []):
                for sp in ln.get("spans", []):
                    t = sp.get("text", "").strip()
                    if t:
                        body_sizes.append(round(sp.get("size", 10.0), 1))
        median_size = sorted(body_sizes)[len(body_sizes) // 2] if body_sizes else 10.5

        for blk in blocks:
            if blk.get("type") != 0:
                continue
            for ln in blk.get("lines", []):
                spans = ln.get("spans", [])
                line_text = "".join(sp.get("text", "") for sp in spans).rstrip()
                stripped = line_text.strip()
                if not stripped:
                    raw_lines.append("")
                    continue
                if re.fullmatch(r"\d{1,3}", stripped):
                    continue
                if re.match(r"^(Halaman|Page)\s+\d+", stripped, re.I):
                    continue
                if re.match(r"^Modul\s+\d+\s*(IOAI|Pelatnas|TOKI)?\s*$", stripped, re.I):
                    continue

                max_size = max((sp.get("size", median_size) for sp in spans if sp.get("text", "").strip()), default=median_size)
                is_bold = any(bool(sp.get("flags", 0) & 16) for sp in spans if sp.get("text", "").strip())
                is_mono = any(
                    re.search(r"(mono|courier|consolas|menlo|dejavusansmono)", sp.get("font", ""), re.I)
                    for sp in spans
                    if sp.get("text", "").strip()
                )

                # Detect headings by font scale and numbered chapter prefixes.
                if (
                    len(stripped) <= 90
                    and not is_mono
                    and (
                        max_size >= median_size + 4.0
                        or (max_size >= median_size + 1.8 and (is_bold or re.match(r"^\d+(\.\d+)?\s+[A-Z]", stripped)))
                        or (is_bold and re.match(r"^(Bab\s+\d+|\d+\.\d*\s+[A-Z])", stripped))
                    )
                ):
                    level = "##" if max_size >= median_size + 3.0 or re.match(r"^(Bab\s+\d+|\d+\s+[A-Z])", stripped) else "###"
                    raw_lines.append("")
                    raw_lines.append(f"{level} {stripped}")
                    raw_lines.append("")
                elif is_mono:
                    raw_lines.append(f"__CODE__::{line_text}")
                else:
                    raw_lines.append(line_text)
        raw_lines.append("")

    total_pages = len(doc)
    doc.close()

    # Join hyphenated line wraps and merge consecutive code lines into fenced blocks.
    out_lines: list[str] = []
    code_buf: list[str] = []

    def flush_code():
        nonlocal code_buf
        if not code_buf:
            return
        cleaned_code = [c.replace("__CODE__::", "") for c in code_buf]
        if any(CODE_START_RE.match(c) or "=" in c or "(" in c for c in cleaned_code):
            out_lines.append("```python")
            out_lines.extend(cleaned_code)
            out_lines.append("```")
            out_lines.append("")
        else:
            out_lines.extend(cleaned_code)
        code_buf = []

    for line in raw_lines:
        is_marked_code = line.startswith("__CODE__::")
        plain = line.replace("__CODE__::", "") if is_marked_code else line

        if is_marked_code or (code_buf and (plain.strip() == "" or CODE_START_RE.match(plain) or plain.startswith("    "))):
            code_buf.append(line)
            continue
        if CODE_START_RE.match(plain) and len(plain.strip()) <= 110 and not plain.strip().startswith("#"):
            code_buf.append(line)
            continue

        flush_code()

        if plain.startswith("## ") or plain.startswith("### "):
            out_lines.append(plain)
            continue

        if out_lines and out_lines[-1] and not out_lines[-1].startswith(("#", "```", "$$")):
            if out_lines[-1].endswith("-") and plain and plain[0].islower():
                out_lines[-1] = out_lines[-1][:-1] + plain.strip()
                continue

        if plain.strip():
            # Replace stray em dashes with commas or colons in extracted display prose.
            safe = plain.replace("\u2014", ", ")
            out_lines.append(normalize_math_line(safe))
        else:
            if out_lines and out_lines[-1] != "":
                out_lines.append("")

    flush_code()

    markdown = "\n".join(out_lines)
    markdown = re.sub(r"\n{3,}", "\n\n", markdown).strip()

    # Build deduplicated section TOC from H2 headings.
    sections: list[dict] = []
    seen_slugs: set[str] = set()
    for ln in markdown.splitlines():
        m = re.match(r"^##\s+(.+)$", ln.strip())
        if not m:
            continue
        heading = re.sub(r"\s+", " ", m.group(1)).strip()
        if len(heading) < 3:
            continue
        s = slugify(heading)
        if s in seen_slugs:
            s = f"{s}-{len(seen_slugs) + 1}"
        seen_slugs.add(s)
        sections.append({"slug": s, "title": heading})

    if not sections:
        sections.append({"slug": f"modul-{module_num}-ringkasan", "title": MODULE_TARGETS[module_num]["title"]})

    # Attach page count metadata indirectly through estimate (~3 min per page).
    return markdown, sections, total_pages


def split_chunks(module_num: int, markdown: str, source_url: str) -> list[dict]:
    meta = MODULE_TARGETS[module_num]
    parts = re.split(r"(?m)^##\s+", markdown)
    chunks: list[dict] = []

    for idx, part in enumerate(parts[1:], start=1):
        lines = part.splitlines()
        heading = lines[0].strip() if lines else f"Bagian {idx}"
        body = "\n".join(lines[1:]).strip()
        if len(body) < 80:
            continue
        target_slug = meta["targets"][min(idx - 1, len(meta["targets"]) - 1)]
        # Heuristic keyword override for cleaner mapping to Epoch curriculum slugs.
        low = (heading + " " + body[:300]).lower()
        if any(k in low for k in ["aljabar linear", "matriks", "vektor", "eigen"]):
            target_slug = "linear-algebra-matrices"
        elif any(k in low for k in ["kalkulus", "turunan", "gradien", "optimasi"]):
            target_slug = "multivariate-calculus-gradients"
        elif any(k in low for k in ["probabilitas", "peluang", "statistika", "bayes", "distribusi"]):
            target_slug = "probability-bayes-theorem"
        elif any(k in low for k in ["numpy", "array", "broadcasting"]):
            target_slug = "numpy-broadcasting"
        elif any(k in low for k in ["python", "fungsi", "list", "dict"]):
            target_slug = "python-memory-vectors"
        elif any(k in low for k in ["pra-proses", "imputasi", "pandas", "data"]):
            target_slug = "pandas-data-cleaning"
        elif any(k in low for k in ["evaluasi", "metrik", "akurasi", "precision", "recall", "roc", "validasi"]):
            target_slug = "classification-metrics-precision"
        elif any(k in low for k in ["klaster", "clustering", "k-means", "pohon", "forest", "boosting"]):
            target_slug = "trees-ensembles-clustering"
        elif any(k in low for k in ["regresi", "klasifikasi", "knn", "svm"]):
            target_slug = "classical-ml-linear-logistic"
        elif any(k in low for k in ["backprop", "mlp", "aktivasi", "loss", "perceptron"]):
            target_slug = "neural-networks-backprop"
        elif any(k in low for k in ["deteksi", "yolo", "segmentasi", "unet", "u-net"]):
            target_slug = "object-detection-yolo-unet"
        elif any(k in low for k in ["konvolusi", "cnn", "resnet", "pooling"]):
            target_slug = "cnn-resnet-architectures"
        elif any(k in low for k in ["citra", "gambar", "pixel", "filter"]):
            target_slug = "digital-image-conv2d"
        elif any(k in low for k in ["attention", "transformer", "bert", "gpt"]):
            target_slug = "transformers-self-attention"
        elif any(k in low for k in ["rnn", "lstm", "gru", "sekuens"]):
            target_slug = "rnn-lstm-sequences"
        elif any(k in low for k in ["token", "tf-idf", "tfidf", "bow", "embedding", "word2vec"]):
            target_slug = "text-tfidf-word-embeddings"

        excerpt = body[:2200].strip()
        if len(body) > 2200:
            excerpt += "\n\n*(Baca selengkapnya di Modul Resmi IOAI.)*"

        chunks.append(
            {
                "id": f"ioai-m{module_num}-c{idx}",
                "moduleId": f"modul-{module_num}",
                "moduleTitle": meta["title"],
                "sectionSlug": slugify(heading),
                "heading": heading,
                "excerptMarkdown": excerpt,
                "targetCurriculumModuleId": target_slug,
                "targetRoadmapNodeId": meta["roadmapNodes"][min(idx - 1, len(meta["roadmapNodes"]) - 1)],
                "sourcePdfUrl": source_url,
            }
        )
    return chunks


def fetch_pdf_urls() -> list[tuple[int, str]]:
    res = requests.get(MATERI_URL, timeout=20)
    res.raise_for_status()
    soup = BeautifulSoup(res.text, "html.parser")
    found: dict[int, str] = {}
    for a in soup.find_all("a", href=True):
        href = a["href"].strip()
        if not href.lower().endswith(".pdf"):
            continue
        full_url = urljoin(MATERI_URL, href)
        if "ioai.toki.id" not in full_url:
            continue
        m = re.search(r"Modul_([1-5])_", href, re.I)
        if m:
            found[int(m.group(1))] = full_url
    return sorted(found.items(), key=lambda kv: kv[0])


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    MODULES_DIR.mkdir(parents=True, exist_ok=True)
    tmp_dir = Path(tempfile.mkdtemp(prefix="epoch-ioai-pdfs-"))

    modules_data: list[dict] = []
    all_chunks: list[dict] = []

    try:
        pdf_links = fetch_pdf_urls()
        print(f"Found {len(pdf_links)} official IA TOKI PDF modules.")
        for mod_num, pdf_url in pdf_links:
            pdf_file = tmp_dir / f"modul-{mod_num}.pdf"
            print(f"Downloading Modul {mod_num}: {pdf_url}")
            r = requests.get(pdf_url, timeout=60)
            r.raise_for_status()
            pdf_file.write_bytes(r.content)

            markdown, sections, page_count = extract_pdf_to_markdown(pdf_file, mod_num)
            meta = MODULE_TARGETS[mod_num]
            est_minutes = max(15, round(len(markdown.split()) / 190))

            frontmatter_sections = "\n".join(
                f'  - slug: "{s["slug"]}"\n    title: "{s["title"].replace(chr(34), chr(39))}"'
                for s in sections[:40]
            )
            frontmatter = (
                "---\n"
                f'moduleId: "modul-{mod_num}"\n'
                f'title: "{meta["title"]}"\n'
                f'stage: "{meta["stage"]}"\n'
                'authors: "Tim Pembina IOAI Indonesia"\n'
                'language: "id"\n'
                f"estimatedMinutes: {est_minutes}\n"
                f"pageCount: {page_count}\n"
                f'sourcePdfUrl: "{pdf_url}"\n'
                "sections:\n"
                f"{frontmatter_sections}\n"
                "---\n\n"
            )
            md_path = MODULES_DIR / f"modul-{mod_num}.md"
            md_path.write_text(frontmatter + markdown + "\n", encoding="utf-8")

            modules_data.append(
                {
                    "moduleId": f"modul-{mod_num}",
                    "moduleNumber": mod_num,
                    "title": meta["title"],
                    "stage": meta["stage"],
                    "authors": "Tim Pembina IOAI Indonesia",
                    "language": "id",
                    "estimatedMinutes": est_minutes,
                    "pageCount": page_count,
                    "sourcePdfUrl": pdf_url,
                    "sections": sections[:40],
                    "targetCurriculumSlugs": meta["targets"],
                    "contentMarkdown": markdown,
                }
            )
            chunks = split_chunks(mod_num, markdown, pdf_url)
            all_chunks.extend(chunks)
            print(f"  -> Extracted {page_count} pages, {len(markdown)} chars, {len(sections)} headings, {len(chunks)} chunks")

        (OUT_DIR / "modules-data.json").write_text(
            json.dumps(modules_data, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        (OUT_DIR / "module-chunks.json").write_text(
            json.dumps(all_chunks, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        print(f"Saved {len(modules_data)} modules and {len(all_chunks)} chunks to {OUT_DIR}")
    finally:
        # Remove raw temporary PDFs so nothing heavy remains on disk.
        shutil.rmtree(tmp_dir, ignore_errors=True)
        print(f"Cleaned temporary directory: {tmp_dir}")


if __name__ == "__main__":
    main()
