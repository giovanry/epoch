import json
import re
import shutil
import tempfile
from pathlib import Path
from urllib.parse import urljoin

import pymupdf
import requests
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[2]
CONTENT_DIR = ROOT / "content" / "ioai"
DATA_OUT_DIR = ROOT / "frontend" / "src" / "data" / "ioai"
MATERI_URL = "https://ioai.toki.id/materi.html"

MODULE_CONFIG = {
    1: {
        "stage": "Tahap 1",
        "title": "Modul 1: Materi Dasar Artificial Intelligence",
        "description": "Pengenalan Machine Learning, fondasi matematika (aljabar linear dan kalkulus), statistika & peluang, serta pengantar Python dan NumPy.",
        "targets": [
            "python-memory-vectors",
            "linear-algebra-matrices",
            "probability-bayes-theorem",
            "numpy-broadcasting",
        ],
        "roadmapNodes": ["python-core", "math-linalg", "math-prob", "data-numpy"],
    },
    2: {
        "stage": "Tahap 2",
        "title": "Modul 2: Pengenalan Machine Learning",
        "description": "Alur data science, praproses data, klasifikasi, regresi, clustering, metode pelatihan, dan studi kasus pemodelan klasik.",
        "targets": [
            "pandas-data-cleaning",
            "classical-ml-linear-logistic",
            "trees-ensembles-clustering",
            "classification-metrics-precision",
        ],
        "roadmapNodes": ["data-fe", "ml-classical", "ml-supervised", "ml-evaluation"],
    },
    3: {
        "stage": "Tahap 3",
        "title": "Modul 3: Pengenalan Deep Learning",
        "description": "Perceptron, fungsi aktivasi, MLP dan backpropagation, perkembangan deep learning modern, arsitektur dasar, dan studi kasus.",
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
        "title": "Modul 4: Pengenalan Computer Vision",
        "description": "Pengolahan citra digital, klasifikasi citra, deteksi objek, segmentasi citra, dan topik lanjut computer vision.",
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
        "description": "Representasi teks dan prapemrosesan, klasifikasi teks, word embedding, RNN/LSTM, hingga arsitektur Transformer modern.",
        "targets": [
            "text-tfidf-word-embeddings",
            "rnn-lstm-sequences",
            "transformers-self-attention",
        ],
        "roadmapNodes": ["nlp-vectorization", "nlp-embeddings", "nlp-transformer"],
    },
}

UNICODE_TO_ASCII_MATH = {
    "\u2211": r"\sum ",
    "\u220f": r"\prod ",
    "\u222b": r"\int ",
    "\u2207": r"\nabla ",
    "\u2202": r"\partial ",
    "\u221e": r"\infty",
    "\u2264": r"\le ",
    "\u2265": r"\ge ",
    "\u2260": r"\ne ",
    "\u2248": r"\approx ",
    "\u2208": r"\in ",
    "\u2209": r"\notin ",
    "\u211d": r"\mathbb{R}",
    "\u2115": r"\mathbb{N}",
    "\u2124": r"\mathbb{Z}",
    "\u03b1": r"\alpha",
    "\u03b2": r"\beta",
    "\u03b3": r"\gamma",
    "\u03b4": r"\delta",
    "\u03b5": r"\epsilon",
    "\u03b7": r"\eta",
    "\u03b8": r"\theta",
    "\u03bb": r"\lambda",
    "\u03bc": r"\mu",
    "\u03c3": r"\sigma",
    "\u03c0": r"\pi",
    "\u03c4": r"\tau",
    "\u03c6": r"\phi",
    "\u03c9": r"\omega",
    "\u2192": r"\to ",
    "\u21d2": r"\Rightarrow ",
    "\u00d7": r"\times ",
    "\u00b7": r"\cdot ",
    "\u221a": r"\sqrt{}",
    "\u2032": "'",
    "\u00b5": r"\mu",
    "\u00af": "",
    "\u2212": "-",
    "\u2013": "-",
    "\u2014": ", ",
    "\u2018": "'",
    "\u2019": "'",
    "\u201c": '"',
    "\u201d": '"',
    "\u00a0": " ",
    "\ufb01": "fi",
    "\ufb02": "fl",
    "\ufb00": "ff",
    "\ufb03": "ffi",
    "\ufb04": "ffl",
    "\ufffd": "",
}

CODE_HINT_RE = re.compile(
    r"^\s*(import |from \w+ import |def |class |for .+ in |while |if |elif |else:|"
    r"return |print\(|assert |np\.|pd\.|torch\.|sklearn\.|plt\.|nn\.|model\.|"
    r"sns\.|tf\.|@[a-z_]+|>>> )"
)

CALLOUT_RE = re.compile(
    r"^(Definisi|Contoh|Catatan|Latihan|Teorema|Rumus|Ringkasan|Tips|Peringatan)(\s+[\w\s\d\.]{0,36})?:\s*(.+)$",
    re.I,
)

ROMAN_ONLY_RE = re.compile(r"^(I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII)$")
PAGE_NUM_ONLY_RE = re.compile(r"^\d{1,3}$")
DOT_LEADER_RE = re.compile(r"(\.\s*){4,}")
MULTI_SUB_RE = re.compile(r"^(\d+\.\d+(?:\.\d+)?)\s+(.*?)\s+(\d+\.\d+(?:\.\d+)?)\s+(.+)$")


def slugify(text: str) -> str:
    clean = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return clean[:52] or "bab"


def normalize_unicode(text: str) -> str:
    for src, dst in UNICODE_TO_ASCII_MATH.items():
        text = text.replace(src, dst)
    # Remove any stray control chars except newline and tab.
    return re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", text)


def escape_markdown_cell(val) -> str:
    if val is None:
        return ""
    s = normalize_unicode(str(val))
    s = re.sub(r"\s+", " ", s).strip()
    return s.replace("|", "\\|").replace("$", "")


def table_to_markdown(rows: list[list]) -> str:
    if not rows or len(rows) < 2:
        return ""
    col_count = max(len(r) for r in rows)
    if col_count < 2:
        return ""
    norm_rows = [
        [escape_markdown_cell(r[c] if c < len(r) else "") for c in range(col_count)]
        for r in rows
    ]
    header = norm_rows[0]
    if not any(header):
        return ""
    lines = [
        "| " + " | ".join(c or "Kolom" for c in header) + " |",
        "| " + " | ".join("---" for _ in range(col_count)) + " |",
    ]
    for r in norm_rows[1:]:
        if not any(r):
            continue
        lines.append("| " + " | ".join(r) + " |")
    return "\n".join(lines) if len(lines) >= 3 else ""


def is_noise_line(text: str, chapter_title: str) -> bool:
    s = text.strip()
    if not s:
        return False
    if DOT_LEADER_RE.search(s):
        return True
    if re.search(r"\bdaftar isi\b", s, re.I):
        return True
    if ROMAN_ONLY_RE.match(s) or PAGE_NUM_ONLY_RE.match(s):
        return True
    if re.match(r"^(bab\s+\d+\.?|modul\s+pelatnas\s+ioai\s+indonesia)$", s, re.I):
        return True
    if re.match(r"^(modul\s+\d+\s*:.*ioai|sc\.ioai\.id@gmail\.com|tim pembina ioai indonesia|juli 2025|penyusun)$", s, re.I):
        return True
    if re.match(r"^(halaman|page)\s+\d+", s, re.I):
        return True
    if chapter_title and s.lower() == chapter_title.lower():
        return True
    if re.match(r"^bab\s+\d+\.\s+.+", s, re.I) and len(s) < 75:
        return True
    if re.match(r"^\d+\.\d+\.\s+[A-Z][\w\s:\-\(\)]{2,60}$", s):
        return True
    return False


def build_chapters_from_toc(doc: pymupdf.Document) -> list[dict]:
    toc = doc.get_toc()
    total_pages = len(doc)
    bib_page = total_pages + 1
    for lvl, title, page in toc:
        if lvl == 1 and re.search(r"(bibliografi|analytic index|daftar pustaka|indeks)", title, re.I):
            bib_page = min(bib_page, page)

    raw_chapters = []
    for lvl, title, page in toc:
        if page >= bib_page:
            continue
        if lvl == 1 and re.match(r"pengantar", title, re.I):
            raw_chapters.append({"title": title.strip(), "start": page, "subheadings": [], "is_intro": True})
        elif lvl == 2:
            raw_chapters.append({"title": title.strip(), "start": page, "subheadings": [], "is_intro": False})
        elif lvl in (3, 4) and raw_chapters:
            raw_chapters[-1]["subheadings"].append({"level": lvl, "title": title.strip(), "page": page})

    chapters = []
    for idx, ch in enumerate(raw_chapters):
        end_page = raw_chapters[idx + 1]["start"] - 1 if idx + 1 < len(raw_chapters) else bib_page - 1
        # Keep at least the chapter start page even when two short chapters share a boundary.
        if end_page < ch["start"]:
            end_page = ch["start"]
        chapters.append(
            {
                "order": idx,
                "number": 0 if ch["is_intro"] else idx,
                "slug": f"{idx:02d}-{slugify(ch['title'])}",
                "title": ch["title"],
                "startPage": ch["start"],
                "endPage": min(end_page, bib_page - 1),
                "subheadings": ch["subheadings"],
                "isIntro": ch["is_intro"],
            }
        )
    return chapters


def normalize_heading_title(raw: str) -> str:
    s = normalize_unicode(raw)
    s = re.sub(r"\s+", " ", s).strip()
    return s.rstrip(".")


def compute_relative_indent(x0: float, base_x0: float, step_pt: float = 14.0) -> int:
    """Estimate 4-space indentation depth from PDF span x0 coordinate."""
    delta = max(0.0, x0 - base_x0)
    levels = int(round(delta / step_pt))
    return levels * 4


def is_likely_prose_or_url(text: str) -> bool:
    """Reject inline URLs or Indonesian prose fragments mistakenly tagged monospace."""
    s = text.strip()
    if re.search(r"https?://|www\.", s):
        return True
    if re.match(r"^[a-zA-Z0-9_.()\[\]]+\.$", s):
        return True
    return False


def sanitize_math_tokens(line: str) -> str:
    # Ensure inline/display `$` never breaks markdown lint outside code blocks.
    raw_count = line.count("$")
    if raw_count == 0:
        return line
    if line.strip().startswith("$$"):
        return line
    if raw_count % 2 != 0:
        return line.replace("$", "")
    return line


def extract_chapter_markdown(doc: pymupdf.Document, chapter: dict, module_num: int) -> str:
    toc_headings = {}
    for sh in chapter["subheadings"]:
        clean = normalize_heading_title(sh["title"])
        norm_key = re.sub(r"[^a-z0-9]", "", clean.lower())
        if len(norm_key) >= 4:
            toc_headings[norm_key] = ("##" if sh["level"] == 3 else "###", clean)

    heading_title = (
        chapter["title"]
        if chapter["isIntro"]
        else f"Bab {chapter['number']}: {chapter['title']}"
    )

    body_items: list[tuple[str, str]] = []
    # Collect items as ("heading", md) | ("table", md) | ("code", line) | ("text", line) | ("blank", "")

    for pnum in range(chapter["startPage"] - 1, chapter["endPage"]):
        if pnum < 0 or pnum >= len(doc):
            continue
        page = doc[pnum]
        page_h = page.rect.height

        # Extract genuine tables first and skip overlapping raw text spans.
        table_rects = []
        try:
            tabs = page.find_tables()
            for tbl in tabs.tables:
                md_tbl = table_to_markdown(tbl.extract())
                if md_tbl:
                    table_rects.append(pymupdf.Rect(tbl.bbox))
                    body_items.append(("table", md_tbl))
        except Exception:
            pass

        blocks = page.get_text("dict").get("blocks", [])
        for blk in blocks:
            if blk.get("type") != 0:
                continue
            bx0, by0, bx1, by1 = blk.get("bbox", (0, 0, 0, 0))
            if by0 < 46 or by1 > page_h - 42:
                continue
            blk_rect = pymupdf.Rect(bx0, by0, bx1, by1)
            if any(blk_rect.intersects(tr) for tr in table_rects):
                continue

            block_mono_xs = [
                ln.get("bbox", (bx0, 0, 0, 0))[0]
                for ln in blk.get("lines", [])
                if any(
                    re.search(r"(mono|courier|cmtt|consolas|menlo|inconsolata)", sp.get("font", ""), re.I)
                    for sp in ln.get("spans", [])
                    if sp.get("text", "").strip()
                )
            ]
            block_base_x = min(block_mono_xs, default=bx0)

            for ln in blk.get("lines", []):
                spans = ln.get("spans", [])
                raw_line = "".join(sp.get("text", "") for sp in spans)
                clean_line = normalize_unicode(raw_line).rstrip()
                stripped = clean_line.strip()
                if not stripped:
                    body_items.append(("blank", ""))
                    continue

                if is_noise_line(stripped, chapter["title"]):
                    continue

                is_mono = any(
                    re.search(r"(mono|courier|cmtt|consolas|menlo|inconsolata)", sp.get("font", ""), re.I)
                    for sp in spans
                    if sp.get("text", "").strip()
                )
                is_bold = any(bool(sp.get("flags", 0) & 16) for sp in spans if sp.get("text", "").strip())

                # Match numbered subheadings against TOC bookmarks or bold numbered patterns.
                norm_key = re.sub(r"[^a-z0-9]", "", stripped.lower())
                if norm_key in toc_headings and len(stripped) <= 95:
                    lvl_md, title_md = toc_headings[norm_key]
                    body_items.append(("heading", f"{lvl_md} {title_md}"))
                    continue

                # Split accidental two-subheading lines before emitting headings.
                multi_m = MULTI_SUB_RE.match(stripped)
                if multi_m and is_bold and len(stripped) < 110:
                    body_items.append(("heading", f"## {multi_m.group(1)} {multi_m.group(2).strip()}"))
                    body_items.append(("heading", f"### {multi_m.group(3)} {multi_m.group(4).strip()}"))
                    continue

                if is_bold and re.match(r"^\d+\.\d+\s+[A-Z]", stripped) and len(stripped) <= 90:
                    body_items.append(("heading", f"## {stripped}"))
                    continue
                if is_bold and re.match(r"^\d+\.\d+\.\d+\s+[A-Z]", stripped) and len(stripped) <= 90:
                    body_items.append(("heading", f"### {stripped}"))
                    continue

                if (is_mono and not is_likely_prose_or_url(stripped)) or (CODE_HINT_RE.match(stripped) and not stripped.endswith(".")):
                    ln_x0 = ln.get("bbox", (block_base_x, 0, 0, 0))[0]
                    indent_spaces = compute_relative_indent(ln_x0, block_base_x) if is_mono else 0
                    body_items.append(("code", (" " * indent_spaces) + stripped))
                elif re.match(r"^#\s+", stripped):
                    body_items.append(("code", clean_line))
                else:
                    body_items.append(("text", stripped))
        body_items.append(("blank", ""))

    # Flow paragraphs smoothly, isolate code fences, tables, headings, and callouts.
    out: list[str] = [f"# {heading_title}", ""]
    para_buf: list[str] = []
    code_buf: list[str] = []

    def flush_para():
        nonlocal para_buf
        if not para_buf:
            return
        merged = ""
        for piece in para_buf:
            if not merged:
                merged = piece
            elif merged.endswith("-") and piece and piece[0].islower():
                merged = merged[:-1] + piece
            else:
                merged += " " + piece
        merged = re.sub(r"\s+", " ", merged).strip()
        if not merged or is_noise_line(merged, chapter["title"]):
            para_buf = []
            return
        merged = sanitize_math_tokens(merged)
        cm = CALLOUT_RE.match(merged)
        if cm:
            label = f"{cm.group(1)}{cm.group(2) or ''}".strip()
            out.append(f"> **{label}:** {cm.group(3).strip()}")
        elif re.match(r"^([-•*]|\d+\.)\s+", merged):
            cleaned_bullet = re.sub(r"^•\s*", "- ", merged)
            out.append(cleaned_bullet)
        else:
            out.append(merged)
        out.append("")
        para_buf = []

    def flush_code():
        nonlocal code_buf
        if not code_buf:
            return
        # Trim leading/trailing empty lines inside fenced code.
        while code_buf and not code_buf[0].strip():
            code_buf.pop(0)
        while code_buf and not code_buf[-1].strip():
            code_buf.pop()
        if code_buf:
            # Normalize minimum indent to zero.
            non_empty = [c for c in code_buf if c.strip()]
            min_indent = min((len(c) - len(c.lstrip(" ")) for c in non_empty), default=0)
            out.append("```python")
            for c in code_buf:
                out.append(c[min_indent:] if len(c) >= min_indent else c)
            out.append("```")
            out.append("")
        code_buf = []

    for kind, content in body_items:
        if kind == "code":
            flush_para()
            code_buf.append(content)
            continue
        if kind == "blank":
            if code_buf:
                code_buf.append("")
            else:
                flush_para()
            continue

        flush_code()
        if kind == "heading":
            flush_para()
            # Ensure standalone heading never starts with raw "Daftar Isi" or two sub numbers.
            if re.search(r"\bdaftar isi\b", content, re.I):
                continue
            out.append(content)
            out.append("")
        elif kind == "table":
            flush_para()
            out.append(content)
            out.append("")
        elif kind == "text":
            if re.match(r"^(•|-|\*|\d+\.)\s+", content):
                flush_para()
                para_buf.append(re.sub(r"^•\s*", "- ", content))
            else:
                para_buf.append(content)

    flush_code()
    flush_para()

    md = "\n".join(out)
    md = re.sub(r"\n{3,}", "\n\n", md).strip() + "\n"
    # Final guard against stray lone replacement characters or empty trailing fences.
    md = md.replace("\uFFFD", "")
    return md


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
    if CONTENT_DIR.exists():
        shutil.rmtree(CONTENT_DIR)
    CONTENT_DIR.mkdir(parents=True, exist_ok=True)
    DATA_OUT_DIR.mkdir(parents=True, exist_ok=True)

    # Remove old monolithic raw dumps inside frontend/src/data/ioai/.
    old_modules_dir = DATA_OUT_DIR / "modules"
    if old_modules_dir.exists():
        shutil.rmtree(old_modules_dir)
    old_monolith = DATA_OUT_DIR / "modules-data.json"
    if old_monolith.exists():
        old_monolith.unlink()

    tmp_dir = Path(tempfile.mkdtemp(prefix="epoch-ioai-refactor-"))
    bundle_modules = []
    all_chunks = []

    try:
        pdf_links = fetch_pdf_urls()
        print(f"Found {len(pdf_links)} official IA TOKI PDF modules.")

        for mod_num, pdf_url in pdf_links:
            pdf_file = tmp_dir / f"modul-{mod_num}.pdf"
            print(f"Extracting Modul {mod_num} from {pdf_url}...")
            r = requests.get(pdf_url, timeout=60)
            r.raise_for_status()
            pdf_file.write_bytes(r.content)

            doc = pymupdf.open(str(pdf_file))
            chapters_meta = build_chapters_from_toc(doc)
            mod_dir = CONTENT_DIR / f"modul-{mod_num}"
            mod_dir.mkdir(parents=True, exist_ok=True)

            cfg = MODULE_CONFIG[mod_num]
            chapter_entries = []

            for ch in chapters_meta:
                md = extract_chapter_markdown(doc, ch, mod_num)
                est_min = max(4, round(len(md.split()) / 190))

                frontmatter = (
                    "---\n"
                    f'moduleId: "modul-{mod_num}"\n'
                    f'chapterSlug: "{ch["slug"]}"\n'
                    f'chapterNumber: {ch["number"]}\n'
                    f'title: "{ch["title"].replace(chr(34), chr(39))}"\n'
                    'authors: "Tim Pembina IOAI Indonesia"\n'
                    'edition: "Juli 2025"\n'
                    'language: "id"\n'
                    f"estimatedMinutes: {est_min}\n"
                    f'sourcePdfUrl: "{pdf_url}"\n'
                    "---\n\n"
                )
                file_path = mod_dir / f"{ch['slug']}.md"
                file_path.write_text(frontmatter + md, encoding="utf-8")

                # Collect H2/H3 headings for TOC metadata and curriculum chunks.
                headings = []
                for ln in md.splitlines():
                    hm = re.match(r"^(#{2,3})\s+(.+)$", ln)
                    if hm:
                        headings.append(
                            {
                                "level": len(hm.group(1)),
                                "slug": slugify(hm.group(2)),
                                "title": hm.group(2).strip(),
                            }
                        )

                chapter_entries.append(
                    {
                        "slug": ch["slug"],
                        "chapterNumber": ch["number"],
                        "title": ch["title"],
                        "estimatedMinutes": est_min,
                        "headings": headings[:40],
                        "file": f"{ch['slug']}.md",
                        "contentMarkdown": md,
                    }
                )

                if not ch["isIntro"]:
                    body_excerpt = re.sub(r"^#\s+.+\n+", "", md).strip()
                    target_slug = cfg["targets"][min(max(0, ch["number"] - 1), len(cfg["targets"]) - 1)]
                    low = (ch["title"] + " " + body_excerpt[:300]).lower()
                    if "matematika" in low or "aljabar" in low:
                        target_slug = "linear-algebra-matrices"
                    elif "statistika" in low or "peluang" in low:
                        target_slug = "probability-bayes-theorem"
                    elif "python" in low or "numpy" in low:
                        target_slug = "python-memory-vectors"
                    elif "praproses" in low:
                        target_slug = "pandas-data-cleaning"
                    elif "klasifikasi" in low and mod_num == 2:
                        target_slug = "classical-ml-linear-logistic"
                    elif "regresi" in low:
                        target_slug = "loss-functions-regularization"
                    elif "clustering" in low:
                        target_slug = "kmeans-silhouette-clustering"
                    elif "aktivasi" in low or "neural network" in low:
                        target_slug = "perceptron-non-linear-activations"
                    elif "backpropagation" in low or "mlp" in low:
                        target_slug = "neural-networks-backprop"
                    elif "citra digital" in low:
                        target_slug = "digital-image-conv2d"
                    elif "klasifikasi citra" in low:
                        target_slug = "cnn-resnet-architectures"
                    elif "deteksi" in low or "segmentasi" in low:
                        target_slug = "object-detection-yolo-unet"
                    elif "word embedding" in low or "representasi teks" in low:
                        target_slug = "text-tfidf-word-embeddings"
                    elif "rnn" in low or "lstm" in low:
                        target_slug = "rnn-lstm-sequences"
                    elif "transformer" in low:
                        target_slug = "transformers-self-attention"

                    all_chunks.append(
                        {
                            "id": f"ioai-m{mod_num}-{ch['slug']}",
                            "moduleId": f"modul-{mod_num}",
                            "chapterSlug": ch["slug"],
                            "moduleTitle": cfg["title"],
                            "sectionSlug": ch["slug"],
                            "heading": ch["title"],
                            "excerptMarkdown": body_excerpt[:1600].strip(),
                            "targetCurriculumModuleId": target_slug,
                            "targetRoadmapNodeId": cfg["roadmapNodes"][0],
                            "sourcePdfUrl": pdf_url,
                        }
                    )

            doc.close()

            meta_json = {
                "moduleId": f"modul-{mod_num}",
                "moduleNumber": mod_num,
                "title": cfg["title"],
                "stage": cfg["stage"],
                "authors": "Tim Pembina IOAI Indonesia",
                "edition": "Juli 2025",
                "description": cfg["description"],
                "sourcePdfUrl": pdf_url,
                "chapters": [
                    {k: v for k, v in e.items() if k != "contentMarkdown"}
                    for e in chapter_entries
                ],
            }
            (mod_dir / "meta.json").write_text(
                json.dumps(meta_json, ensure_ascii=False, indent=2), encoding="utf-8"
            )

            bundle_modules.append({**meta_json, "chapters": chapter_entries})
            print(f"  -> Wrote {len(chapter_entries)} chapters into content/ioai/modul-{mod_num}/")

        (DATA_OUT_DIR / "chapters-data.json").write_text(
            json.dumps(bundle_modules, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        (DATA_OUT_DIR / "module-chunks.json").write_text(
            json.dumps(all_chunks, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        print(f"Done. Generated {len(bundle_modules)} modules and {len(all_chunks)} chunks.")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)
        print(f"Cleaned temporary directory: {tmp_dir}")


if __name__ == "__main__":
    main()
