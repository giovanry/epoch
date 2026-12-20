import ast
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
CONTENT_DIR = ROOT / "content" / "ioai"

SPACED_TOKEN_FIXES = [
    (re.compile(r"\bs e l f\b"), "self"),
    (re.compile(r"\bd e f\b"), "def"),
    (re.compile(r"\bm u l t i p l i e r\b"), "multiplier"),
    (re.compile(r"\bt o t a l\b"), "total"),
    (re.compile(r"\bl i s t\b"), "list"),
    (re.compile(r"\bi f\b"), "if"),
    (re.compile(r"\be l s e\b"), "else"),
    (re.compile(r"\bf o r\b"), "for"),
    (re.compile(r"\br e t u r n\b"), "return"),
    (re.compile(r"\bc l a s s\b"), "class"),
    (re.compile(r"\bi m p o r t\b"), "import"),
    (re.compile(r"\bf r o m\b"), "from"),
    (re.compile(r"\bT r u e\b"), "True"),
    (re.compile(r"\bF a l s e\b"), "False"),
    (re.compile(r"\bN o n e\b"), "None"),
    (re.compile(r"\bp r i n t\b"), "print"),
    (re.compile(r"\br a n g e\b"), "range"),
    (re.compile(r"\by i e l d\b"), "yield"),
    (re.compile(r"\bw i t h\b"), "with"),
    (re.compile(r"\bw h i l e\b"), "while"),
]

BLOCK_HEADER_RE = re.compile(
    r"^(?:async\s+)?(class|def|if|elif|else|for|while|with|try|except|finally|match|case)\b.*:\s*(?:#.*)?$"
)
DEDENT_SIBLING_RE = re.compile(r"^(elif|else|except|finally|case)\b")
INLINE_COMMENT_RE = re.compile(r"^#\s*\[0\.\s*$")


def clean_pdf_code_chars(text: str) -> str:
    text = (
        text.replace("\u2217", "*")
        .replace("\u2212", "-")
        .replace("\u00d7", "*")
        .replace("\u2423", " ")
        .replace("\u201c", '"')
        .replace("\u201d", '"')
        .replace("\u2018", "'")
        .replace("\u2019", "'")
        .replace("\u00a0", " ")
    )
    for pat, repl in SPACED_TOKEN_FIXES:
        text = pat.sub(repl, text)
    # Fix spaces around dots between identifiers: "nn . Module" -> "nn.Module", not numbers like "0. 25"
    text = re.sub(r"([A-Za-z_])\s+\.\s+([A-Za-z_])", r"\1.\2", text)
    text = re.sub(r"([A-Za-z_])\s+\.([A-Za-z_])", r"\1.\2", text)
    text = re.sub(r"([A-Za-z_])\.\s+([A-Za-z_])", r"\1.\2", text)
    text = re.sub(r"\*\*+\s+", "**", text)
    text = re.sub(r"\s+\*\*\s+", "**", text)
    return text


def is_obviously_prose_line(line: str) -> bool:
    s = line.strip()
    if not s:
        return False
    if s.startswith("#") or s.startswith("@"):
        return False
    if re.search(r"https?://|www\.", s) and not re.search(r"['\"=]", s):
        return True
    if r"\to" in s or r"\rightarrow" in s or r"\Rightarrow" in s:
        return True
    if re.match(r"^(Contoh(?:\s+Implementasi|\s+tools|\s+untuk|:)?|Implementasi\s+(?:dengan|Menggunakan)|Catatan:|Tersedia\s+juga|Untuk\s+data|Semua\s+fitur|Outlier\s+dapat|Salah\s+satu|Menggunakan|Secara\s+default|Nilai\s+(?:macro|weighted)|Kelas\s+\d|Optimizer\s+seperti|Library\s+populer:|Akurasi\s+pada|File\s+data\.yaml|Model\s+akan|Pixel\s+(?:RGB|intensitas)|Artinya:|Inggris\)|MaxPool1:|^\^ dan \$|Berikut\s+contoh)\b", s, re.I) and "=" not in s:
        return True
    if s in (
        "train/test split",
        "print().",
        "parameter freeze=True.",
        "tersedia di torchvision.datasets.",
        "atau regex.",
        "TfidfVectorizer.",
        "imdb-dataset-of-50k-movie-reviews",
        "for",
    ):
        return True
    if re.match(r"^(//[\w./\-?=&#%]+/?|[a-z0-9_]+/(?:[a-z0-9_]+/)+)$", s):
        return True
    if re.match(r"^\(.*\)\s+untuk\s+[A-Za-z]+\.?$", s):
        return True
    if re.match(r'^"[^"]+"\s+by\s+', s):
        return True
    if re.match(r"^[a-z_]+(?:\([^)]*\))?:\s+[a-zA-Z]", s) and not s.startswith(("def ", "class ", "if ", "for ", "else:", "elif ", "except:", "try:", "finally:", "return ")):
        return True
    if re.match(r"^[a-z_]+=[a-z0-9]+:\s+", s):
        return True
    if re.search(r"\bartinya\b|\bdigunakan untuk\b|\bmenghasilkan\b|\bmenunjukkan\b|\bmemberikan\b|\bmenggabungkan\b|\bmengecek\b|\bmengembalikan\b|\bmenyediakan\b|\bmenjelaskan\b|\bterdiri dari\b|\btersedia di\b|\bsecara otomatis\b", s) and not s.startswith(("print(", "def ", "class ", "#")):
        return True
    # Indonesian prose sentence markers without Python assignment/defs/calls
    prose_words = len(
        re.findall(
            r"\b(adalah|merupakan|menggunakan|seperti|untuk|dengan|yang|atau|dapat|akan|pada|dari|dalam|sehingga|sebagai|tersebut|berikut|yaitu|antara|lebih|sangat|karena|harus|bisa|tidak|jika|ketika|saat|contohnya|biasanya|misalnya)\b",
            s,
            re.I,
        )
    )
    if prose_words >= 2 and not s.startswith(("print(", "def ", "class ", "if ", "for ", "while ", "import ", "from ", "return ")):
        if "=" not in s and ":" not in s:
            return True
        if (s.endswith(".") or s.endswith("-")) and "=" not in s:
            return True
    if re.match(r"^[a-z\-]+\.$", s):
        return True
    if re.match(r"^[a-z]{1,6}-\s*$", s):
        return True
    if re.match(r"^[A-Z][a-z]+(\s+[a-z0-9(),.\-]+)+\.?$", s) and not re.search(r"[=_\[\]{}()]", s):
        return True
    if re.match(r"^(Dari|Gunakan|Buat\s+fungsi|Pustaka|Pada\s+kode|sebelumnya,|fikasikan|menggunakan|enumerate\(\)|pustaka|perlu\s+mengunduh|secara\s+kompleks|nambahkan\s+loop|the\s+students)\b", s) and "=" not in s:
        return True
    return False


def is_console_output_block(lines: list[str]) -> bool:
    non_empty = [ln.strip() for ln in lines if ln.strip()]
    if not non_empty:
        return False
    joined = "\n".join(non_empty)
    if any(tok in joined for tok in ("precision", "recall", "f1-score", "macro avg", "weighted avg", "Accuracy:")):
        if "def " not in joined and "import " not in joined:
            return True
    if all(re.match(r"^(Epoch|Layer|Step|Loss|Acc|Val|Input|Output|accuracy|macro avg|weighted avg|\d+(\.\d+)?)\b", ln) for ln in non_empty):
        return True
    return False


def is_shell_command_block(lines: list[str]) -> bool:
    non_empty = [ln.strip() for ln in lines if ln.strip() and not ln.strip().startswith("#")]
    if not non_empty:
        return False
    return all(
        (
            re.match(r"^(?:\$\s*|!)?(pip|pip3|conda|python3?|git|curl|wget|tar|unzip|cd|ls|mkdir|apt|uv)\b", ln)
            and "=" not in ln
        )
        or re.match(r"^https?://\S+$", ln)
        for ln in non_empty
    )


def paren_balance_delta(line: str) -> int:
    # Strip string contents and comments roughly before counting brackets
    cleaned = re.sub(r"(['\"])(?:\\.|(?!\1).)*\1", "''", line)
    cleaned = cleaned.split("#", 1)[0]
    opens = cleaned.count("(") + cleaned.count("[") + cleaned.count("{")
    closes = cleaned.count(")") + cleaned.count("]") + cleaned.count("}")
    return opens - closes


def reconstruct_indentation(raw_lines: list[str]) -> list[str]:
    """Reconstruct semantic 4-space Python indentation using block headers + AST verification."""
    # Pre-clean broken multi-line array comments, multi-line imports, and split string literals
    merged_lines: list[str] = []
    i = 0
    while i < len(raw_lines):
        cur = clean_pdf_code_chars(raw_lines[i]).strip()
        # Inline section caption mid-block -> comment
        if re.match(r"^(Implementasi\s+(?:dengan|Menggunakan)\s+\S+|Contoh\s+Implementasi.*)$", cur) and "=" not in cur:
            merged_lines.append(f"# {cur}")
            i += 1
            continue
        # Broken numpy array comment across lines
        if cur.startswith("#") and cur.count("[") > cur.count("]"):
            combined = cur
            j = i + 1
            while j < len(raw_lines) and combined.count("[") > combined.count("]"):
                combined += " " + clean_pdf_code_chars(raw_lines[j]).strip()
                j += 1
            merged_lines.append(combined)
            i = j
            continue
        # Broken multi-line `from ... import a,` or `import ... as`
        if (cur.startswith(("from ", "import ")) and (cur.endswith(",") or cur.endswith(" as"))) and i + 1 < len(raw_lines):
            combined = cur
            j = i + 1
            while j < len(raw_lines) and (combined.endswith(",") or combined.endswith(" as")):
                combined += " " + clean_pdf_code_chars(raw_lines[j]).strip()
                j += 1
            merged_lines.append(combined)
            i = j
            continue
        # Unterminated double-quoted string wrapped across lines inside print(...)
        dq = cur.count('"') - cur.count('\\"')
        if dq % 2 == 1 and '"""' not in cur and i + 1 < len(raw_lines):
            combined = cur
            j = i + 1
            while j < len(raw_lines) and (combined.count('"') - combined.count('\\"')) % 2 == 1:
                combined += " " + clean_pdf_code_chars(raw_lines[j]).strip()
                j += 1
            merged_lines.append(combined)
            i = j
            continue
        merged_lines.append(raw_lines[i])
        i += 1

    # Collapse trailing backslash/comma or open parens first? No, handle open parens during indentation
    lines = [clean_pdf_code_chars(ln).rstrip() for ln in merged_lines]

    # Try if already valid Python as-is
    candidate = "\n".join(lines)
    try:
        ast.parse(candidate)
        return lines
    except SyntaxError:
        pass

    # Semantic 4-space reconstruction tracking block stack: list of (indent_spaces, kind)
    # kind in {"class", "def", "if", "loop", "try", "with", "match"}
    out: list[str] = []
    stack: list[tuple[int, str]] = []
    paren_depth = 0
    in_class = False

    def cur_indent() -> int:
        return (stack[-1][0] + 4) if stack else 0

    for idx, raw in enumerate(lines):
        s = raw.strip()
        if not s:
            out.append("")
            continue

        if paren_depth > 0:
            base = cur_indent() + 4
            if s.startswith((")", "]", "}")):
                base = cur_indent()
            out.append((" " * base) + s)
            paren_depth = max(0, paren_depth + paren_balance_delta(s))
            if paren_depth == 0 and s.endswith(":"):
                # Completed a multiline header like def __init__(...):
                header_src = out[-1].strip()
                # Check earlier lines for def/class
                j = len(out) - 2
                while j >= 0 and not re.match(r"^\s*(async\s+)?(class|def|if|elif|for|while|with|match)\b", out[j]):
                    j -= 1
                if j >= 0:
                    hdr = out[j].strip()
                    hdr_ind = len(out[j]) - len(out[j].lstrip(" "))
                    kind = "class" if hdr.startswith("class ") else ("def" if "def " in hdr else "block")
                    stack.append((hdr_ind, kind))
            continue

        # Dedent before top-level import/from/class
        if s.startswith(("import ", "from ", "class ")):
            stack.clear()
            in_class = s.startswith("class ")
        elif s.startswith("def "):
            # Method inside class stays at 4 spaces if previous block was class/method
            if any(k == "class" for _, k in stack):
                while stack and stack[-1][1] != "class":
                    stack.pop()
            else:
                stack.clear()
                in_class = False
        elif DEDENT_SIBLING_RE.match(s):
            kw = DEDENT_SIBLING_RE.match(s).group(1)
            target_kinds = {"elif": ("if", "elif"), "else": ("if", "elif", "for", "while", "try"), "except": ("try",), "finally": ("try", "except"), "case": ("match",)}[kw]
            while stack and stack[-1][1] not in target_kinds:
                stack.pop()
            if stack:
                # Replace top header at same indent
                top_ind, _ = stack.pop()
                indent = top_ind
                out.append((" " * indent) + s)
                if BLOCK_HEADER_RE.match(s):
                    stack.append((indent, kw))
                paren_depth = max(0, paren_balance_delta(s))
                continue
        elif s.startswith("#") and stack:
            # Heuristic: section comment like "# Usage" / "# Example" / "# Output" / "# Loop" / "# Evaluasi" after return or top-level flow
            if out and out[-1].strip().startswith("return "):
                stack.clear()
        elif out and out[-1].strip().startswith("return ") and stack:
            # Statement after return inside def/if drops out of innermost block; if non-empty next is top-level driver, pop appropriately
            if stack[-1][1] in ("if", "elif", "else", "for", "while"):
                stack.pop()
            elif len(stack) == 1 and stack[0][1] == "def" and re.match(r"^[a-zA-Z_][a-zA-Z0-9_]*\s*=|^print\(", s):
                # Likely top-level driver code after helper function when inside no class
                if not in_class:
                    stack.pop()

        indent = cur_indent()
        out.append((" " * indent) + s)
        delta = paren_balance_delta(s)
        if delta > 0:
            paren_depth = delta
        elif BLOCK_HEADER_RE.match(s):
            kw = BLOCK_HEADER_RE.match(s).group(1)
            if kw == "class":
                in_class = True
            stack.append((indent, kw))

    return out


def process_markdown_file(path: pathlib.Path, apply: bool = True) -> dict:
    raw = path.read_text(encoding="utf-8")
    lines = raw.splitlines()
    new_lines: list[str] = []
    i = 0
    stats = {"prose_unwrapped": 0, "bash_retagged": 0, "text_retagged": 0, "py_fixed": 0, "py_valid": 0, "py_failed": []}

    while i < len(lines):
        ln = lines[i]
        if ln.strip() == "```python":
            j = i + 1
            block = []
            while j < len(lines) and lines[j].strip() != "```":
                block.append(lines[j])
                j += 1

            # Strip leading/trailing prose lines mistakenly captured into this fence
            lead_prose = []
            while block and (not block[0].strip() or is_obviously_prose_line(block[0])):
                if block[0].strip():
                    lead_prose.append(block[0].strip())
                block.pop(0)
            trail_prose = []
            while block and (not block[-1].strip() or is_obviously_prose_line(block[-1])):
                if block[-1].strip():
                    trail_prose.insert(0, block[-1].strip())
                block.pop()

            if lead_prose:
                new_lines.extend(lead_prose)
                new_lines.append("")
                stats["prose_unwrapped"] += len(lead_prose)

            non_empty = [b for b in block if b.strip()]
            if not non_empty:
                pass
            elif is_shell_command_block(block):
                new_lines.append("```bash")
                new_lines.extend(b.rstrip() for b in block)
                new_lines.append("```")
                stats["bash_retagged"] += 1
            elif is_console_output_block(block):
                new_lines.append("```text")
                new_lines.extend(b.rstrip() for b in block)
                new_lines.append("```")
                stats["text_retagged"] += 1
            else:
                rebuilt = reconstruct_indentation(block)
                code_str = "\n".join(rebuilt)
                try:
                    ast.parse(code_str)
                    if rebuilt != block:
                        stats["py_fixed"] += 1
                    stats["py_valid"] += 1
                    new_lines.append("```python")
                    new_lines.extend(rebuilt)
                    new_lines.append("```")
                except SyntaxError as e:
                    # Check if block is purely an output/diagram/pseudo trace (no Python keywords/assignments)
                    joined = " ".join(non_empty)
                    if all(is_obviously_prose_line(b) for b in non_empty):
                        new_lines.extend(b.strip() for b in non_empty)
                        stats["prose_unwrapped"] += len(non_empty)
                    elif re.match(r"^(Input|Output|Epoch|Layer|Step|Accuracy|Loss)\b", non_empty[0].strip()) and "=" not in joined and "def " not in joined:
                        new_lines.append("```text")
                        new_lines.extend(b.rstrip() for b in block)
                        new_lines.append("```")
                        stats["text_retagged"] += 1
                    else:
                        # Keep as python so linter flags it for targeted resolution
                        new_lines.append("```python")
                        new_lines.extend(rebuilt)
                        new_lines.append("```")
                        stats["py_failed"].append((str(path.relative_to(ROOT)), i + 1, f"{type(e).__name__}: {e.msg} (line {e.lineno})", "\n".join(rebuilt)))

            if trail_prose:
                new_lines.append("")
                new_lines.extend(trail_prose)
                stats["prose_unwrapped"] += len(trail_prose)

            i = j + 1
            continue

        new_lines.append(ln)
        i += 1

    # Collapse triple blank lines
    compact: list[str] = []
    blank_run = 0
    for ln in new_lines:
        if ln.strip() == "":
            blank_run += 1
            if blank_run <= 2:
                compact.append("")
        else:
            blank_run = 0
            compact.append(ln)

    if apply:
        path.write_text("\n".join(compact).rstrip() + "\n", encoding="utf-8")
    return stats


def main() -> int:
    apply = "--check" not in sys.argv
    files = sorted(CONTENT_DIR.rglob("*.md"))
    totals = {"prose": 0, "bash": 0, "text": 0, "fixed": 0, "valid": 0}
    all_fails = []
    for f in files:
        st = process_markdown_file(f, apply=apply)
        totals["prose"] += st["prose_unwrapped"]
        totals["bash"] += st["bash_retagged"]
        totals["text"] += st["text_retagged"]
        totals["fixed"] += st["py_fixed"]
        totals["valid"] += st["py_valid"]
        all_fails.extend(st["py_failed"])

    print(f"Processed {len(files)} markdown files.")
    print(f"Valid Python blocks: {totals['valid']} | Fixed/reindented: {totals['fixed']}")
    print(f"Prose unwrapped: {totals['prose']} | Bash retagged: {totals['bash']} | Text retagged: {totals['text']}")
    print(f"Remaining failing Python blocks: {len(all_fails)}")
    for rel, ln, err, code in all_fails[:40]:
        print(f"=== {rel}:{ln} | {err} ===")
        print(code[:300])
    return 1 if all_fails else 0


if __name__ == "__main__":
    raise SystemExit(main())
