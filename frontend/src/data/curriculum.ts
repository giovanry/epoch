import type { TrackId } from "@/store/useEpochStore";

export interface PaperToCodeSegment {
  id: string;
  heading: string;
  proseMarkdown: string;
  codeLineRange: [number, number];
}

export interface EpochModule {
  slug: string;
  epochNumber: number;
  track: TrackId;
  title: string;
  titleId: string;
  summary: string;
  summaryId: string;
  prerequisites: string[];
  readingMinutes: number;
  datasetId: string;
  linkedSimulatorId?: string;
  legacyIds: string[];
  markdownBody: string;
  paperToCode?: {
    title: string;
    codeLines: string[];
    segments: PaperToCodeSegment[];
  };
  diagram?: {
    id: string;
    caption: string;
    svgMarkup: string;
  };
  miniDrill: {
    title: string;
    starterCode: string;
    expectedNote: string;
  };
  starterNotebookCode: string;
}

export const EPOCH_TRACKS: {
  id: TrackId;
  code: string;
  labelEn: string;
  labelId: string;
  focusEn: string;
  focusId: string;
}[] = [
  {
    id: "explore-python",
    code: "01",
    labelEn: "Explore Python",
    labelId: "Explore Python",
    focusEn: "Python memory, vectorized NumPy, Pandas cleaning, EDA, and leakage-free splitting.",
    focusId: "Memori Python, operasi vektor NumPy, pembersihan Pandas, EDA, dan split tanpa bocor.",
  },
  {
    id: "optimize-code",
    code: "02",
    labelEn: "Optimize Code",
    labelId: "Optimize Code",
    focusEn: "Linear algebra, multivariate gradients, gradient descent, regularization, and metrics.",
    focusId: "Aljabar linear, gradien multivariat, gradient descent, regularisasi, dan metrik.",
  },
  {
    id: "harness-ai",
    code: "03",
    labelEn: "Harness AI",
    labelId: "Harness AI",
    focusEn: "Classical ML, neural backpropagation, CNNs, Transformers, and Olympiad modeling.",
    focusId: "ML klasik, backpropagation, CNN, Transformer, dan pola pemodelan olimpiade.",
  },
];

export const EPOCH_MODULES: EpochModule[] = [
  {
    slug: "python-memory-vectors",
    epochNumber: 1,
    track: "explore-python",
    title: "Python Memory & Vectorized Thinking",
    titleId: "Memori Python & Komputasi Vektor",
    summary: "Understand boxed Python lists, time complexity of dictionaries, and why contiguous memory unlocks vectorization.",
    summaryId: "Pahami daftar objek Python, kompleksitas dictionary, dan alasan memori kontigu mempercepat vektorisasi.",
    prerequisites: [],
    readingMinutes: 12,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["module_python_foundations", "py_01_syntax", "py_02_complexity", "data-numpy"],
    markdownBody: `## Boxed Objects vs Contiguous Memory

A Python \`list\` holds pointers to heap-allocated objects rather than raw IEEE-754 floats. Iterating through a list in a \`for\` loop resolves type tags and reference counts on every element.

By contrast, a dense array packs homogeneous \`float64\` values sequentially in RAM. Modern CPUs stream sequential cache lines into SIMD vector registers, evaluating dozens of arithmetic operations per clock cycle.

### Hash Map Complexity in Data Pipelines

Python \`dict\` and \`set\` structures implement open-addressing hash tables with average $\\mathcal{O}(1)$ membership checks. Replacing nested list lookups with a dictionary index reduces quadratic $\\mathcal{O}(N^2)$ feature joins to linear $\\mathcal{O}(N)$ time.

### Vectorized Distance Formulation

Given feature vectors $x_i \\in \\mathbb{R}^d$ stacked into matrix $X \\in \\mathbb{R}^{N \\times d}$, avoid nested scalar loops. Formulate norms and dot products directly in matrix algebra:

$$\\|x_i - x_j\\|_2^2 = \\|x_i\\|_2^2 + \\|x_j\\|_2^2 - 2 x_i^T x_j$$`,
    miniDrill: {
      title: "Parity & Vector Norm Check",
      starterCode: `import numpy as np

x = np.array([3.0, 4.0, 12.0])
l2_norm = np.sqrt(np.sum(x ** 2))
print("L2 norm:", round(float(l2_norm), 4))`,
      expectedNote: "Prints L2 norm: 13.0",
    },
    starterNotebookCode: `import numpy as np
import time

n = 10000
py_list = list(range(n))
arr = np.arange(n, dtype=np.float64)

t0 = time.perf_counter()
py_sq = [v * v for v in py_list]
t1 = time.perf_counter()
np_sq = arr ** 2
t2 = time.perf_counter()

print(f"Python list comprehension: {(t1 - t0)*1000:.2f} ms")
print(f"NumPy vectorized square:   {(t2 - t1)*1000:.2f} ms")
print("Mean of squares:", float(np_sq.mean()))`,
  },
  {
    slug: "py-bigo-complexity",
    epochNumber: 2,
    track: "explore-python",
    title: "Big-O Complexity & Data Structures",
    titleId: "Analisis Kompleksitas Big-O & Struktur Data",
    summary: "Compare O(1) hash lookups vs O(N^2) loops across Python lists, sets, dicts, and generators.",
    summaryId: "Bandingkan lookup hash O(1) vs loop O(N^2) pada list, set, dict, dan generator Python.",
    prerequisites: ["python-memory-vectors"],
    readingMinutes: 14,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["py_02_complexity", "module_python_foundations"],
    markdownBody: "# Analisis Kompleksitas Algoritma & Struktur Data\n\n## Notasi Asimtotik (Big-O)\n\nNotasi Big-O mengkarakterisasi batas atas pertumbuhan waktu eksekusi atau penggunaan memori terhadap ukuran input $N$:\n\n$$f(N) \\in O(g(N)) \\iff \\exists c > 0, N_0 > 0 \\text{ s.t. } \\forall N \\ge N_0, |f(N)| \\le c \\cdot |g(N)|$$\n\n### Hirarki Kompleksitas Waktu\n\n1. **$O(1)$ Konstan:** Hash table lookup, indeks array langsung.\n2. **$O(\\log N)$ Logaritmik:** Binary Search pada array terurut.\n3. **$O(N)$ Linear:** Linear scan, iterasi satu dimensi.\n4. **$O(N \\log N)$ Linearitmik:** Merge Sort, Timsort bawaan Python.\n5. **$O(N^2)$ Kuadratik:** Nested loop pada matriks.",
    miniDrill: {
      title: "Big-O Complexity & Data Structures Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 1.2 Analisis Kompleksitas Big-O & Struktur Data\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 1.2 Analisis Kompleksitas Big-O & Struktur Data\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "cs50p-functions-variables",
    epochNumber: 3,
    track: "explore-python",
    title: "[CS50P 00] Functions & Variables",
    titleId: "[CS50P 00] Fungsi & Variabel Python",
    summary: "Master function signatures, return values, f-strings, and string methods in Python.",
    summaryId: "Kuasai definisi fungsi, nilai kembali, f-string, dan manipulasi string Python.",
    prerequisites: ["python-memory-vectors"],
    readingMinutes: 15,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_00_theory", "module_cs50p_00_functions"],
    markdownBody: "# CS50P Week 0: Functions & Variables\n\nSelamat datang di **CS50's Introduction to Programming with Python** dari Universitas Harvard bersama Prof. David J. Malan. Pada minggu pertama ini, kita mempelajari bagaimana komputer mengeksekusi instruksi dari atas ke bawah, bagaimana fungsi menerima argumen dan menghasilkan nilai, serta bagaimana data disimpan dalam memori menggunakan variabel.\n\n---\n\n## 1. Fungsi & Argumen\n\nFungsi (*function*) adalah blok kode terisolasi yang melakukan tugas spesifik. Dalam Python, kita menggunakan fungsi bawaan (*built-in function*) seperti `print()` dan `input()`:\n\n```python\n# Meminta input nama dari pengguna\nname = input(\"What's your name? \")\n\n# Menampilkan ucapan selamat datang\nprint(\"Hello,\", name)\n```\n\n### Argumen Bernama (Named Arguments)\nFungsi `print()` memiliki parameter opsional seperti `sep` (separator) dan `end` (karakter penutup):\n```python\nprint(\"Hello\", name, sep=\" --- \")\nprint(\"Hello, \", end=\"\")\nprint(name)\n```\n\n---\n\n## 2. Manipulasi String (`str`)\n\nTipe data teks di Python adalah `str`. Kita dapat memodifikasi string menggunakan *methods*:\n- `.strip()`: Menghapus spasi putih (*whitespace*) di awal dan akhir teks.\n- `.capitalize()`: Mengubah huruf pertama menjadi kapital.\n- `.title()`: Mengubah setiap awal kata menjadi huruf kapital.\n\n```python\nname = input(\"What's your name? \").strip().title()\nprint(f\"Hello, {name}!\")\n```\n\n> [!TIP]\n> **f-string (Format String)**: Ditulis dengan awalan `f\"...\"`, memungkinkan kita menyisipkan variabel atau ekspresi Python langsung di dalam tanda kurung kurawal `{variabel}`.\n\n---\n\n## 3. Tipe Data Numerik & Operator\n\n- **Integer (`int`)**: Bilangan bulat (misal: `-5`, `0`, `42`).\n- **Float (`float`)**: Bilangan desimal (misal: `3.14`, `0.001`).\n\n```python\nx = float(input(\"Nilai x: \"))\ny = float(input(\"Nilai y: \"))\n\n# Penjumlahan dan pembulatan 2 digit desimal\nz = round(x + y, 2)\nprint(f\"Hasil: {z:,}\")  # Format ribuan dengan koma\n```\n\n---\n\n## 4. Mendefinisikan Fungsi Sendiri (`def`)\n\nGunakan kata kunci `def` untuk membuat fungsi modular:\n\n```python\ndef main():\n    name = input(\"What's your name? \")\n    hello(name)\n\ndef hello(to=\"world\"):\n    print(f\"Hello, {to}!\")\n\nif __name__ == \"__main__\":\n    main()\n```",
    miniDrill: {
      title: "[CS50P 00] Functions & Variables Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 11.1 Kuliah Teori: Functions & Variables\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 11.1 Kuliah Teori: Functions & Variables\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "cs50p-pset-0-einstein",
    epochNumber: 4,
    track: "explore-python",
    title: "[PSet 0] Einstein & Tip Calculator",
    titleId: "[PSet 0] Latihan Einstein (E=mc^2) & Kalkulator Tip",
    summary: "Hands-on coding drill implementing relativistic mass-energy conversion and currency rounding.",
    summaryId: "Latihan coding implementasi konversi energi E=mc^2 dan kalkulasi tip desimal.",
    prerequisites: ["cs50p-functions-variables"],
    readingMinutes: 12,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_00_pset", "module_cs50p_00_functions"],
    markdownBody: "# CS50P Problem Set 0: Einstein ($E = mc^2$) & Tip Calculator\n\nPada problem set pertama ini, Anda akan mempraktikkan konsep fungsi matematika, konversi tipe data numerik (`int` dan `float`), dan pembuatan fungsi modular.\n\n---\n\n## Soal 1: Einstein ($E = mc^2$)\nBahkan jika Anda belum mempelajari fisika modern, Anda tentu pernah mendengar rumus terkenal Albert Einstein:\n$$E = mc^2$$\nDi mana:\n- $E$ adalah energi (Joule),\n- $m$ adalah massa benda (kilogram),\n- $c$ adalah kecepatan cahaya konstan, yaitu $300{,}000{,}000$ meter per detik ($3 \\times 10^8\\text{ m/s}$).\n\nTugas Anda adalah membuat fungsi `calculate_energy(mass_kg: int) -> int` yang menerima massa dalam kilogram (integer) dan mengembalikan energi ekuivalen dalam Joule (integer).\n\n---\n\n## Soal 2: Tip Calculator\nDi restoran, seringkali tagihan makanan dikenakan tip persentase. Buat fungsi `calculate_tip(meal_cost: float, tip_percent: float) -> float` yang mengembalikan jumlah tip dalam desimal dibulatkan 2 digit:\n$$\\text{tip} = \\text{meal\\_cost} \\times \\left(\\frac{\\text{tip\\_percent}}{100}\\right)$$",
    miniDrill: {
      title: "[PSet 0] Einstein & Tip Calculator Quick Check",
      starterCode: "def calculate_energy(mass_kg: int) -> int:\n    # E = m * c^2, di mana c = 300_000_000 m/s\n    pass\n\ndef calculate_tip(meal_cost: float, tip_percent: float) -> float:\n    # Hitung nilai tip dibulatkan ke 2 desimal\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# c = 300000000",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "def calculate_energy(mass_kg: int) -> int:\n    # E = m * c^2, di mana c = 300_000_000 m/s\n    pass\n\ndef calculate_tip(meal_cost: float, tip_percent: float) -> float:\n    # Hitung nilai tip dibulatkan ke 2 desimal\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# c = 300000000\n# assert calculate_energy(1) == 1 * (c ** 2)\n# assert calculate_energy(2) == 2 * (c ** 2)\n# assert calculate_tip(50.0, 15.0) == 7.5",
  },
  {
    slug: "cs50p-conditionals",
    epochNumber: 5,
    track: "explore-python",
    title: "[CS50P 01] Conditionals & Boolean Logic",
    titleId: "[CS50P 01] Percabangan & Logika Boolean",
    summary: "Write clear branching logic using if/elif/else, short-circuit operators, and match statements.",
    summaryId: "Tulis percabangan bersih dengan if/elif/else, short-circuit boolean, dan match-case.",
    prerequisites: ["cs50p-functions-variables"],
    readingMinutes: 14,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_01_theory", "module_cs50p_01_conditionals"],
    markdownBody: "# CS50P Week 1: Conditionals & Boolean Logic\n\nDalam pemrograman, *conditionals* (kondisional) memungkinkan program mengambil keputusan dan mengeksekusi alur logika yang berbeda berdasarkan evaluasi kondisi benar (*True*) atau salah (*False*).\n\n---\n\n## 1. Pernyataan `if`, `elif`, dan `else`\n\nSintaks percabangan di Python menggunakan indentasi 4 spasi:\n\n```python\nx = int(input(\"Nilai x: \"))\ny = int(input(\"Nilai y: \"))\n\nif x < y:\n    print(\"x lebih kecil dari y\")\nelif x > y:\n    print(\"x lebih besar dari y\")\nelse:\n    print(\"x sama dengan y\")\n```\n\n---\n\n## 2. Operator Logika: `or`, `and`, dan `not`\n\n- `or`: Bernilai True jika minimal salah satu kondisi bernilai True.\n- `and`: Bernilai True jika kedua kondisi harus bernilai True.\n- `not`: Membalik nilai kebenaran suatu ekspresi.\n\n```python\nscore = int(input(\"Nilai skor ujian: \"))\n\nif score >= 90 and score <= 100:\n    print(\"Predikat: A\")\nelif score >= 80:\n    print(\"Predikat: B\")\nelif score >= 70:\n    print(\"Predikat: C\")\nelse:\n    print(\"Predikat: Remedial\")\n```\n\n---\n\n## 3. Operator Modulo (`%`) & Paritas Bilangan\n\nOperator `%` menghasilkan sisa hasil pembagian (*remainder*). Dapat digunakan untuk menentukan apakah sebuah bilangan genap atau ganjil:\n\n```python\ndef is_even(n: int) -> bool:\n    return n % 2 == 0\n```\n\n---\n\n## 4. Pencocokan Pola Struktural: `match`\n\nPython 3.10+ memperkenalkan pernyataan `match` (mirip `switch-case` di bahasa lain):\n\n```python\nname = input(\"Nama karakter Harry Potter: \")\n\nmatch name:\n    case \"Harry\" | \"Hermione\" | \"Ron\":\n        print(\"Gryffindor\")\n    case \"Draco\":\n        print(\"Slytherin\")\n    case _:\n        print(\"Asrama tidak dikenal\")\n```",
    miniDrill: {
      title: "[CS50P 01] Conditionals & Boolean Logic Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 12.1 Kuliah Teori: Conditionals & Boolean Logic\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 12.1 Kuliah Teori: Conditionals & Boolean Logic\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "cs50p-pset-1-deep-thought",
    epochNumber: 6,
    track: "explore-python",
    title: "[PSet 1] Deep Thought & MIME Matcher",
    titleId: "[PSet 1] Latihan Deep Thought & Ekstensi Berkas",
    summary: "Practice normalized string parsing and multi-branch dispatch tables.",
    summaryId: "Latihan normalisasi string dan pencocokan ekstensi file multi-kondisi.",
    prerequisites: ["cs50p-pset-0-einstein", "cs50p-conditionals"],
    readingMinutes: 12,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_01_pset", "module_cs50p_01_conditionals"],
    markdownBody: "# CS50P Problem Set 1: Deep Thought & File Extensions\n\nPraktikkan penggunaan logika kondisional (`if`, `elif`, `else`) dan pencocokan teks pada Problem Set 1.\n\n---\n\n## Soal 1: Deep Thought (Jawaban atas Segala Hal)\nDalam novel fiksi ilmiah *The Hitchhiker's Guide to the Galaxy*, komputer super bernama Deep Thought membutuhkan waktu 7,5 juta tahun untuk menghitung Jawaban atas Pertanyaan Terbesar mengenai Kehidupan, Semesta, dan Segala Isinya. Jawabannya adalah `42`.\n\nImplementasikan fungsi `is_great_answer(text: str) -> bool`:\n- Kembalikan `True` jika input (tanpa memandang huruf besar/kecil atau spasi di tepi) adalah `\"42\"`, `\"forty-two\"`, atau `\"forty two\"`.\n- Kembalikan `False` untuk jawaban lainnya.\n\n---\n\n## Soal 2: File Extensions (MIME Type Resolver)\nKetika berkas diunduh melalui internet, browser memeriksa ekstensi berkas untuk menentukan media type (MIME type).\nImplementasikan fungsi `get_media_type(filename: str) -> str`:\n- `.gif` -> `image/gif`\n- `.jpg` atau `.jpeg` -> `image/jpeg`\n- `.png` -> `image/png`\n- `.pdf` -> `application/pdf`\n- `.txt` -> `text/plain`\n- `.zip` -> `application/zip`\n- Jika berkas tidak memiliki ekstensi di atas, kembalikan `application/octet-stream`.",
    miniDrill: {
      title: "[PSet 1] Deep Thought & MIME Matcher Quick Check",
      starterCode: "def is_great_answer(text: str) -> bool:\n    # Periksa apakah teks bernilai 42, forty-two, atau forty two (case-insensitive)\n    pass\n\ndef get_media_type(filename: str) -> str:\n    # Kembalikan MIME type berdasarkan ekstensi berkas\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# assert is_great_answer('42') is True",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "def is_great_answer(text: str) -> bool:\n    # Periksa apakah teks bernilai 42, forty-two, atau forty two (case-insensitive)\n    pass\n\ndef get_media_type(filename: str) -> str:\n    # Kembalikan MIME type berdasarkan ekstensi berkas\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# assert is_great_answer('42') is True\n# assert is_great_answer(' Forty-Two ') is True\n# assert is_great_answer('forty two') is True\n# assert is_great_answer('50') is False",
  },
  {
    slug: "cs50p-loops",
    epochNumber: 7,
    track: "explore-python",
    title: "[CS50P 02] Loops & Data Sequences",
    titleId: "[CS50P 02] Perulangan While, For, List & Dict",
    summary: "Iterate efficiently across lists, dicts, enumerate, and nested iteration patterns.",
    summaryId: "Iterasi efisien pada list, dictionary, range, enumerate, dan struktur data berulang.",
    prerequisites: ["cs50p-conditionals"],
    readingMinutes: 15,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_02_theory", "module_cs50p_02_loops"],
    markdownBody: "# CS50P Week 2: Loops & Data Sequences\n\nPerulangan (*loops*) adalah mekanisme fundamental untuk mengulang eksekusi kode beberapa kali tanpa menuliskan instruksi yang sama berulang-ulang.\n\n---\n\n## 1. Perulangan `while`\n\nPerulangan `while` terus berjalan selama kondisi yang ditentukan bernilai `True`:\n\n```python\ni = 0\nwhile i < 3:\n    print(\"meow\")\n    i += 1\n```\n\n---\n\n## 2. Perulangan `for` & Objek `range`\n\n`for` digunakan untuk mengiterasi urutan elemen atau angka menggunakan fungsi pembantu `range(start, stop, step)`:\n\n```python\nfor _ in range(3):\n    print(\"meow\")\n```\n\n---\n\n## 3. List & Dictionary\n\n- **List (`list`)**: Urutan terindeks dari elemen-elemen data (`[elemen1, elemen2, ...]`).\n- **Dictionary (`dict`)**: Kumpulan pasangan kunci-nilai (*key-value pairs*):\n\n```python\nstudents = [\n    {\"name\": \"Hermione\", \"house\": \"Gryffindor\", \"patronus\": \"Otter\"},\n    {\"name\": \"Harry\", \"house\": \"Gryffindor\", \"patronus\": \"Stag\"},\n    {\"name\": \"Ron\", \"house\": \"Gryffindor\", \"patronus\": \"Jack Russell Terrier\"},\n    {\"name\": \"Draco\", \"house\": \"Slytherin\", \"patronus\": None},\n]\n\nfor student in students:\n    print(student[\"name\"], student[\"house\"], student[\"patronus\"], sep=\", \")\n```\n\n---\n\n## 4. Kontrol Perulangan: `break` & `continue`\n\n- `break`: Menghentikan seluruh perulangan seketika.\n- `continue`: Melewati iterasi saat ini dan langsung melompat ke iterasi berikutnya.",
    miniDrill: {
      title: "[CS50P 02] Loops & Data Sequences Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 13.1 Kuliah Teori: Loops & Data Sequences\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 13.1 Kuliah Teori: Loops & Data Sequences\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "cs50p-pset-2-camelcase",
    epochNumber: 8,
    track: "explore-python",
    title: "[PSet 2] camelCase Converter & Twttr",
    titleId: "[PSet 2] Latihan Konverter camelCase & Filter Vokal",
    summary: "Solve iterative string filtering and character-by-character transformation drills.",
    summaryId: "Selesaikan drill transformasi karakter camelCase dan penyaringan vokal.",
    prerequisites: ["cs50p-pset-1-deep-thought", "cs50p-loops"],
    readingMinutes: 12,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_02_pset", "module_cs50p_02_loops"],
    markdownBody: "# CS50P Problem Set 2: camelCase Converter & Twttr Vowel Stripper\n\nPada problem set ini, Anda akan menerapkan perulangan `for` dan manipulasi karakter string untuk memproses teks.\n\n---\n\n## Soal 1: camelCase ke snake_case\nDalam bahasa pemrograman seperti Java atau JavaScript, nama variabel sering ditulis dengan format **camelCase** (misal: `firstName`, `totalItemCount`). Namun, dalam konvensi Python PEP 8, nama variabel ditulis dalam format **snake_case** (huruf kecil semua dipisahkan garis bawah, misal: `first_name`, `total_item_count`).\n\nImplementasikan fungsi `camel_to_snake(camel: str) -> str`:\n- Setiap kali menemukan huruf besar, ubah menjadi garis bawah (`_`) diikuti huruf kecil yang bersangkutan.\n\n---\n\n## Soal 2: Just setting up my twttr\nKetika Twitter (sekarang X) pertama kali didirikan pada tahun 2006 oleh Jack Dorsey, nama aslinya dieja tanpa huruf vokal: **twttr**.\n\nImplementasikan fungsi `shorten(word: str) -> str`:\n- Hapus semua huruf vokal (`A`, `E`, `I`, `O`, `U`, baik huruf besar maupun huruf kecil) dari teks masukan dan kembalikan string hasilnya.",
    miniDrill: {
      title: "[PSet 2] camelCase Converter & Twttr Quick Check",
      starterCode: "def camel_to_snake(camel: str) -> str:\n    # Konversi string camelCase ke snake_case\n    pass\n\ndef shorten(word: str) -> str:\n    # Hapus seluruh huruf vokal (A, E, I, O, U) dari kata masukan\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# assert camel_to_snake('name') == 'name'",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "def camel_to_snake(camel: str) -> str:\n    # Konversi string camelCase ke snake_case\n    pass\n\ndef shorten(word: str) -> str:\n    # Hapus seluruh huruf vokal (A, E, I, O, U) dari kata masukan\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# assert camel_to_snake('name') == 'name'\n# assert camel_to_snake('firstName') == 'first_name'\n# assert camel_to_snake('preferredFirstName') == 'preferred_first_name'\n# assert shorten('Twitter') == 'Twttr'",
  },
  {
    slug: "cs50p-exceptions",
    epochNumber: 9,
    track: "explore-python",
    title: "[CS50P 03] Exceptions & Error Handling",
    titleId: "[CS50P 03] Penanganan Galat (Try / Except)",
    summary: "Build resilient Python pipelines using ValueError, ZeroDivisionError, and explicit error guards.",
    summaryId: "Bangun alur Python tangguh menggunakan try/except, raise, dan guard validation.",
    prerequisites: ["cs50p-loops"],
    readingMinutes: 13,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_03_theory", "module_cs50p_03_exceptions"],
    markdownBody: "# CS50P Week 3: Exceptions & Error Handling\n\nKetika kode dijalankan, kesalahan dapat terjadi. Python menyediakan mekanisme penanganan eksepsi (*exception handling*) untuk mencegah program mengalami crash mendadak saat menghadapi input tak terduga.\n\n---\n\n## 1. Blok `try` dan `except`\n\nBlok `try` digunakan untuk membungkus kode yang berpotensi menghasilkan galat (*error*), dan blok `except` menangkap jenis kesalahan tertentu:\n\n```python\ntry:\n    x = int(input(\"Masukkan bilangan bulat: \"))\nexcept ValueError:\n    print(\"Nilai yang dimasukkan bukan bilangan bulat!\")\n```\n\n---\n\n## 2. Blok `else` dan `finally`\n\n- `else`: Dijalankan hanya jika blok `try` berhasil dieksekusi tanpa memicu eksepsi apa pun.\n- `finally`: Selalu dieksekusi terlepas dari apakah terjadi eksepsi atau tidak (biasanya untuk menutup file atau koneksi jaringan).\n\n```python\nwhile True:\n    try:\n        x = int(input(\"Nilai integer: \"))\n    except ValueError:\n        print(\"Input salah. Coba lagi.\")\n    else:\n        break\n\nprint(f\"Bilangan yang dimasukkan: {x}\")\n```\n\n---\n\n## 3. Memicu Eksepsi Sendiri (`raise`)\n\nKita dapat sengaja memicu kesalahan jika aturan logika bisnis dilanggar:\n\n```python\ndef set_age(age: int):\n    if age < 0:\n        raise ValueError(\"Umur tidak boleh bernilai negatif\")\n    return age\n```",
    miniDrill: {
      title: "[CS50P 03] Exceptions & Error Handling Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 14.1 Kuliah Teori: Exceptions & Error Handling\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 14.1 Kuliah Teori: Exceptions & Error Handling\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "cs50p-pset-3-fuel",
    epochNumber: 10,
    track: "explore-python",
    title: "[PSet 3] Fuel Gauge Validator",
    titleId: "[PSet 3] Latihan Pengukur Tangki & Penanganan Exception",
    summary: "Validate fraction inputs safely and handle edge cases without crashing.",
    summaryId: "Validasi input pecahan secara aman dan tangani batas tepi E/F tanpa crash.",
    prerequisites: ["cs50p-pset-2-camelcase", "cs50p-exceptions"],
    readingMinutes: 12,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_03_pset", "module_cs50p_03_exceptions"],
    markdownBody: "# CS50P Problem Set 3: Fuel Gauge (Pengukur Bahan Bakar)\n\nPada kendaraan bermotor, pengukur tangki bahan bakar biasanya menampilkan persentase bahan bakar yang tersisa sebagai pecahan atau huruf:\n- Tangki penuh: **F** (Full) jika $\\ge 99\\%$.\n- Tangki kosong: **E** (Empty) jika $\\le 1\\%$.\n- Di antara rentang tersebut: persentase bilangan bulat diikuti `%` (misal `75%`).\n\n---\n\n## Spesifikasi Tugas\nImplementasikan fungsi:\n1. `convert(fraction_str: str) -> int`:\n   - Menerima string berformat `\"X/Y\"`, di mana `X` dan `Y` adalah integer positif.\n   - Mengembalikan persentase hasil pembagian $\\frac{X}{Y} \\times 100$ yang dibulatkan ke integer terdekat.\n   - Melempar `ZeroDivisionError` jika penyebut $Y = 0$.\n   - Melempar `ValueError` jika $X > Y$ atau jika format pecahan tidak valid.\n2. `gauge(percentage: int) -> str`:\n   - Jika `percentage <= 1`: kembalikan `\"E\"`.\n   - Jika `percentage >= 99`: kembalikan `\"F\"`.\n   - Jika lainnya: kembalikan `f\"{percentage}%\"`.",
    miniDrill: {
      title: "[PSet 3] Fuel Gauge Validator Quick Check",
      starterCode: "def convert(fraction_str: str) -> int:\n    # Parse string X/Y ke persentase integer (0-100)\n    # Lempar ZeroDivisionError jika Y == 0, ValueError jika X > Y atau invalid\n    pass\n\ndef gauge(percentage: int) -> str:\n    # <= 1 -> 'E', >= 99 -> 'F', lainnya -> '{percentage}%'\n    pass\n\n# --- Verifikasi Uji Otomatis ---",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "def convert(fraction_str: str) -> int:\n    # Parse string X/Y ke persentase integer (0-100)\n    # Lempar ZeroDivisionError jika Y == 0, ValueError jika X > Y atau invalid\n    pass\n\ndef gauge(percentage: int) -> str:\n    # <= 1 -> 'E', >= 99 -> 'F', lainnya -> '{percentage}%'\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# assert convert('1/4') == 25\n# assert convert('1/2') == 50\n# assert convert('3/4') == 75\n# assert gauge(1) == 'E'",
  },
  {
    slug: "cs50p-libraries",
    epochNumber: 11,
    track: "explore-python",
    title: "[CS50P 04] Standard Libraries & Modules",
    titleId: "[CS50P 04] Pustaka Standar, Statistik & Paket",
    summary: "Compose modular Python scripts using math, random, statistics, sys, and pip packages.",
    summaryId: "Susun program modular dengan math, statistics, sys.argv, dan ekosistem paket pip.",
    prerequisites: ["cs50p-exceptions"],
    readingMinutes: 14,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_04_theory", "module_cs50p_04_libraries"],
    markdownBody: "# CS50P Week 4: Libraries & Modules\n\nSalah satu kekuatan terbesar ekosistem Python adalah ribuan pustaka (*libraries*) bawaan dan pihak ketiga yang dapat diimpor untuk mempercepat pengembangan perangkat lunak.\n\n---\n\n## 1. Modul Bawaan Standar\n\n- `random`: Menghasilkan nilai acak (`choice`, `randint`, `shuffle`).\n- `statistics`: Perhitungan rata-rata (`mean`), median, dan modus.\n- `sys`: Interaksi dengan sistem operasi dan argumen baris perintah (`sys.argv`).\n\n```python\nimport random\nimport sys\n\ncards = [\"Jack\", \"Queen\", \"King\", \"Ace\"]\nrandom.shuffle(cards)\nprint(\"Kartu teratas:\", cards[0])\n```\n\n---\n\n## 2. Argumen Baris Perintah (`sys.argv`)\n\n`sys.argv` adalah list yang berisi argumen yang diketikkan pengguna di terminal saat menjalankan skrip:\n\n```python\nimport sys\n\nif len(sys.argv) < 2:\n    sys.exit(\"Terlalu sedikit argumen\")\n\nfor arg in sys.argv[1:]:\n    print(\"Halo,\", arg)\n```\n\n---\n\n## 3. Pustaka Pihak Ketiga & PyPI (`requests`)\n\nDengan `pip`, kita dapat memasang pustaka pihak ketiga seperti `requests` untuk berinteraksi dengan REST API web:\n\n```python\nimport requests\nimport json\n\nresponse = requests.get(\"https://itunes.apple.com/search?entity=song&limit=1&term=weezer\")\ndata = response.json()\nprint(data[\"results\"][0][\"trackName\"])\n```",
    miniDrill: {
      title: "[CS50P 04] Standard Libraries & Modules Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 15.1 Kuliah Teori: Libraries & Modules\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 15.1 Kuliah Teori: Libraries & Modules\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "cs50p-pset-4-bitcoin",
    epochNumber: 12,
    track: "explore-python",
    title: "[PSet 4] Bitcoin Index & Math Drill",
    titleId: "[PSet 4] Latihan Harga Bitcoin & Kalkulator Prof",
    summary: "Implement precision arithmetic and modular helper functions cleanly.",
    summaryId: "Implementasi aritmatika presisi dan fungsi pembantu modular yang bersih.",
    prerequisites: ["cs50p-pset-3-fuel", "cs50p-libraries"],
    readingMinutes: 12,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_04_pset", "module_cs50p_04_libraries"],
    markdownBody: "# CS50P Problem Set 4: Bitcoin Index & Little Professor\n\nPraktikkan penggunaan modul standar Python dan pemrosesan data struktur kamus/JSON.\n\n---\n\n## Soal 1: Bitcoin Price Index Calculator\nKatakanlah Anda memiliki $N$ keping Bitcoin dan ingin mengonversinya ke mata uang Dolar AS (USD) berdasarkan nilai tukar pasar terkini.\n\nImplementasikan fungsi `calculate_bitcoin_value(n_bitcoins: float, price_usd: float) -> str`:\n- Menghitung total nilai: $\\text{total} = n \\times \\text{price}$.\n- Mengembalikan nilai yang diformat dengan tanda pemisah ribuan dan 4 digit desimal diawali simbol dolar: `f\"${total:,.4f}\"`.\n- Contoh: untuk `2.5` BTC seharga `$38,765.1225`, hasilnya adalah `\"$96,912.8063\"`.\n\n---\n\n## Soal 2: Little Professor Math Game\nLittle Professor adalah mainan kalkulator elektronik retro dari era 1970-an yang memberikan soal matematika sederhana dan meminta pengguna menjawabnya.\nImplementasikan fungsi `evaluate_math_answer(x: int, y: int, op: str, user_ans: int) -> bool`:\n- Mendukung operator `\"+\"` dan `\"-\"`.\n- Mengembalikan `True` jika jawaban pengguna tepat sesuai hasil operasi aritmatika, atau `False` jika salah.",
    miniDrill: {
      title: "[PSet 4] Bitcoin Index & Math Drill Quick Check",
      starterCode: "def calculate_bitcoin_value(n_bitcoins: float, price_usd: float) -> str:\n    # Format nilai: f'${total:,.4f}'\n    pass\n\ndef evaluate_math_answer(x: int, y: int, op: str, user_ans: int) -> bool:\n    # Evaluasi jawaban operasi penjumlahan atau pengurangan\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# assert calculate_bitcoin_value(1.0, 50000.0) == '$50,000.0000'",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "def calculate_bitcoin_value(n_bitcoins: float, price_usd: float) -> str:\n    # Format nilai: f'${total:,.4f}'\n    pass\n\ndef evaluate_math_answer(x: int, y: int, op: str, user_ans: int) -> bool:\n    # Evaluasi jawaban operasi penjumlahan atau pengurangan\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# assert calculate_bitcoin_value(1.0, 50000.0) == '$50,000.0000'\n# assert calculate_bitcoin_value(2.5, 38765.1225) == '$96,912.8063'\n# assert evaluate_math_answer(5, 7, '+', 12) is True\n# assert evaluate_math_answer(10, 4, '-', 6) is True",
  },
  {
    slug: "cs50p-unit-tests",
    epochNumber: 13,
    track: "explore-python",
    title: "[CS50P 05] Unit Tests & Pytest Assertions",
    titleId: "[CS50P 05] Unit Test Otomatis dengan Pytest",
    summary: "Design pure testable functions and catch edge-case regressions automatically.",
    summaryId: "Rancang fungsi murni yang mudah diuji dan tangkap bug regresi dengan pytest.",
    prerequisites: ["cs50p-libraries"],
    readingMinutes: 13,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_05_theory", "module_cs50p_05_unit_tests"],
    markdownBody: "# CS50P Week 5: Unit Tests & pytest\n\nMenguji kode secara manual dengan menjalankan program berkali-kali sangat membuang waktu dan rawan kesalahan (*human error*). *Unit Testing* memungkinkan pengujian otomatis terhadap setiap fungsi individual.\n\n---\n\n## 1. Kata Kunci `assert`\n\nPernyataan `assert` mengevaluasi ekspresi boolean. Jika kondisi salah, Python akan memicu `AssertionError`:\n\n```python\ndef square(n):\n    return n * n\n\ndef test_square():\n    assert square(2) == 4\n    assert square(3) == 9\n    assert square(-2) == 4\n    assert square(0) == 0\n```\n\n---\n\n## 2. Pengujian dengan `pytest`\n\n`pytest` adalah framework pengujian standar industri di Python. Aturan dasar:\n- Nama file pengujian diawali dengan `test_` (misal `test_calculator.py`).\n- Setiap fungsi pengujian diawali dengan `test_`.\n\n```bash\n# Menjalankan unit test di terminal\npytest test_calculator.py\n```\n\n---\n\n## 3. Menguji Eksepsi dengan `pytest.raises`\n\nUntuk menguji apakah suatu fungsi melempar galat yang diharapkan:\n\n```python\nimport pytest\n\ndef test_divide_zero():\n    with pytest.raises(ZeroDivisionError):\n        divide(10, 0)\n```",
    miniDrill: {
      title: "[CS50P 05] Unit Tests & Pytest Assertions Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 16.1 Kuliah Teori: Unit Tests & pytest\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 16.1 Kuliah Teori: Unit Tests & pytest\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "cs50p-pset-5-tests",
    epochNumber: 14,
    track: "explore-python",
    title: "[PSet 5] Assertion & Edge-Case Suite",
    titleId: "[PSet 5] Latihan Pengujian Unit Edge-Case",
    summary: "Write comprehensive unit assertions validating boundary inputs across helpers.",
    summaryId: "Tulis rangkaian assert lengkap untuk memverifikasi kasus batas fungsi.",
    prerequisites: ["cs50p-unit-tests", "cs50p-pset-4-bitcoin"],
    readingMinutes: 12,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_05_pset", "module_cs50p_05_unit_tests"],
    markdownBody: "# CS50P Problem Set 5: Unit Testing twttr & Vanity Plates\n\nPada problem set ini, Anda akan menulis kumpulan fungsi pengujian (*unit tests*) untuk memastikan fungsi logika bisnis bebas dari bug dan regresi.\n\n---\n\n## Spesifikasi Tugas\nDiberikan fungsi `shorten(word: str) -> str` dari Week 2. Buat kumpulan test assertions untuk menguji skenario batas (*edge cases*):\n1. Kata tanpa huruf vokal (misal `\"CS50\"` -> `\"CS50\"`).\n2. Kata dengan huruf vokal kecil (misal `\"twitter\"` -> `\"twttr\"`).\n3. Kata dengan huruf vokal kapital (misal `\"PYTHON\"` -> `\"PYTHN\"`).\n4. Kalimat dengan tanda baca dan angka (misal `\"What's 123?\"` -> `\"Wht's 123?\"`).\n\nTuliskan fungsi pengujian `run_twttr_tests(shorten_func)` yang memverifikasi seluruh skenario di atas menggunakan pernyataan `assert`.",
    miniDrill: {
      title: "[PSet 5] Assertion & Edge-Case Suite Quick Check",
      starterCode: "def run_twttr_tests(shorten_func) -> bool:\n    # Uji shorten_func dengan assert untuk berbagai skenario (vokal kapital, kecil, angka, tanda baca)\n    # Kembalikan True jika seluruh pengujian lolos\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# def dummy_shorten(word):\n#     vowels = 'aeiouAEIOU'\n#     return ''.join(c for c in word if c not in vowels)\n# assert run_twttr_tests(dummy_shorten) is True",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "def run_twttr_tests(shorten_func) -> bool:\n    # Uji shorten_func dengan assert untuk berbagai skenario (vokal kapital, kecil, angka, tanda baca)\n    # Kembalikan True jika seluruh pengujian lolos\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# def dummy_shorten(word):\n#     vowels = 'aeiouAEIOU'\n#     return ''.join(c for c in word if c not in vowels)\n# assert run_twttr_tests(dummy_shorten) is True",
  },
  {
    slug: "cs50p-file-io",
    epochNumber: 15,
    track: "explore-python",
    title: "[CS50P 06] File I/O, CSV & Persistent State",
    titleId: "[CS50P 06] File I/O, CSV & Penyimpanan Data",
    summary: "Read and transform CSV and plain-text datasets with deterministic file context managers.",
    summaryId: "Baca dan transformasi berkas CSV serta teks menggunakan with-open dan csv.DictReader.",
    prerequisites: ["cs50p-unit-tests"],
    readingMinutes: 15,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_06_theory", "module_cs50p_06_file_io"],
    markdownBody: "# CS50P Week 6: File I/O (Input & Output Berkas)\n\nVariabel dalam memori program akan hilang saat program dimatikan (*volatile*). Agar data tersimpan permanen (*persistent*), program perlu membaca dan menulis berkas pada media penyimpanan disk.\n\n---\n\n## 1. Membaca dan Menulis File Teks (`open`)\n\nGunakan konteks `with open(...)` agar berkas otomatis ditutup setelah selesai:\n\n```python\n# Menulis ke file\nwith open(\"names.txt\", \"a\") as file:\n    file.write(\"Hermione\\n\")\n\n# Membaca seluruh baris dari file\nwith open(\"names.txt\", \"r\") as file:\n    for line in file:\n        print(\"Hello,\", line.rstrip())\n```\n\n---\n\n## 2. File Berformat CSV (`csv`)\n\nCSV (*Comma-Separated Values*) adalah format standar pertukaran data tabel:\n\n```python\nimport csv\n\nwith open(\"students.csv\", \"r\") as file:\n    reader = csv.DictReader(file)\n    for row in reader:\n        print(f\"{row['name']} berasal dari asrama {row['house']}\")\n```\n\n---\n\n## 3. Manipulasi Berkas Biner & Citra (Pillow / PIL)\n\nUntuk berkas non-teks (seperti format citra JPEG/PNG), kita menggunakan pustaka `PIL` (Pillow):\n\n```python\nfrom PIL import Image\n\nimage = Image.open(\"input.jpg\")\nprint(image.size)\nprint(image.format)\n```",
    miniDrill: {
      title: "[CS50P 06] File I/O, CSV & Persistent State Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 17.1 Kuliah Teori: File Input & Output\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 17.1 Kuliah Teori: File Input & Output\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "cs50p-pset-6-lines",
    epochNumber: 16,
    track: "explore-python",
    title: "[PSet 6] Lines of Code & Scourgify",
    titleId: "[PSet 6] Latihan Penghitung Baris & Pembersih CSV",
    summary: "Strip comments/blank lines and normalize raw tabular CSV strings cleanly.",
    summaryId: "Bersihkan komentar/baris kosong dan normalisasi format string CSV mentah.",
    prerequisites: ["cs50p-file-io", "cs50p-pset-5-tests"],
    readingMinutes: 13,
    datasetId: "synthetic_dirty",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_06_pset", "module_cs50p_06_file_io"],
    markdownBody: "# CS50P Problem Set 6: Lines of Code & Scourgify Data Cleaner\n\nPraktikkan manipulasi berkas teks dan struktur data CSV pada Problem Set 6.\n\n---\n\n## Soal 1: Lines of Code Counter\nBerapa baris kode aktual yang ada dalam program Python Anda? Seringkali kita ingin mengabaikan baris kosong (*blank lines*) dan baris komentar yang diawali tanda pagar `#`.\n\nImplementasikan fungsi `count_code_lines(source_code: str) -> int`:\n- Mengabaikan baris yang hanya berisi spasi/kosong.\n- Mengabaikan baris yang diawali dengan komentar `#` (setelah whitespace di-strip).\n- Menghitung seluruh baris kode aktual lainnya.\n\n---\n\n## Soal 2: Scourgify Name Splitter\nDiberikan daftar nama siswa dalam format `\"Lastname, Firstname\"` dalam catatan CSV.\nImplementasikan fungsi `split_full_name(raw_name: str) -> tuple[str, str]`:\n- Menguraikan `\"Potter, Harry\"` menjadi `(\"Harry\", \"Potter\")`.\n- Memastikan whitespace di awal dan akhir nama depan maupun nama belakang dibersihkan secara rapi.",
    miniDrill: {
      title: "[PSet 6] Lines of Code & Scourgify Quick Check",
      starterCode: "def count_code_lines(source_code: str) -> int:\n    # Hitung jumlah baris aktual kode (abaikan baris kosong dan komentar berawalan #)\n    pass\n\ndef split_full_name(raw_name: str) -> tuple[str, str]:\n    # 'Potter, Harry' -> ('Harry', 'Potter')\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# code_sample = '# Ini komentar\\n\\nx = 10\\n# Komentar lagi\\nprint(x)\\n'",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "def count_code_lines(source_code: str) -> int:\n    # Hitung jumlah baris aktual kode (abaikan baris kosong dan komentar berawalan #)\n    pass\n\ndef split_full_name(raw_name: str) -> tuple[str, str]:\n    # 'Potter, Harry' -> ('Harry', 'Potter')\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# code_sample = '# Ini komentar\\n\\nx = 10\\n# Komentar lagi\\nprint(x)\\n'\n# assert count_code_lines(code_sample) == 2\n# assert split_full_name('Potter, Harry') == ('Harry', 'Potter')\n# assert split_full_name('Granger, Hermione ') == ('Hermione', 'Granger')",
  },
  {
    slug: "cs50p-regex",
    epochNumber: 17,
    track: "explore-python",
    title: "[CS50P 07] Regular Expressions & Text Cleaning",
    titleId: "[CS50P 07] Regular Expressions (RegEx) & Validasi",
    summary: "Extract and validate structured string tokens using compiled regex patterns.",
    summaryId: "Ekstrak dan validasi pola teks kompleks menggunakan re.search dan capturing group.",
    prerequisites: ["cs50p-libraries"],
    readingMinutes: 15,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_07_theory", "module_cs50p_07_regex"],
    markdownBody: "# CS50P Week 7: Regular Expressions (RegEx)\n\n*Regular Expressions* (pola ekspresi reguler) adalah pola pencocokan string yang sangat kuat untuk memvalidasi format input (seperti email, alamat IP, URL) dan mengekstrak substring spesifik.\n\n---\n\n## 1. Simbol Pola Dasar RegEx\n\n- `^`: Cocok dengan awal string.\n- `$`: Cocok dengan akhir string.\n- `.`: Sembarang karakter kecuali baris baru.\n- `*`: 0 atau lebih pengulangan.\n- `+`: 1 atau lebih pengulangan.\n- `?`: 0 atau 1 pengulangan (opsional).\n- `\\d`: Sembarang digit desimal `[0-9]`.\n- `\\w`: Karakter kata `[a-zA-Z0-9_]`.\n- `\\s`: Spasi putih (*whitespace*).\n\n---\n\n## 2. Modul `re` di Python\n\n```python\nimport re\n\nemail = input(\"Masukkan alamat email: \").strip()\n\n# Validasi format email dasar: user@domain.com\nif re.search(r\"^[^@]+@[^@]+\\.[a-z]+$\", email, re.IGNORECASE):\n    print(\"Valid\")\nelse:\n    print(\"Tidak Valid\")\n```\n\n---\n\n## 3. Ekstraksi Data dengan Grup `(...)`\n\nTanda kurung `()` mendefinisikan grup tangkapan (*capture group*):\n\n```python\nimport re\n\nurl = \"https://www.youtube.com/watch?v=JP7ITIXGpHk\"\nif matches := re.search(r\"^https?://(?:www\\.)?youtube\\.com/watch\\?v=([a-zA-Z0-9_-]+)\", url):\n    video_id = matches.group(1)\n    print(\"ID Video:\", video_id)\n```",
    miniDrill: {
      title: "[CS50P 07] Regular Expressions & Text Cleaning Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 18.1 Kuliah Teori: Regular Expressions (RegEx)\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 18.1 Kuliah Teori: Regular Expressions (RegEx)\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "cs50p-pset-7-numbers",
    epochNumber: 18,
    track: "explore-python",
    title: "[PSet 7] NUMB3RS IPv4 RegEx Validator",
    titleId: "[PSet 7] Latihan Validator IPv4 dengan RegEx",
    summary: "Construct strict octet boundary patterns matching valid 0-255 IPv4 addresses.",
    summaryId: "Susun pola regex ketat untuk memvalidasi alamat IPv4 rentang 0-255.",
    prerequisites: ["cs50p-regex"],
    readingMinutes: 13,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_07_pset", "module_cs50p_07_regex"],
    markdownBody: "# CS50P Problem Set 7: NUMB3RS (IPv4 Validator) & YouTube Link Extractor\n\nPraktikkan penggunaan modul `re` untuk memvalidasi dan mengekstrak data string.\n\n---\n\n## Soal 1: NUMB3RS (Validasi Alamat IPv4)\nAlamat IPv4 (Internet Protocol versi 4) adalah alamat numerik berformat `##.#.#.#`, di mana setiap angka berkisar antara `0` hingga `255` inklusif (dipisahkan oleh tanda titik).\n\nImplementasikan fungsi `validate_ipv4(ip: str) -> bool`:\n- Kembalikan `True` jika string adalah alamat IPv4 yang valid (misal `\"127.0.0.1\"`, `\"255.255.255.0\"`, `\"8.8.8.8\"`).\n- Kembalikan `False` jika format salah, ada nilai di luar rentang $0-255$ (misal `\"275.3.6.28\"`), atau terdapat huruf.\n\n---\n\n## Soal 2: YouTube Video ID Extractor\nImplementasikan fungsi `extract_youtube_id(url: str) -> str | None`:\n- Menerima URL YouTube berformat `https://www.youtube.com/watch?v=VIDEO_ID` atau `https://youtu.be/VIDEO_ID`.\n- Mengembalikan ID video (misal `\"JP7ITIXGpHk\"`).\n- Mengembalikan `None` jika bukan format URL YouTube yang sah.",
    miniDrill: {
      title: "[PSet 7] NUMB3RS IPv4 RegEx Validator Quick Check",
      starterCode: "import re\n\ndef validate_ipv4(ip: str) -> bool:\n    # Validasi format IPv4: 4 blok angka 0-255 dipisahkan titik\n    pass\n\ndef extract_youtube_id(url: str) -> str | None:\n    # Ekstrak ID video YouTube dari URL standar atau tautan pendek youtu.be\n    pass\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import re\n\ndef validate_ipv4(ip: str) -> bool:\n    # Validasi format IPv4: 4 blok angka 0-255 dipisahkan titik\n    pass\n\ndef extract_youtube_id(url: str) -> str | None:\n    # Ekstrak ID video YouTube dari URL standar atau tautan pendek youtu.be\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# assert validate_ipv4('127.0.0.1') is True\n# assert validate_ipv4('255.255.255.255') is True\n# assert validate_ipv4('512.1.1.1') is False\n# assert validate_ipv4('1.2.3.1000') is False",
  },
  {
    slug: "cs50p-oop",
    epochNumber: 19,
    track: "explore-python",
    title: "[CS50P 08] Object-Oriented Python & Classes",
    titleId: "[CS50P 08] Pemrograman Berorientasi Objek (OOP)",
    summary: "Model domain state cleanly using classes, @property invariants, and operator overloading.",
    summaryId: "Modelkan state objek menggunakan class, @property setter, dan metode dunder Python.",
    prerequisites: ["cs50p-file-io"],
    readingMinutes: 16,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_08_theory", "module_cs50p_08_oop"],
    markdownBody: "# CS50P Week 8: Object-Oriented Programming (OOP)\n\n*Object-Oriented Programming* (Pemrograman Berorientasi Objek) adalah paradigma pemrograman di mana data dan fungsionalitas dibundel bersama ke dalam entitas yang disebut **Objek** menggunakan cetak biru yang disebut **Kelas** (*Class*).\n\n---\n\n## 1. Mendefinisikan Kelas (`class`)\n\n```python\nclass Student:\n    def __init__(self, name: str, house: str):\n        if not name:\n            raise ValueError(\"Nama tidak boleh kosong\")\n        self.name = name\n        self.house = house\n\n    def __str__(self):\n        return f\"{self.name} dari asrama {self.house}\"\n\nstudent = Student(\"Harry\", \"Gryffindor\")\nprint(student)\n```\n\n---\n\n## 2. Properties: Getter & Setter (`@property`)\n\nUntuk menjaga integritas data dan mencegah manipulasi atribut yang tidak sah:\n\n```python\nclass Student:\n    def __init__(self, name: str, house: str):\n        self.name = name\n        self.house = house  # Memanggil setter house\n\n    @property\n    def house(self):\n        return self._house\n\n    @house.setter\n    def house(self, house):\n        if house not in [\"Gryffindor\", \"Hufflepuff\", \"Ravenclaw\", \"Slytherin\"]:\n            raise ValueError(\"Asrama tidak valid\")\n        self._house = house\n```\n\n---\n\n## 3. Operator Overloading (`__add__`)\n\nKita dapat mendefinisikan bagaimana objek berinteraksi dengan operator matematika standar:\n\n```python\nclass Vault:\n    def __init__(self, galleons=0, sickles=0, knuts=0):\n        self.galleons = galleons\n        self.sickles = sickles\n        self.knuts = knuts\n\n    def __add__(self, other):\n        return Vault(\n            self.galleons + other.galleons,\n            self.sickles + other.sickles,\n            self.knuts + other.knuts\n        )\n```",
    miniDrill: {
      title: "[CS50P 08] Object-Oriented Python & Classes Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 19.1 Kuliah Teori: Object-Oriented Programming\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 19.1 Kuliah Teori: Object-Oriented Programming\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "cs50p-pset-8-cookie-jar",
    epochNumber: 20,
    track: "explore-python",
    title: "[PSet 8] Cookie Jar Class & Invariants",
    titleId: "[PSet 8] Latihan Class Toples Kue & Kapasitas",
    summary: "Enforce capacity bounds and encapsulation invariants inside Python classes.",
    summaryId: "Terapkan validasi kapasitas dan enkapsulasi state di dalam class Python.",
    prerequisites: ["cs50p-oop", "cs50p-pset-6-lines"],
    readingMinutes: 13,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_08_pset", "module_cs50p_08_oop"],
    markdownBody: "# CS50P Problem Set 8: Cookie Jar (Toples Kue)\n\nProblem Set 8 mengajak Anda membuat kelas Python dengan enkapsulasi data dan validasi atribut.\n\n---\n\n## Spesifikasi Kelas `Jar`\nImplementasikan kelas `Jar` yang merepresentasikan toples kue:\n1. `__init__(self, capacity=12)`:\n   - Menginisialisasi toples dengan kapasitas maksimum `capacity` (integer non-negatif).\n   - Melempar `ValueError` jika `capacity` bukan integer non-negatif.\n   - Kapasitas awal kue di dalam toples adalah `0`.\n2. `deposit(self, n: int)`:\n   - Menambahkan `n` buah kue ke dalam toples.\n   - Melempar `ValueError` jika penambahan melebihi kapasitas toples.\n3. `withdraw(self, n: int)`:\n   - Mengambil `n` buah kue dari toples.\n   - Melempar `ValueError` jika kue yang diambil lebih banyak daripada kue yang ada di toples.\n4. `__str__(self) -> str`:\n   - Mengembalikan string yang berisi karakter emoji kue `\ud83c\udf6a` sebanyak jumlah kue di toples.\n5. `@property capacity`: Mengembalikan kapasitas maksimum toples.\n6. `@property size`: Mengembalikan jumlah kue yang saat ini ada di toples.",
    miniDrill: {
      title: "[PSet 8] Cookie Jar Class & Invariants Quick Check",
      starterCode: "class Jar:\n    def __init__(self, capacity: int = 12):\n        if not isinstance(capacity, int) or capacity < 0:\n            raise ValueError('Capacity must be non-negative integer')\n        self._capacity = capacity\n        self._size = 0\n\n    def __str__(self) -> str:\n        return '\ud83c\udf6a' * self._size\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "class Jar:\n    def __init__(self, capacity: int = 12):\n        if not isinstance(capacity, int) or capacity < 0:\n            raise ValueError('Capacity must be non-negative integer')\n        self._capacity = capacity\n        self._size = 0\n\n    def __str__(self) -> str:\n        return '\ud83c\udf6a' * self._size\n\n    def deposit(self, n: int) -> None:\n        if self._size + n > self._capacity:\n            raise ValueError('Exceeds capacity')\n        self._size += n\n\n    def withdraw(self, n: int) -> None:\n        if n > self._size:\n            raise ValueError('Not enough cookies')\n        self._size -= n\n\n    @property\n    def capacity(self) -> int:\n        return self._capacity\n\n    @property\n    def size(self) -> int:\n        return self._size\n\n# --- Verifikasi Uji Otomatis ---\n# jar = Jar(10)\n# assert jar.capacity == 10\n# assert jar.size == 0\n# jar.deposit(3)",
  },
  {
    slug: "cs50p-idiomatic-etc",
    epochNumber: 21,
    track: "explore-python",
    title: "[CS50P 09] Idiomatic Python & Generators",
    titleId: "[CS50P 09] Fitur Idiomatik Python & Generator",
    summary: "Write concise ML pipelines with type hints, generators, unpacking, and comprehensions.",
    summaryId: "Tulis alur Python idiomatik memakai generator yield, *args/**kwargs, dan comprehension.",
    prerequisites: ["cs50p-oop"],
    readingMinutes: 15,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_09_theory", "module_cs50p_09_etc"],
    markdownBody: "# CS50P Week 9: Et Cetera (Fitur Lanjutan Python)\n\nPada minggu penutup CS50P, kita mengeksplorasi berbagai fitur ekspresif dan idiomatik Python (*Pythonic idioms*) yang membuat kode lebih elegan, ringkas, dan efisien.\n\n---\n\n## 1. Tipe Data `set`\n\n`set` adalah kumpulan elemen tak berurut yang unik (menghapus duplikasi secara otomatis):\n\n```python\nhouses = set()\nhouses.add(\"Gryffindor\")\nhouses.add(\"Gryffindor\")\nprint(len(houses))  # Output: 1\n```\n\n---\n\n## 2. List & Dictionary Comprehensions\n\nMembuat list atau dict baru dalam satu baris ekspresi yang ekspresif:\n\n```python\nnumbers = [1, 2, 3, 4, 5]\nsquares = [x ** 2 for x in numbers if x % 2 == 0]\nprint(squares)  # [4, 16]\n```\n\n---\n\n## 3. Unpacking Argumen (`*args` dan `**kwargs`)\n\nOperator `*` membuka urutan elemen list/tuple, sedangkan `**` membuka pasangan kamus (*dictionary*):\n\n```python\ndef total(*args):\n    return sum(args)\n\nprint(total(10, 20, 30))  # 60\n```\n\n---\n\n## 4. Generator & Kata Kunci `yield`\n\nGenerator menghasilkan nilai satu per satu saat dibutuhkan (*lazy evaluation*), menghemat penggunaan memori RAM:\n\n```python\ndef count_up_to(max_val):\n    count = 1\n    while count <= max_val:\n        yield count\n        count += 1\n```",
    miniDrill: {
      title: "[CS50P 09] Idiomatic Python & Generators Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 20.1 Kuliah Teori: Fitur Idiomatik Python\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 20.1 Kuliah Teori: Fitur Idiomatik Python\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "cs50p-pset-9-generators",
    epochNumber: 22,
    track: "explore-python",
    title: "[PSet 9] Comprehensions & Fibonacci Yield",
    titleId: "[PSet 9] Latihan Comprehension & Generator Fibonacci",
    summary: "Stream memory-efficient mathematical sequences with Python yield generators.",
    summaryId: "Bangkitkan barisan matematis hemat memori menggunakan generator yield Python.",
    prerequisites: ["cs50p-idiomatic-etc", "cs50p-pset-8-cookie-jar"],
    readingMinutes: 13,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["cs50p_09_pset", "module_cs50p_09_etc"],
    markdownBody: "# CS50P Problem Set 9: Unpacking & Generator Pipeline\n\nPraktikkan konsep pemrosesan data lanjutan, unpacking, dan generator.\n\n---\n\n## Soal 1: Filter & Square Even Numbers\nImplementasikan fungsi `square_evens(numbers: list[int]) -> list[int]`:\n- Menggunakan *list comprehension* untuk menyaring hanya bilangan genap, lalu menguadratkannya.\n- Contoh: `[1, 2, 3, 4, 5, 6]` -> `[4, 16, 36]`.\n\n---\n\n## Soal 2: Fibonacci Generator\nImplementasikan generator `fibonacci(n: int)`:\n- Menghasilkan $n$ bilangan pertama dari deret Fibonacci ($0, 1, 1, 2, 3, 5, 8, \\dots$).\n- Harus menggunakan kata kunci `yield`.",
    miniDrill: {
      title: "[PSet 9] Comprehensions & Fibonacci Yield Quick Check",
      starterCode: "def square_evens(numbers: list[int]) -> list[int]:\n    # Kembalikan list kuadrat dari bilangan genap menggunakan list comprehension\n    pass\n\ndef fibonacci(n: int):\n    # Generator yang menghasilkan n bilangan pertama Fibonacci menggunakan yield\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# assert square_evens([1, 2, 3, 4, 5, 6]) == [4, 16, 36]",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "def square_evens(numbers: list[int]) -> list[int]:\n    # Kembalikan list kuadrat dari bilangan genap menggunakan list comprehension\n    pass\n\ndef fibonacci(n: int):\n    # Generator yang menghasilkan n bilangan pertama Fibonacci menggunakan yield\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# assert square_evens([1, 2, 3, 4, 5, 6]) == [4, 16, 36]\n# fib_gen = fibonacci(5)\n# assert list(fib_gen) == [0, 1, 1, 2, 3]\nprint('CS50P Week 9 assertions passed!')",
  },
  {
    slug: "numpy-broadcasting",
    epochNumber: 23,
    track: "explore-python",
    title: "NumPy Arrays & Broadcasting Rules",
    titleId: "Array NumPy & Aturan Broadcasting",
    summary: "Align multi-dimensional tensor axes using trailing dimension matching, axis reductions, and Z-score normalization.",
    summaryId: "Selaraskan sumbu tensor multidimensi memakai aturan trailing axis, reduksi, dan normalisasi Z-score.",
    prerequisites: ["python-memory-vectors"],
    readingMinutes: 14,
    datasetId: "uciml_iris",
    linkedSimulatorId: "numpy-sandbox",
    legacyIds: ["module_data_science", "ds_01_numpy_vectorization"],
    markdownBody: `## Trailing Axis Alignment

Broadcasting stretches size-1 axes virtually without copying bytes in memory. Two shapes are compatible when, comparing from right to left (trailing dimensions first), each pair is either equal or one of them equals \`1\`.

### Feature Standardization (Z-Score)

Standardizing columns of $X \\in \\mathbb{R}^{N \\times d}$ subtracts a row vector of column means $\\mu \\in \\mathbb{R}^{1 \\times d}$ and divides by column standard deviations $\\sigma \\in \\mathbb{R}^{1 \\times d}$:

$$X_{\\text{norm}} = \\frac{X - \\mu}{\\sigma}, \\quad \\mu_j = \\frac{1}{N} \\sum_{i=1}^N X_{ij}$$

Setting \`keepdims=True\` guarantees shapes stay \`(1, d)\` or \`(N, 1)\`, preventing silent accidental broadcasting across the wrong axis.`,
    paperToCode: {
      title: "Broadcasting Standardization & Pairwise Distances",
      codeLines: [
        "import numpy as np",
        "X = np.array([[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]])",
        "mu = X.mean(axis=0, keepdims=True)",
        "sigma = X.std(axis=0, keepdims=True)",
        "X_norm = (X - mu) / np.where(sigma == 0, 1.0, sigma)",
        "diff = X_norm[:, None, :] - X_norm[None, :, :]",
        "dists = np.linalg.norm(diff, axis=-1)",
      ],
      segments: [
        {
          id: "seg-mean",
          heading: "1. Column Statistics",
          proseMarkdown: "Compute column means $\\mu \\in \\mathbb{R}^{1 \\times d}$ and standard deviations $\\sigma \\in \\mathbb{R}^{1 \\times d}$ while preserving rank-2 shape.",
          codeLineRange: [3, 4],
        },
        {
          id: "seg-z",
          heading: "2. Broadcasted Normalization",
          proseMarkdown: "Subtract $\\mu$ and divide by $\\sigma$ safely across every row via `(N, d)` against `(1, d)` broadcasting.",
          codeLineRange: [5, 5],
        },
        {
          id: "seg-dist",
          heading: "3. Pairwise 3D Tensor Difference",
          proseMarkdown: "Insert singleton dimensions \`[:, None, :]\` and \`[None, :, :]\` so \`diff\` resolves to shape \`(N, N, d)\`, then contract along the last axis.",
          codeLineRange: [6, 7],
        },
      ],
    },
    miniDrill: {
      title: "Center a 2D Batch Tensor",
      starterCode: `import numpy as np

X = np.array([[2.0, 10.0], [4.0, 20.0], [6.0, 30.0]])
centered = X - X.mean(axis=0, keepdims=True)
print("Shape:", centered.shape, "Column means:", centered.mean(axis=0))`,
      expectedNote: "Shape: (3, 2), Column means: [0. 0.]",
    },
    starterNotebookCode: `import numpy as np

X = np.array([[45.0, 2.0], [72.0, 3.0], [110.0, 4.0], [36.0, 1.0]])
mu = X.mean(axis=0, keepdims=True)
sigma = X.std(axis=0, keepdims=True)
X_std = (X - mu) / sigma
print("Standardized shape:", X_std.shape)
print("Column means:", np.round(X_std.mean(axis=0), 6))
print("Column stds:", np.round(X_std.std(axis=0), 6))`,
  },
  {
    slug: "pandas-data-cleaning",
    epochNumber: 24,
    track: "explore-python",
    title: "Pandas Cleaning & Group Imputation",
    titleId: "Pembersihan Data Pandas & Imputasi Grup",
    summary: "Handle missing values cleanly with group-conditional imputation, type coercion, and leakage-aware transforms.",
    summaryId: "Tangani nilai kosong secara bersih dengan imputasi berbasis grup, konversi tipe, dan transformasi aman.",
    prerequisites: ["numpy-broadcasting"],
    readingMinutes: 14,
    datasetId: "linear_housing",
    legacyIds: ["ds_02_pandas_eda", "data-pandas"],
    markdownBody: `## Missingness Patterns

Before replacing \`NaN\` values, check whether missingness is uniform or concentrated within specific subgroups. Replacing missing house square-footage with a global median blurs differences across neighborhoods.

### Group-Wise Imputation

In \`pandas\`, \`groupby(...).transform("median")\` computes the statistic inside each subgroup and aligns the result index back to the original rows:

\`\`\`python
df["area_filled"] = df["area"].fillna(
    df.groupby("neighborhood")["area"].transform("median")
)
\`\`\`

Always compute imputation medians solely from the training fold, then map those learned group medians onto validation and test splits.`,
    miniDrill: {
      title: "Group Mean Imputation",
      starterCode: `import pandas as pd

df = pd.DataFrame({"grp": ["A", "A", "B", "B"], "val": [10.0, None, 40.0, 60.0]})
df["filled"] = df["val"].fillna(df.groupby("grp")["val"].transform("mean"))
print(df["filled"].tolist())`,
      expectedNote: "Expected: [10.0, 10.0, 40.0, 60.0]",
    },
    starterNotebookCode: `import pandas as pd

df = pd.DataFrame({
    "district": ["North", "North", "South", "South", "South"],
    "rooms": [2, 3, 4, None, 2],
    "price": [210, 290, 410, 380, 225],
})
df["rooms"] = df["rooms"].fillna(df.groupby("district")["rooms"].transform("median"))
print(df)`,
  },
  {
    slug: "exploratory-statistics",
    epochNumber: 25,
    track: "explore-python",
    title: "EDA, Outliers & Covariance Matrices",
    titleId: "Analisis Eksploratif, Outlier & Matriks Kovarians",
    summary: "Detect skewed anomalies with Z-scores and IQR fences, and compute sample covariance matrices in code.",
    summaryId: "Deteksi anomali dengan batas Z-score dan IQR, serta hitung matriks kovarians sampel dalam kode.",
    prerequisites: ["pandas-data-cleaning"],
    readingMinutes: 15,
    datasetId: "uciml_iris",
    legacyIds: ["ioai_04_eda_python_tools", "ioai_03_stats_probability"],
    markdownBody: `## Robust vs Parametric Outlier Filters

Mean and standard deviation shift strongly under extreme anomalies. For skewed distributions, use the **Interquartile Range** ($\\text{IQR} = Q_3 - Q_1$):

$$[Q_1 - 1.5 \\cdot \\text{IQR}, \\quad Q_3 + 1.5 \\cdot \\text{IQR}]$$

When features are approximately symmetric, Z-score thresholding flags points satisfying $|x_i - \\mu| / \\sigma > k$ (typically $k = 3$).

### Sample Covariance Matrix

Given centered features $X_c = X - \\mu$, the unbiased sample covariance matrix captures pairwise linear co-variation:

$$\\Sigma = \\frac{1}{N - 1} X_c^T X_c \\in \\mathbb{R}^{d \\times d}$$`,
    miniDrill: {
      title: "Covariance Diagonal Variance Check",
      starterCode: `import numpy as np

X = np.array([[1.0, 2.0], [2.0, 4.0], [3.0, 6.0]])
Xc = X - X.mean(axis=0, keepdims=True)
cov = (Xc.T @ Xc) / (len(X) - 1)
print(np.round(cov, 4))`,
      expectedNote: "Symmetric 2x2 covariance matrix with diagonal [1.0, 4.0]",
    },
    starterNotebookCode: `import numpy as np

X = np.array([[5.1, 3.5], [4.9, 3.0], [6.3, 3.3], [7.1, 3.0], [5.8, 2.7]])
Xc = X - X.mean(axis=0, keepdims=True)
cov_matrix = (Xc.T @ Xc) / (X.shape[0] - 1)
print("Covariance shape:", cov_matrix.shape)
print(np.round(cov_matrix, 4))`,
  },
  {
    slug: "data-splitting-leakage",
    epochNumber: 26,
    track: "explore-python",
    title: "Stratified Splitting & Data Leakage",
    titleId: "Stratified Split & Pencegahan Kebocoran Data",
    summary: "Prevent validation leakage in scalers and encoders, and preserve rare class ratios via stratified splits.",
    summaryId: "Cegah kebocoran validasi pada scaler dan encoder, serta jaga proporsi kelas langka lewat stratified split.",
    prerequisites: ["exploratory-statistics"],
    readingMinutes: 12,
    datasetId: "uciml_iris",
    linkedSimulatorId: "bias-variance",
    legacyIds: ["data-fe"],
    markdownBody: `## How Preprocessing Leaks Test Information

Fitting a \`StandardScaler\`, \`SimpleImputer\`, or \`OneHotEncoder\` on the full dataset before \`train_test_split\` leaks test-set mean, variance, and category counts into training.

Always isolate preprocessing inside a \`Pipeline\`:
1. Split indices first (\`StratifiedKFold\` for imbalanced classification, \`TimeSeriesSplit\` for temporal data).
2. Call \`.fit_transform(X_train)\` only on training folds.
3. Call \`.transform(X_val)\` using the frozen training parameters.

### Stratified Class Balance

If a dataset contains 90% negative and 10% positive labels, random sampling on small data can omit positives from a fold. Stratification guarantees each fold mirrors the exact target distribution.`,
    miniDrill: {
      title: "Leakage-Free Pipeline Check",
      starterCode: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split

X, y = load_iris(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
pipe = make_pipeline(StandardScaler(), LogisticRegression(max_iter=300)).fit(X_tr, y_tr)
print("Test accuracy:", round(float(pipe.score(X_te, y_te)), 4))`,
      expectedNote: "Prints Test accuracy near 0.9333 to 1.0",
    },
    starterNotebookCode: `import numpy as np
from sklearn.datasets import load_iris
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

X, y = load_iris(return_X_y=True)
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
pipe = make_pipeline(StandardScaler(), LogisticRegression(max_iter=300))
scores = cross_val_score(pipe, X, y, cv=cv)
print("5-fold stratified accuracy:", np.round(scores, 4), "Mean:", round(float(scores.mean()), 4))`,
  },
  {
    slug: "linear-algebra-matrices",
    epochNumber: 27,
    track: "optimize-code",
    title: "Linear Algebra & SVD in Code",
    titleId: "Aljabar Linear & Dekomposisi SVD",
    summary: "Connect matrix rank, eigenvalues, and Singular Value Decomposition directly to PCA and dimensionality reduction.",
    summaryId: "Hubungkan rank matriks, eigenvalue, dan SVD langsung ke reduksi dimensi PCA.",
    prerequisites: ["py-bigo-complexity", "numpy-broadcasting"],
    readingMinutes: 16,
    datasetId: "uciml_iris",
    linkedSimulatorId: "pca",
    legacyIds: ["module_ioai_foundations", "ioai_01_linear_algebra", "math-linalg"],
    markdownBody: `## Rank, Singularity, and Orthogonal Projections

A square matrix $A \\in \\mathbb{R}^{n \\times n}$ has a unique inverse $A^{-1}$ if and only if $\\det(A) \\neq 0$ (full rank $n$). When columns are linearly dependent, at least one eigenvalue is zero and $A$ collapses a subspace to zero.

### Singular Value Decomposition (SVD)

Every real matrix $X \\in \\mathbb{R}^{N \\times d}$ decomposes into orthogonal directions and non-negative singular values:

$$X = U \\Sigma V^T$$

For centered data $X_c$, the right singular vectors $V$ match the eigenvectors of $X_c^T X_c$, and the variance explained along component $k$ is proportional to $\\sigma_k^2 / \\sum_j \\sigma_j^2$.`,
    miniDrill: {
      title: "Explained Variance Ratio via SVD",
      starterCode: `import numpy as np

X = np.array([[1.0, 2.1], [2.0, 3.9], [3.0, 6.2], [4.0, 7.8]])
Xc = X - X.mean(axis=0)
_, s, _ = np.linalg.svd(Xc, full_matrices=False)
ratios = (s ** 2) / np.sum(s ** 2)
print("Variance ratio:", np.round(ratios, 4))`,
      expectedNote: "First component explains > 99% of variance",
    },
    starterNotebookCode: `import numpy as np

rng = np.random.default_rng(42)
X = rng.normal(size=(80, 4))
X[:, 1] = 2.5 * X[:, 0] + 0.1 * rng.normal(size=80)
Xc = X - X.mean(axis=0)
U, s, Vt = np.linalg.svd(Xc, full_matrices=False)
explained = (s ** 2) / np.sum(s ** 2)
print("Singular values:", np.round(s, 3))
print("Explained ratio:", np.round(explained, 4))`,
  },
  {
    slug: "multivariate-calculus-gradients",
    epochNumber: 28,
    track: "optimize-code",
    title: "Multivariate Calculus & Gradients",
    titleId: "Kalkulus Multivariat & Vektor Gradien",
    summary: "Derive partial derivatives, Jacobians, and Hessians for scalar loss surfaces and verify numerically with finite differences.",
    summaryId: "Turunkan turunan parsial, Jacobian, dan Hessian untuk fungsi loss lalu verifikasi secara numerik.",
    prerequisites: ["linear-algebra-matrices"],
    readingMinutes: 16,
    datasetId: "linear_housing",
    linkedSimulatorId: "gradient-descent",
    legacyIds: ["ioai_02_calculus_optimization", "math-calc"],
    markdownBody: `## Gradient Direction and Steepest Descent

For a differentiable loss $\\mathcal{L}(\\mathbf{w}): \\mathbb{R}^d \\to \\mathbb{R}$, the gradient vector stacks every partial derivative:

$$\\nabla_{\\mathbf{w}} \\mathcal{L}(\\mathbf{w}) = \\begin{bmatrix} \\frac{\\partial \\mathcal{L}}{\\partial w_1} & \\cdots & \\frac{\\partial \\mathcal{L}}{\\partial w_d} \\end{bmatrix}^T$$

Because directional derivative $D_{\\mathbf{u}} \\mathcal{L} = \\nabla \\mathcal{L} \\cdot \\mathbf{u}$ is minimized when $\\mathbf{u}$ points along $-\\nabla \\mathcal{L}$, stepping opposite the gradient yields the steepest local decrease.

### Finite-Difference Gradient Check

Before trusting any analytical gradient implementation, verify each coordinate against central finite differences:

$$\\frac{\\partial \\mathcal{L}}{\\partial w_j} \\approx \\frac{\\mathcal{L}(\\mathbf{w} + \\epsilon \\mathbf{e}_j) - \\mathcal{L}(\\mathbf{w} - \\epsilon \\mathbf{e}_j)}{2\\epsilon}$$`,
    paperToCode: {
      title: "Analytical MSE Gradient vs Finite Differences",
      codeLines: [
        "import numpy as np",
        "def mse_loss(X, y, w):",
        "    err = X @ w - y",
        "    return float(np.mean(err ** 2))",
        "def mse_grad(X, y, w):",
        "    err = X @ w - y",
        "    return (2.0 / len(X)) * (X.T @ err)",
        "X = np.array([[1.0, 2.0], [3.0, 1.0], [2.0, 4.0]])",
        "y = np.array([5.0, 5.0, 10.0])",
        "w = np.array([0.5, 0.5])",
        "g_analytic = mse_grad(X, y, w)",
      ],
      segments: [
        {
          id: "seg-obj",
          heading: "1. Mean Squared Error Objective",
          proseMarkdown: "Evaluate scalar empirical risk $\\mathcal{L}(w) = \\frac{1}{N} \\|Xw - y\\|_2^2$.",
          codeLineRange: [2, 4],
        },
        {
          id: "seg-grad",
          heading: "2. Matrix Calculus Gradient",
          proseMarkdown: "Differentiate with respect to $w$: $\\nabla_w \\mathcal{L} = \\frac{2}{N} X^T (Xw - y)$.",
          codeLineRange: [5, 7],
        },
        {
          id: "seg-eval",
          heading: "3. Sample Evaluation",
          proseMarkdown: "Compute the analytical gradient vector on concrete matrix `X` and verify shapes match `w`.",
          codeLineRange: [8, 11],
        },
      ],
    },
    miniDrill: {
      title: "Numerical Gradient Verification",
      starterCode: `import numpy as np

f = lambda w: (w - 3.5) ** 2 + 2.0
w = 1.5
eps = 1e-6
num_grad = (f(w + eps) - f(w - eps)) / (2 * eps)
print("Analytical:", 2 * (w - 3.5), "Numerical:", round(num_grad, 6))`,
      expectedNote: "Both equal -4.0",
    },
    starterNotebookCode: `import numpy as np

X = np.array([[1.0, 1.0], [1.0, 2.0], [1.0, 3.0]])
y = np.array([3.0, 5.0, 7.0])
w = np.array([0.2, 0.4])

grad = (2.0 / len(X)) * (X.T @ (X @ w - y))
eps = 1e-6
num_grad = np.zeros_like(w)
for j in range(len(w)):
    e = np.zeros_like(w)
    e[j] = eps
    l_plus = np.mean((X @ (w + e) - y) ** 2)
    l_minus = np.mean((X @ (w - e) - y) ** 2)
    num_grad[j] = (l_plus - l_minus) / (2 * eps)

print("Analytical:", np.round(grad, 6))
print("Numerical: ", np.round(num_grad, 6))`,
  },
  {
    slug: "probability-bayes-theorem",
    epochNumber: 29,
    track: "optimize-code",
    title: "Probability & Bayes Theorem",
    titleId: "Teori Peluang, Variabel Acak & Teorema Bayes",
    summary: "Compute conditional posteriors, variance, and expectations for statistical ML estimators.",
    summaryId: "Hitung probabilitas bersyarat, ekspektasi, dan inferensi Bayes untuk model ML.",
    prerequisites: ["linear-algebra-matrices"],
    readingMinutes: 16,
    datasetId: "uciml_iris",
    linkedSimulatorId: "dataset-anatomy",
    legacyIds: ["ioai_03_stats_probability", "module_ioai_foundations"],
    markdownBody: "# Teori Peluang, Variabel Acak, & Distribusi\n\nStatistika dan teori peluang memberikan kerangka ilmiah untuk memodelkan ketidakpastian (*uncertainty*) dalam data, mengestimasi probabilitas kejadian, dan mengevaluasi keandalan model kecerdasan buatan.\n\n---\n\n## 1. Aturan Dasar Probabilitas & Teorema Bayes\n\n### Aksioma Kolmogorov & Aturan Penjumlahan\nUntuk dua kejadian $A$ dan $B$:\n$$P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$$\n\n### Probabilitas Bersyarat & Teorema Bayes\n$$P(A|B) = \\frac{P(B|A) \\cdot P(A)}{P(B)}$$\n- $P(A)$: Prior probability (keyakinan awal sebelum melihat data).\n- $P(B|A)$: Likelihood (peluang munculnya data $B$ bila hipotesis $A$ benar).\n- $P(A|B)$: Posterior probability (keyakinan setelah memperhitungkan data bukti $B$).\n\n---\n\n## 2. Distribusi Probabilitas Teoretis\n\n### 1. Distribusi Normal / Gaussian (Kontinu)\nDistribusi simetris berbentuk lonceng yang paling fundamental dalam fenomena alam:\n$$f(x) = \\frac{1}{\\sigma \\sqrt{2\\pi}} \\exp\\left( -\\frac{(x - \\mu)^2}{2\\sigma^2} \\right)$$\nDi mana $\\mu$ adalah nilai rata-rata (*mean*) dan $\\sigma^2$ adalah varians.\n\n### 2. Distribusi Binomial (Diskrit)\nMemodelkan jumlah keberhasilan $k$ dari $n$ percobaan Bernoulli independen dengan peluang sukses $p$:\n$$P(X = k) = \\binom{n}{k} p^k (1 - p)^{n-k}$$\n\n### 3. Distribusi Poisson (Diskrit)\nMemodelkan frekuensi kemunculan kejadian langka dalam rentang waktu atau ruang tertentu:\n$$P(X = k) = \\frac{\\lambda^k e^{-\\lambda}}{k!}$$\n\n---\n\n## 3. Korelasi Pearson vs Kausalitas\n\nKoefisien korelasi Pearson ($r$) mengukur kekuatan hubungan linear antara dua variabel:\n$$r = \\frac{\\sum (X_i - \\bar{X})(Y_i - \\bar{Y})}{\\sqrt{\\sum (X_i - \\bar{X})^2 \\sum (Y_i - \\bar{Y})^2}}$$\n- $r = 1$: Hubungan linear positif sempurna.\n- $r = -1$: Hubungan linear negatif sempurna.\n- $r = 0$: Tidak ada hubungan linear.\n\n> [!WARNING]\n> **Korelasi Bukan Kausalitas**: Dua variabel yang memiliki korelasi tinggi ($r \\approx 1$) belum tentu saling menyebabkan. Bisa terdapat variabel pengganggu (*confounding factor*).",
    miniDrill: {
      title: "Probability & Bayes Theorem Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 6.3 Teori Peluang, Variabel Acak, & Teorema Bayes\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 6.3 Teori Peluang, Variabel Acak, & Teorema Bayes\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "gradient-descent-optimization",
    epochNumber: 30,
    track: "optimize-code",
    title: "Gradient Descent & Convergence Stability",
    titleId: "Gradient Descent & Kestabilan Konvergensi",
    summary: "Analyze learning rate divergence bounds, step decay, and momentum updates across ill-conditioned loss valleys.",
    summaryId: "Analisis batas divergensi learning rate, peluruhan langkah, dan pembaruan momentum pada lembah curam.",
    prerequisites: ["multivariate-calculus-gradients"],
    readingMinutes: 15,
    datasetId: "linear_housing",
    linkedSimulatorId: "optimizer-race",
    legacyIds: ["ml_01_linear_models"],
    markdownBody: `## Step Size Stability Bound

For an $L$-smooth convex function (whose Hessian eigenvalues satisfy $\\lambda_{\\max}(H) \\le L$), fixed-step gradient descent converges when:

$$0 < \\eta < \\frac{2}{L}$$

If $\\eta > \\frac{2}{L}$, iterates overshoot the valley floor on every step and diverge exponentially.

### Momentum Acceleration

In narrow ravines where curvature differs sharply across axes, classical momentum damps orthogonal oscillation:

$$v_t = \\beta v_{t-1} + \\nabla_\\theta \\mathcal{L}(\\theta_t), \\quad \\theta_{t+1} = \\theta_t - \\eta v_t$$`,
    paperToCode: {
      title: "Batch Gradient Descent Loop in NumPy",
      codeLines: [
        "import numpy as np",
        "def gradient_descent(X, y, lr=0.05, epochs=100):",
        "    w = np.zeros(X.shape[1])",
        "    losses = []",
        "    for _ in range(epochs):",
        "        err = X @ w - y",
        "        losses.append(float(np.mean(err ** 2)))",
        "        grad = (2.0 / len(X)) * (X.T @ err)",
        "        w = w - lr * grad",
        "    return w, losses",
      ],
      segments: [
        {
          id: "seg-init",
          heading: "1. Zero Weight Initialization",
          proseMarkdown: "Initialize parameter vector $w \\in \\mathbb{R}^d$ matching the feature column count.",
          codeLineRange: [2, 4],
        },
        {
          id: "seg-err",
          heading: "2. Forward Residual & MSE",
          proseMarkdown: "Evaluate current predictions $Xw$ and record scalar loss $\\frac{1}{N} \\|Xw - y\\|_2^2$.",
          codeLineRange: [6, 7],
        },
        {
          id: "seg-upd",
          heading: "3. Steepest Descent Step",
          proseMarkdown: "Compute $\\nabla_w \\mathcal{L}$ and move opposite the gradient scaled by $\\eta$.",
          codeLineRange: [8, 9],
        },
      ],
    },
    miniDrill: {
      title: "Test Overshooting Learning Rate",
      starterCode: `w = 1.0
for lr in [0.2, 1.1]:
    x = w
    for _ in range(5):
        x = x - lr * (2 * x)
    print(f"lr={lr} -> final x={x:.4f}")`,
      expectedNote: "lr=0.2 converges toward 0; lr=1.1 oscillates and grows",
    },
    starterNotebookCode: `import numpy as np

X = np.array([[1.0, 1.0], [1.0, 2.0], [1.0, 3.0], [1.0, 4.0]])
y = np.array([3.0, 5.0, 7.0, 9.0])  # True weights: [1.0, 2.0]

w = np.zeros(2)
lr = 0.08
for epoch in range(150):
    err = X @ w - y
    grad = (2.0 / len(X)) * (X.T @ err)
    w = w - lr * grad

print("Recovered weights:", np.round(w, 4))`,
  },
  {
    slug: "feature-scaling-pca",
    epochNumber: 31,
    track: "optimize-code",
    title: "Feature Scaling & PCA Reduction",
    titleId: "Normalisasi Fitur & Reduksi Dimensi PCA",
    summary: "Compare Standardization vs Min-Max scaling and project high-dimensional covariance eigenvectors.",
    summaryId: "Bandingkan StandardScaler vs Min-Max serta reduksi dimensi memakai matriks kovarians PCA.",
    prerequisites: ["probability-bayes-theorem", "exploratory-statistics"],
    readingMinutes: 16,
    datasetId: "uciml_iris",
    linkedSimulatorId: "vector-geometry-lab",
    legacyIds: ["ioai_05_preprocessing_pca", "module_ioai_machine_learning"],
    markdownBody: "# Praproses Data, Skalasi, & Reduksi Dimensi PCA\n\nKualitas data menentukan batas atas performa model machine learning (*Garbage In, Garbage Out*). Tahap praproses data mempersiapkan fitur numerik dan kategorikal ke format representasi yang stabil untuk komputasi numerik.\n\n---\n\n## 1. Penanganan Nilai Hilang (Missing Values)\n\n- **Penghapusan (Dropping)**: Menghapus baris/kolom dengan nilai hilang jika proporsinya $< 5\\%$ atau tidak informatif.\n- **Imputasi Statistik**: Mengisi nilai hilang dengan Mean (untuk data terdistribusi normal) atau Median (untuk data condong / banyak outlier).\n- **Imputasi Berbasis Model**: Menggunakan KNN Imputer atau regresi iteratif.\n\n---\n\n## 2. Normalisasi & Standarisasi Fitur\n\n### Standarisasi Z-Score\nMentransformasi fitur sehingga memiliki $\\mu = 0$ dan $\\sigma = 1$:\n$$z = \\frac{x - \\mu}{\\sigma}$$\nWajib digunakan untuk algoritma berbasis jarak (KNN, K-Means) dan model berbasis gradient descent (Logistic Regression, Neural Networks).\n\n### Min-Max Normalization (Rescaling)\nMemetakan nilai fitur ke dalam rentang tertutup $[0, 1]$:\n$$x_{\\text{norm}} = \\frac{x - x_{\\min}}{x_{\\max} - x_{\\min}}$$\n\n---\n\n## 3. Reduksi Dimensi dengan PCA (Principal Component Analysis)\n\nPrincipal Component Analysis (PCA) adalah teknik reduksi dimensi linear tanpa supervisi (*unsupervised*) yang memproyeksikan data ke arah varians maksimum.\n\n### Langkah Matematis PCA:\n1. **Pusatkan Data**: Kurangkan setiap fitur dengan rata-ratanya: $\\mathbf{X}_{\\text{centered}} = \\mathbf{X} - \\bar{\\mathbf{X}}$.\n2. **Hitung Matriks Kovarians**:\n   $$\\mathbf{C} = \\frac{1}{n-1} \\mathbf{X}^T \\mathbf{X}$$\n3. **Dekomposisi Eigen**:\n   $$\\mathbf{C} \\mathbf{v}_i = \\lambda_i \\mathbf{v}_i$$\n   Di mana $\\lambda_i$ mengukur besarnya varians yang dijelaskan oleh komponen utama $\\mathbf{v}_i$.\n4. **Proyeksikan Data**: Pilih $k$ eigenvector dengan eigenvalue terbesar $\\mathbf{W} = [\\mathbf{v}_1, \\dots, \\mathbf{v}_k]$:\n   $$\\mathbf{Z} = \\mathbf{X} \\mathbf{W}$$",
    miniDrill: {
      title: "Feature Scaling & PCA Reduction Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 7.1 Normalisasi Fitur & Reduksi Dimensi PCA\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 7.1 Normalisasi Fitur & Reduksi Dimensi PCA\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "loss-functions-regularization",
    epochNumber: 32,
    track: "optimize-code",
    title: "Loss Stability, Softmax & Regularization",
    titleId: "Stabilitas Loss, Softmax & Regularisasi",
    summary: "Apply the log-sum-exp trick to stabilize Softmax Cross-Entropy and compare L1 sparsity against L2 shrinkage.",
    summaryId: "Terapkan trik log-sum-exp untuk menstabilkan Softmax Cross-Entropy dan bandingkan penalti L1 vs L2.",
    prerequisites: ["gradient-descent-optimization"],
    readingMinutes: 15,
    datasetId: "classification_credit",
    linkedSimulatorId: "threshold-roc",
    legacyIds: ["ioai_07_regression_regularization"],
    markdownBody: `## Numerical Stability via Log-Sum-Exp

Evaluating $\\exp(z_i)$ directly on large logits (such as $z_i = 1000$) overflows IEEE float64 to \`inf\`. Subtracting $m = \\max_j z_j$ leaves all exponents $\\le 0$ without altering the ratio:

$$\\log \\sum_j e^{z_j} = m + \\log \\sum_j e^{z_j - m}$$

### L2 vs L1 Penalties

Adding $\\frac{\\lambda}{2}\\|w\\|_2^2$ adds $\\lambda w$ to the gradient, shrinking collinear weights smoothly toward zero (Ridge). Using $\\lambda \\|w\\|_1$ yields corner solutions where irrelevant coordinates become exact zeros (LASSO).`,
    paperToCode: {
      title: "Numerically Stable Log-Softmax & L2 Gradient",
      codeLines: [
        "import numpy as np",
        "def stable_log_softmax(logits):",
        "    m = np.max(logits, axis=-1, keepdims=True)",
        "    shifted = logits - m",
        "    log_sum = np.log(np.sum(np.exp(shifted), axis=-1, keepdims=True))",
        "    return shifted - log_sum",
        "def l2_reg_grad(X, y, w, lam):",
        "    err = X @ w - y",
        "    return (2.0 / len(X)) * (X.T @ err) + 2.0 * lam * w",
      ],
      segments: [
        {
          id: "seg-shift",
          heading: "1. Max Shift Invariance",
          proseMarkdown: "Subtract row-wise maximum $m$ so the largest shifted logit is $0.0$, guaranteeing $\\exp(\\cdot) \\le 1.0$.",
          codeLineRange: [3, 4],
        },
        {
          id: "seg-logsum",
          heading: "2. Log-Probability Output",
          proseMarkdown: "Subtract $\\log \\sum e^{z - m}$ from the shifted logits to compute exact log-probabilities.",
          codeLineRange: [5, 6],
        },
        {
          id: "seg-l2",
          heading: "3. Ridge Gradient Term",
          proseMarkdown: "Differentiating $\\lambda \\|w\\|_2^2$ adds $2\\lambda w$ directly to the MSE weight gradient.",
          codeLineRange: [7, 9],
        },
      ],
    },
    miniDrill: {
      title: "Extreme Logit Stability",
      starterCode: `import numpy as np

logits = np.array([1000.0, 1001.0, 999.0])
m = np.max(logits)
probs = np.exp(logits - m) / np.sum(np.exp(logits - m))
print("Probabilities:", np.round(probs, 4), "Sum:", probs.sum())`,
      expectedNote: "No NaN/inf; probabilities ~ [0.2447, 0.6652, 0.0900]",
    },
    starterNotebookCode: `import numpy as np

logits = np.array([[1000.0, 1001.0, 999.0], [2.0, 2.0, 2.0]])
m = np.max(logits, axis=1, keepdims=True)
exp_s = np.exp(logits - m)
probs = exp_s / np.sum(exp_s, axis=1, keepdims=True)
print("Stable softmax rows:\n", np.round(probs, 4))`,
  },
  {
    slug: "complexity-validation-tuning",
    epochNumber: 33,
    track: "optimize-code",
    title: "Metrics, ROC-AUC & Cross-Validation",
    titleId: "Metrik Evaluasi, ROC-AUC & Validasi Silang",
    summary: "Evaluate imbalanced classifiers with Precision, Recall, F1, ROC-AUC ranking probabilities, and k-fold validation.",
    summaryId: "Evaluasi klasifikasi tidak seimbang dengan Precision, Recall, F1, peringkat ROC-AUC, dan validasi k-fold.",
    prerequisites: ["feature-scaling-pca", "data-splitting-leakage"],
    readingMinutes: 14,
    datasetId: "classification_credit",
    linkedSimulatorId: "threshold-roc",
    legacyIds: ["ml_02_classification_metrics", "ioai_06_classification_eval"],
    markdownBody: `## Accuracy Traps Under Imbalance

If 98% of samples belong to the negative class, a trivial constant classifier reaches 98% accuracy while detecting zero positive cases. Use Precision, Recall, and F1-Score:

$$F_1 = \\frac{2 \\cdot TP}{2 \\cdot TP + FP + FN}$$

### Probabilistic Interpretation of ROC-AUC

ROC-AUC measures the probability that a randomly selected positive sample receives a strictly higher predicted score than a randomly selected negative sample (with ties counted as $0.5$):

$$\\text{AUC} = \\frac{1}{|\\mathcal{P}||\\mathcal{N}|} \\sum_{i \\in \\mathcal{P}} \\sum_{j \\in \\mathcal{N}} \\left( \\mathbb{I}(s_i > s_j) + \\frac{1}{2} \\mathbb{I}(s_i = s_j) \\right)$$`,
    miniDrill: {
      title: "Compute F1 & Pairwise ROC-AUC",
      starterCode: `tp, fp, fn = 40, 10, 10
prec = tp / (tp + fp)
rec = tp / (tp + fn)
f1 = 2 * prec * rec / (prec + rec)
print("F1:", round(f1, 4))`,
      expectedNote: "Prints F1: 0.8",
    },
    starterNotebookCode: `def pairwise_auc(y_true, scores):
    pos = [s for y, s in zip(y_true, scores) if y == 1]
    neg = [s for y, s in zip(y_true, scores) if y == 0]
    wins = 0.0
    for p in pos:
        for n in neg:
            if p > n:
                wins += 1.0
            elif p == n:
                wins += 0.5
    return wins / (len(pos) * len(neg))

print("ROC-AUC:", round(pairwise_auc([1, 0, 1, 0], [0.9, 0.4, 0.7, 0.8]), 4))`,
  },
  {
    slug: "classification-metrics-precision",
    epochNumber: 34,
    track: "optimize-code",
    title: "Classification Metrics & F1-Score",
    titleId: "Evaluasi Metrik: Presisi, Recall & F1-Score",
    summary: "Analyze confusion matrices, precision-recall tradeoffs, and harmonic mean scoring on imbalanced data.",
    summaryId: "Analisis confusion matrix, tradeoff precision-recall, dan F1-score pada kelas tidak seimbang.",
    prerequisites: ["linear-algebra-matrices"],
    readingMinutes: 15,
    datasetId: "titanic",
    linkedSimulatorId: "threshold-roc-lab",
    legacyIds: ["ml_02_classification_metrics", "module_machine_learning"],
    markdownBody: "# Evaluasi Metrik Klasifikasi: Presisi, Recall, & F1-Score\n\n## Matriks Kebingungan (Confusion Matrix)\n\nPada klasifikasi biner, hasil prediksi dibagi menjadi empat kuadran:\n- **TP (True Positive):** Positif diprediksi Positif\n- **FP (False Positive):** Negatif diprediksi Positif\n- **FN (False Negative):** Positif diprediksi Negatif\n- **TN (True Negative):** Negatif diprediksi Negatif\n\n### Rumus Matematis\n\n$$\\text{Precision} = \\frac{\\text{TP}}{\\text{TP} + \\text{FP}}$$\n\n$$\\text{Recall} = \\frac{\\text{TP}}{\\text{TP} + \\text{FN}}$$\n\n$$F_1 = 2 \\cdot \\frac{\\text{Precision} \\cdot \\text{Recall}}{\\text{Precision} + \\text{Recall}} = \\frac{2\\text{TP}}{2\\text{TP} + \\text{FP} + \\text{FN}}$$\n\n## Tantangan\nImplementasikan `calculate_f1_score(tp, fp, fn)` mengembalikan nilai $F_1$ float.",
    miniDrill: {
      title: "Classification Metrics & F1-Score Quick Check",
      starterCode: "def calculate_f1_score(tp: int, fp: int, fn: int) -> float:\n    # Hitung nilai F1-Score dari True Positive, False Positive, dan False Negative\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# assert round(calculate_f1_score(80, 20, 10), 4) == 0.8421\n# assert calculate_f1_score(0, 10, 10) == 0.0\nprint('F1-Score assertions passed!')",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "def calculate_f1_score(tp: int, fp: int, fn: int) -> float:\n    # Hitung nilai F1-Score dari True Positive, False Positive, dan False Negative\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# assert round(calculate_f1_score(80, 20, 10), 4) == 0.8421\n# assert calculate_f1_score(0, 10, 10) == 0.0\nprint('F1-Score assertions passed!')",
  },
  {
    slug: "roc-auc-f1-evaluation",
    epochNumber: 35,
    track: "optimize-code",
    title: "ROC-AUC & Threshold Calibration",
    titleId: "Model Klasifikasi, Kurva ROC-AUC & Kalibrasi",
    summary: "Sweep probability thresholds across TPR/FPR manifolds and benchmark model calibration.",
    summaryId: "Evaluasi kurva ROC-AUC, kalibrasi probabilitas, dan pemilihan threshold optimal.",
    prerequisites: ["classification-metrics-precision", "complexity-validation-tuning"],
    readingMinutes: 16,
    datasetId: "titanic",
    linkedSimulatorId: "threshold-roc-lab",
    legacyIds: ["ioai_06_classification_eval", "module_ioai_machine_learning"],
    markdownBody: "# Model Klasifikasi & Metrik Evaluasi Komprehensif\n\nKlasifikasi adalah tugas *supervised learning* di mana model memetakan vektor fitur input $\\mathbf{x}$ ke salah satu kelas diskrit $y \\in \\{0, 1, \\dots, C-1\\}$.\n\n---\n\n## 1. Algoritma Klasifikasi Utama\n\n### A. K-Nearest Neighbors (KNN)\nAlgoritma *instance-based non-parametrik*. Memprediksi label sampel baru berdasarkan mayoritas voting dari $k$ tetangga terdekat menggunakan jarak Euclidean:\n$$d(\\mathbf{p}, \\mathbf{q}) = \\sqrt{\\sum_{i=1}^d (p_i - q_i)^2}$$\n\n### B. Regresi Logistik\nModel linier probabilistik yang memetakan kombinasi linier fitur ke rentang probabilitas $(0, 1)$ menggunakan fungsi logistik Sigmoid:\n$$P(y=1|\\mathbf{x}) = \\sigma(\\mathbf{w}^T \\mathbf{x} + b) = \\frac{1}{1 + e^{-(\\mathbf{w}^T \\mathbf{x} + b)}}$$\nDioptimalkan dengan meminimalkan fungsi **Binary Cross-Entropy Loss**:\n$$\\mathcal{L}(\\mathbf{w}) = -\\frac{1}{N} \\sum_{i=1}^N \\left[ y_i \\log(\\hat{y}_i) + (1 - y_i) \\log(1 - \\hat{y}_i) \\right]$$\n\n### C. Decision Tree (Pohon Keputusan)\nMembagi ruang fitur secara rekursif berdasarkan kriteria pemisahan kemurnian node:\n- **Gini Impurity**: $I_G = 1 - \\sum_{i=1}^C p_i^2$\n- **Entropi Informasi**: $H = -\\sum_{i=1}^C p_i \\log_2(p_i)$\n\n---\n\n## 2. Confusion Matrix & Metrik Evaluasi\n\n$$\\begin{array}{c|cc}\n& \\text{Prediksi Positif} & \\text{Prediksi Negatif} \\\\\n\\hline\n\\text{Aktual Positif} & \\text{TP (True Positive)} & \\text{FN (False Negative)} \\\\\n\\text{Aktual Negatif} & \\text{FP (False Positive)} & \\text{TN (True Negative)}\n\\end{array}$$\n\n- **Accuracy**: $\\frac{\\text{TP} + \\text{TN}}{\\text{TP} + \\text{TN} + \\text{FP} + \\text{FN}}$\n- **Precision**: $\\frac{\\text{TP}}{\\text{TP} + \\text{FP}}$ (Kemampuan menghindari salah tuduh positif)\n- **Recall / Sensitivity**: $\\frac{\\text{TP}}{\\text{TP} + \\text{FN}}$ (Kemampuan menangkap seluruh kasus positif)\n- **F1-Score**: Rata-rata harmonik antara presisi dan recall:\n  $$F_1 = 2 \\times \\frac{\\text{Precision} \\times \\text{Recall}}{\\text{Precision} + \\text{Recall}}$$\n- **ROC-AUC**: Luas area di bawah kurva *Receiver Operating Characteristic* (True Positive Rate vs False Positive Rate).",
    miniDrill: {
      title: "ROC-AUC & Threshold Calibration Quick Check",
      starterCode: "def compute_accuracy_precision(tp: int, fp: int, fn: int, tn: int) -> tuple[float, float]:\n    # Kembalikan tuple (accuracy, precision)\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# acc, prec = compute_accuracy_precision(50, 10, 5, 35)\n# assert round(acc, 4) == 0.85\n# assert round(prec, 4) == 0.8333\nprint('Classification metrics verified!')",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "def compute_accuracy_precision(tp: int, fp: int, fn: int, tn: int) -> tuple[float, float]:\n    # Kembalikan tuple (accuracy, precision)\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# acc, prec = compute_accuracy_precision(50, 10, 5, 35)\n# assert round(acc, 4) == 0.85\n# assert round(prec, 4) == 0.8333\nprint('Classification metrics verified!')",
  },
  {
    slug: "classical-ml-linear-logistic",
    epochNumber: 36,
    track: "harness-ai",
    title: "Logistic Regression & Linear Classifiers",
    titleId: "Regresi Logistik & Klasifikasi Linear",
    summary: "Build binary logistic regression from scratch using sigmoid probabilities and binary cross-entropy gradients.",
    summaryId: "Bangun regresi logistik biner dari nol memakai probabilitas sigmoid dan gradien binary cross-entropy.",
    prerequisites: ["gradient-descent-optimization", "classification-metrics-precision"],
    readingMinutes: 15,
    datasetId: "classification_credit",
    linkedSimulatorId: "decision-boundary",
    legacyIds: ["classical-ml", "ml_01_linear_models"],
    markdownBody: `## Affine Score to Probability

Logistic regression transforms linear logits $z = Xw + b$ via the sigmoid function $\\sigma(z) = \\frac{1}{1 + e^{-z}}$.

Minimizing Binary Cross-Entropy:

$$\\mathcal{L}(w, b) = -\\frac{1}{N} \\sum_{i=1}^N \\left[ y_i \\log(\\hat{p}_i) + (1 - y_i) \\log(1 - \\hat{p}_i) \\right]$$

gives a remarkably simple gradient matching linear regression in residual form:

$$\\nabla_w \\mathcal{L} = \\frac{1}{N} X^T (\\sigma(Xw + b) - y), \\quad \\frac{\\partial \\mathcal{L}}{\\partial b} = \\frac{1}{N} \\sum_{i=1}^N (\\hat{p}_i - y_i)$$`,
    paperToCode: {
      title: "Logistic Regression Training Step",
      codeLines: [
        "import numpy as np",
        "def sigmoid(z):",
        "    return 1.0 / (1.0 + np.exp(-np.clip(z, -40, 40)))",
        "def fit_logistic(X, y, lr=0.1, epochs=200):",
        "    w = np.zeros(X.shape[1])",
        "    b = 0.0",
        "    for _ in range(epochs):",
        "        p = sigmoid(X @ w + b)",
        "        err = p - y",
        "        w -= lr * (X.T @ err) / len(X)",
        "        b -= lr * float(np.mean(err))",
        "    return w, b",
      ],
      segments: [
        {
          id: "seg-sig",
          heading: "1. Clipped Sigmoid",
          proseMarkdown: "Clip logits to \`[-40, 40]\` before evaluating $\\sigma(z)$ to prevent overflow on extreme negative logits.",
          codeLineRange: [2, 3],
        },
        {
          id: "seg-fwd",
          heading: "2. Forward Probability & Residual",
          proseMarkdown: "Compute predicted probabilities $\\hat{p} = \\sigma(Xw + b)$ and signed error $\\hat{p} - y$.",
          codeLineRange: [8, 9],
        },
        {
          id: "seg-bwd",
          heading: "3. Parameter Updates",
          proseMarkdown: "Update weights and bias simultaneously opposite the BCE gradient.",
          codeLineRange: [10, 11],
        },
      ],
    },
    miniDrill: {
      title: "Verify Sigmoid Derivative",
      starterCode: `import numpy as np

z = 0.0
s = 1.0 / (1.0 + np.exp(-z))
print("sigma(0):", s, "sigma'(0):", s * (1.0 - s))`,
      expectedNote: "sigma(0)=0.5, sigma'(0)=0.25",
    },
    starterNotebookCode: `import numpy as np
from sklearn.datasets import make_classification

X, y = make_classification(n_samples=120, n_features=2, n_redundant=0, random_state=42)
w = np.zeros(2)
b = 0.0
for _ in range(300):
    p = 1.0 / (1.0 + np.exp(-np.clip(X @ w + b, -40, 40)))
    err = p - y
    w -= 0.1 * (X.T @ err) / len(X)
    b -= 0.1 * float(np.mean(err))

preds = ((1.0 / (1.0 + np.exp(-(X @ w + b)))) >= 0.5).astype(int)
print("Training accuracy:", round(float(np.mean(preds == y)), 4))`,
  },
  {
    slug: "trees-ensembles-clustering",
    epochNumber: 37,
    track: "harness-ai",
    title: "Decision Trees, Ensembles & K-Means",
    titleId: "Pohon Keputusan, Ensemble & K-Means",
    summary: "Compute Gini impurity splits, understand Gradient Boosted Trees, and implement iterative K-Means centroid updates.",
    summaryId: "Hitung pemisahan Gini impurity, pahami Gradient Boosted Trees, dan implementasikan pembaruan centroid K-Means.",
    prerequisites: ["classical-ml-linear-logistic", "roc-auc-f1-evaluation"],
    readingMinutes: 16,
    datasetId: "uciml_iris",
    linkedSimulatorId: "clustering",
    legacyIds: ["module_ioai_machine_learning", "ioai_05_preprocessing_pca", "ioai_08_clustering_unsupervised", "tab-gbdt"],
    markdownBody: `## Impurity Reduction in Decision Trees

A classification tree chooses the feature threshold minimizing weighted child impurity. For class proportions $p_c$, **Gini impurity** is:

$$G = 1 - \\sum_{c} p_c^2$$

Pure nodes ($p_k = 1$) reach $G = 0$, while a 50-50 binary split gives $G = 0.5$.

### K-Means Objective

K-Means alternates two steps until cluster assignments stabilize:
1. Assign each sample $x_i$ to its nearest centroid $\\mu_k$ under Euclidean distance.
2. Recompute each centroid $\\mu_k$ as the arithmetic mean of samples assigned to cluster $k$.`,
    miniDrill: {
      title: "Gini Impurity of Split",
      starterCode: `def gini(counts):
    tot = sum(counts)
    return 1.0 - sum((c / tot) ** 2 for c in counts)

print("Pure [5, 0]:", gini([5, 0]), "Balanced [3, 3]:", gini([3, 3]))`,
      expectedNote: "Pure=0.0, Balanced=0.5",
    },
    starterNotebookCode: `import numpy as np

X = np.array([[0.0, 0.0], [0.5, 0.2], [5.0, 5.0], [5.4, 4.8]])
centroids = np.array([[0.0, 1.0], [4.0, 4.0]])
for _ in range(5):
    dists = np.linalg.norm(X[:, None, :] - centroids[None, :, :], axis=-1)
    labels = dists.argmin(axis=1)
    centroids = np.array([X[labels == k].mean(axis=0) for k in range(2)])
print("Final centroids:\n", centroids)`,
  },
  {
    slug: "kmeans-silhouette-clustering",
    epochNumber: 38,
    track: "harness-ai",
    title: "K-Means Clustering & Silhouette Score",
    titleId: "Algoritma Clustering K-Means & Evaluasi Silhouette",
    summary: "Optimize centroid assignments unsupervised and measure cluster cohesion cleanly.",
    summaryId: "Kelompokkan data tanpa label menggunakan K-Means dan ukur kohesi dengan skor Silhouette.",
    prerequisites: ["classical-ml-linear-logistic", "feature-scaling-pca"],
    readingMinutes: 15,
    datasetId: "uciml_iris",
    linkedSimulatorId: "decision-boundary-2d",
    legacyIds: ["ioai_08_clustering_unsupervised", "module_ioai_machine_learning"],
    markdownBody: "# Unsupervised Learning: Algoritma Clustering\n\n*Clustering* adalah metode pembelajaran tanpa supervisi (*unsupervised learning*) untuk mengelompokkan data yang tidak memiliki label ke dalam klaster-klaster alami berdasarkan kesamaan fitur (*similarity*).\n\n---\n\n## 1. Algoritma K-Means\n\nMengelompokkan $N$ sampel data ke dalam $K$ klaster yang telah ditentukan sebelumnya.\n\n### Objektif Matematis (Inersia / WCSS):\nMeminimalkan *Within-Cluster Sum of Squares*:\n$$J = \\sum_{k=1}^K \\sum_{\\mathbf{x}_i \\in C_k} \\|\\mathbf{x}_i - \\boldsymbol{\\mu}_k\\|^2$$\nDi mana $\\boldsymbol{\\mu}_k$ adalah titik pusat (*centroid*) dari klaster $C_k$.\n\n### Algoritma Lloyd:\n1. Inisialisasi $K$ centroid secara acak (atau menggunakan inisialisasi cerdas **K-Means++**).\n2. **Tahap Assignment**: Setiap titik data dialokasikan ke centroid terdekat berdasarkan jarak Euclidean.\n3. **Tahap Update**: Hitung ulang posisi centroid sebagai rata-rata dari seluruh anggota klaster tersebut:\n   $$\\boldsymbol{\\mu}_k = \\frac{1}{|C_k|} \\sum_{\\mathbf{x} \\in C_k} \\mathbf{x}$$\n4. Ulangi tahap 2 dan 3 hingga posisi centroid tidak lagi berpindah secara signifikan.\n\n---\n\n## 2. Hierarchical Clustering (Dendrogram)\n\nMembangun struktur hierarki klaster bertingkat tanpa perlu menentukan nilai $K$ di awal:\n- **Aglomeratif (Bottom-Up)**: Dimulai dari setiap titik sebagai klaster mandiri, kemudian menggabungkan pasangan klaster terdekat secara bertahap hingga tersisa 1 klaster besar.\n- Metode keterkaitan (*Linkage*):\n  - *Single Linkage*: Jarak minimum antar anggota.\n  - *Complete Linkage*: Jarak maksimum antar anggota.\n  - *Ward Linkage*: Meminimalkan penambahan varians total.\n\n---\n\n## 3. Evaluasi Kualitas Klaster: Silhouette Score\n\nKoefisien Silhouette mengukur seberapa dekat suatu titik dengan kelompoknya sendiri dibandingkan kelompok lain:\n$$s(i) = \\frac{b(i) - a(i)}{\\max(a(i), b(i))}$$\n- $a(i)$: Rata-rata jarak titik $i$ ke seluruh titik lain dalam klaster yang sama.\n- $b(i)$: Rata-rata jarak titik $i$ ke titik dalam klaster terdekat berikutnya.\n- Nilai $s(i) \\in [-1, 1]$. Nilai mendekati $+1$ mengindikasikan klaster terpisah dengan sangat baik dan padat.",
    miniDrill: {
      title: "K-Means Clustering & Silhouette Score Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 7.4 Algoritma Clustering K-Means & Koefisien Silhouette\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 7.4 Algoritma Clustering K-Means & Koefisien Silhouette\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "perceptron-non-linear-activations",
    epochNumber: 39,
    track: "harness-ai",
    title: "Perceptron & Non-Linear Activations",
    titleId: "Perceptron & Fungsi Aktivasi (ReLU, Sigmoid, Softmax)",
    summary: "Understand why linear layers collapse without ReLU, GELU, and Softmax non-linearities.",
    summaryId: "Pahami mengapa layer linear membutuhkan aktivasi non-linear seperti ReLU, Sigmoid, dan Softmax.",
    prerequisites: ["multivariate-calculus-gradients", "classical-ml-linear-logistic"],
    readingMinutes: 16,
    datasetId: "mnist",
    linkedSimulatorId: "decision-boundary-2d",
    legacyIds: ["ioai_09_perceptron_activation", "module_ioai_deep_learning"],
    markdownBody: "# Perceptron & Fungsi Aktivasi Non-Linear\n\nJaringan saraf tiruan (*Artificial Neural Networks*) terinspirasi dari struktur neuron biologis di otak manusia. Unit pemrosesan paling mendasar adalah **Perceptron**, yang kemudian dikembangkan dengan berbagai fungsi aktivasi non-linear.\n\n---\n\n## 1. Struktur Matematika Perceptron\n\nPerceptron menerima input vektor $\\mathbf{x} = [x_1, \\dots, x_d]^T$, mengalikannya dengan bobot $\\mathbf{w} = [w_1, \\dots, w_d]^T$, menambahkan bias $b$, lalu meneruskannya ke fungsi aktivasi:\n$$z = \\sum_{i=1}^d w_i x_i + b = \\mathbf{w}^T \\mathbf{x} + b$$\n$$\\hat{y} = g(z)$$\n\n### Masalah Linear Separability (XOR Problem)\nPerceptron tunggal dengan aktivasi step function hanya mampu menyelesaikan masalah yang dapat dipisahkan secara linier (*linearly separable*) seperti fungsi AND dan OR. Perceptron tunggal terbukti gagal memecahkan fungsi XOR. Solusinya adalah menyusun beberapa lapisan perceptron (**Multilayer Perceptron**) dengan fungsi aktivasi non-linear.\n\n---\n\n## 2. Spektrum Fungsi Aktivasi Non-Linear\n\n### A. Sigmoid (Logistik)\n$$\\sigma(z) = \\frac{1}{1 + e^{-z}}, \\quad \\sigma'(z) = \\sigma(z)(1 - \\sigma(z))$$\n- Output berada pada rentang $(0, 1)$, ideal untuk probabilitas biner.\n- Kekurangan: Rentan terhadap masalah *vanishing gradient* pada nilai $|z|$ besar, dan output tidak terpusat di nol (*zero-centered*).\n\n### B. Tangen Hiperbolik (Tanh)\n$$\\tanh(z) = \\frac{e^z - e^{-z}}{e^z + e^{-z}}, \\quad \\tanh'(z) = 1 - \\tanh^2(z)$$\n- Output berada pada rentang $(-1, 1)$ dan terpusat pada nol (*zero-centered*).\n\n### C. ReLU (Rectified Linear Unit)\n$$\\text{ReLU}(z) = \\max(0, z), \\quad \\text{ReLU}'(z) = \\begin{cases} 1 & \\text{jika } z > 0 \\\\ 0 & \\text{jika } z \\le 0 \\end{cases}$$\n- Paling populer dalam deep learning modern karena komputasinya sangat cepat dan tidak mengalami saturasi gradien pada domain positif ($z > 0$).\n- Varian: **Leaky ReLU** ($\\max(0.01z, z)$) untuk mencegah neuron mati (*dying ReLU problem*).\n\n### D. Softmax (Klasifikasi Multi-Kelas)\nMenormalisasi vektor skor logit $\\mathbf{z}$ menjadi distribusi probabilitas:\n$$\\text{Softmax}(z_i) = \\frac{e^{z_i}}{\\sum_{j=1}^C e^{z_j}}$$",
    miniDrill: {
      title: "Perceptron & Non-Linear Activations Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 8.1 Dari Perceptron ke Aktivasi Non-Linear (Sigmoid, ReLU, Softmax)\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 8.1 Dari Perceptron ke Aktivasi Non-Linear (Sigmoid, ReLU, Softmax)\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "neural-networks-backprop",
    epochNumber: 40,
    track: "harness-ai",
    title: "Neural Networks & Backpropagation",
    titleId: "Jaringan Saraf Tiruan & Backpropagation",
    summary: "Propagate tensor shapes through multi-layer perceptrons and derive ReLU backpropagation in pure NumPy.",
    summaryId: "Telusuri dimensi tensor pada MLP dan turunkan backpropagation ReLU dalam NumPy murni.",
    prerequisites: ["perceptron-non-linear-activations", "loss-functions-regularization"],
    readingMinutes: 18,
    datasetId: "uciml_iris",
    linkedSimulatorId: "mini-nn",
    legacyIds: ["module_deep_learning", "module_ioai_deep_learning", "dl_01_backprop_theory", "dl_02_pytorch_training", "ioai_09_perceptron_activation", "ioai_10_backprop_optimizers", "ioai_11_pytorch_deep_learning", "dl-core"],
    markdownBody: `## Forward Tensor Algebra

For mini-batch $X \\in \\mathbb{R}^{B \\times d_{\\text{in}}}$, weight $W_1 \\in \\mathbb{R}^{d_{\\text{in}} \\times h}$, and bias $b_1 \\in \\mathbb{R}^{1 \\times h}$:

$$Z_1 = X W_1 + b_1, \\quad H_1 = \\max(0, Z_1), \\quad \\hat{Y} = H_1 W_2 + b_2$$

### ReLU Gate in Backpropagation

During the backward pass, ReLU acts as a binary mask passing gradients unchanged where $Z_1 > 0$ and zeroing them where $Z_1 \\le 0$:

$$\\frac{\\partial \\mathcal{L}}{\\partial Z_1} = \\left( \\frac{\\partial \\mathcal{L}}{\\partial H_1} \\right) \\odot \\mathbb{I}(Z_1 > 0)$$`,
    paperToCode: {
      title: "Two-Layer ReLU MLP Forward & Backward Pass",
      codeLines: [
        "import numpy as np",
        "def mlp_step(X, y, W1, b1, W2, b2, lr=0.05):",
        "    Z1 = X @ W1 + b1",
        "    H1 = np.maximum(0.0, Z1)",
        "    y_hat = H1 @ W2 + b2",
        "    d_y = (2.0 / len(X)) * (y_hat - y)",
        "    d_W2 = H1.T @ d_y",
        "    d_H1 = d_y @ W2.T",
        "    d_Z1 = d_H1 * (Z1 > 0)",
        "    d_W1 = X.T @ d_Z1",
        "    return W1 - lr * d_W1, W2 - lr * d_W2",
      ],
      segments: [
        {
          id: "seg-fwd",
          heading: "1. Hidden Layer & ReLU Activation",
          proseMarkdown: "Project input \`(B, d_in)\` into hidden shape \`(B, h)\` and apply elementwise \`max(0, Z1)\`.",
          codeLineRange: [3, 5],
        },
        {
          id: "seg-out-grad",
          heading: "2. Output Gradient & W2 Sensitivity",
          proseMarkdown: "Propagate MSE error \`d_y\` back to \`W2\` via \`H1.T @ d_y\` and into \`H1\` via \`d_y @ W2.T\`.",
          codeLineRange: [6, 8],
        },
        {
          id: "seg-relu-bwd",
          heading: "3. ReLU Mask & Input Projection",
          proseMarkdown: "Multiply upstream gradient by \`(Z1 > 0)\` before computing \`X.T @ d_Z1\`.",
          codeLineRange: [9, 11],
        },
      ],
    },
    diagram: {
      id: "mlp-arch",
      caption: "Two-layer MLP tensor dimension flow (Batch size B = 32).",
      svgMarkup: `<svg viewBox="0 0 640 160" xmlns="http://www.w3.org/2000/svg" fill="none">
  <rect x="16" y="46" width="110" height="68" rx="8" stroke="currentColor" stroke-width="1.5"/>
  <text x="71" y="75" text-anchor="middle" fill="currentColor" font-size="13" font-family="serif">Input X</text>
  <text x="71" y="96" text-anchor="middle" fill="currentColor" font-size="11" font-family="monospace">(32, 784)</text>
  <path d="M126 80H168" stroke="var(--accent-primary)" stroke-width="1.5"/>
  <polygon points="168,76 176,80 168,84" fill="var(--accent-primary)"/>
  <rect x="178" y="46" width="122" height="68" rx="8" stroke="var(--accent-primary)" stroke-width="1.5"/>
  <text x="239" y="75" text-anchor="middle" fill="currentColor" font-size="13" font-family="serif">W1 + ReLU</text>
  <text x="239" y="96" text-anchor="middle" fill="currentColor" font-size="11" font-family="monospace">(784, 128)</text>
  <path d="M300 80H342" stroke="var(--accent-primary)" stroke-width="1.5"/>
  <polygon points="342,76 350,80 342,84" fill="var(--accent-primary)"/>
  <rect x="352" y="46" width="112" height="68" rx="8" stroke="currentColor" stroke-width="1.5"/>
  <text x="408" y="75" text-anchor="middle" fill="currentColor" font-size="13" font-family="serif">Hidden H1</text>
  <text x="408" y="96" text-anchor="middle" fill="currentColor" font-size="11" font-family="monospace">(32, 128)</text>
  <path d="M464 80H506" stroke="currentColor" stroke-width="1.5"/>
  <polygon points="506,76 514,80 506,84" fill="currentColor"/>
  <rect x="516" y="46" width="108" height="68" rx="8" stroke="currentColor" stroke-width="1.5"/>
  <text x="570" y="75" text-anchor="middle" fill="currentColor" font-size="13" font-family="serif">Logits</text>
  <text x="570" y="96" text-anchor="middle" fill="currentColor" font-size="11" font-family="monospace">(32, 10)</text>
</svg>`,
    },
    miniDrill: {
      title: "Check MLP Matrix Inner Dimensions",
      starterCode: `import numpy as np

X = np.ones((32, 784))
W1 = np.ones((784, 128))
H1 = np.maximum(0, X @ W1)
W2 = np.ones((128, 10))
logits = H1 @ W2
print("H1:", H1.shape, "Logits:", logits.shape)`,
      expectedNote: "H1: (32, 128) Logits: (32, 10)",
    },
    starterNotebookCode: `import numpy as np

rng = np.random.default_rng(7)
X = rng.normal(size=(16, 4))
y = (X[:, [0]] * 2.0 - X[:, [1]]).astype(np.float64)
W1 = rng.normal(scale=0.2, size=(4, 8))
W2 = rng.normal(scale=0.2, size=(8, 1))

for step in range(80):
    Z1 = X @ W1
    H1 = np.maximum(0.0, Z1)
    y_hat = H1 @ W2
    loss = float(np.mean((y_hat - y) ** 2))
    d_y = (2.0 / len(X)) * (y_hat - y)
    W2 -= 0.05 * (H1.T @ d_y)
    W1 -= 0.05 * (X.T @ ((d_y @ W2.T) * (Z1 > 0)))

print("Final MSE:", round(loss, 4))`,
  },
  {
    slug: "pytorch-autograd-gpu",
    epochNumber: 41,
    track: "harness-ai",
    title: "PyTorch Autograd & Tensor Training",
    titleId: "Implementasi Jaringan Saraf PyTorch & Autograd",
    summary: "Write dynamic computation graphs with nn.Module, autograd.backward(), and optimizer steps.",
    summaryId: "Bangun jaringan nn.Module PyTorch lengkap dengan autograd dan training loop modular.",
    prerequisites: ["neural-networks-backprop"],
    readingMinutes: 17,
    datasetId: "mnist",
    linkedSimulatorId: "loss-curve-trainer",
    legacyIds: ["dl_02_pytorch_training", "module_deep_learning"],
    markdownBody: "# PyTorch Neural Network Implementation & CUDA Acceleration\n\n## Tensor Allocation on Hardware Accelerators\n\nIn PyTorch, tensors can reside on CPU RAM or GPU VRAM. CUDA tensors execute mathematical kernels directly on NVIDIA streaming multiprocessors (e.g. RTX 3050 CUDA cores).\n\n```python\nimport torch\n\ndevice = torch.device(\"cuda\" if torch.cuda.is_available() else \"cpu\")\nprint(f\"Allocating computation graph on: {device}\")\n\n# Move tensor to GPU memory\nx = torch.randn(1024, 1024, device=device)\nw = torch.randn(1024, 1024, device=device, requires_grad=True)\ny = torch.matmul(x, w)\n```\n\n## Loss Function: Mean Squared Error\n\nMean Squared Error (MSE) measures the average squared difference between predictions and target labels:\n\n$$\\text{MSE}(y, \\hat{y}) = \\frac{1}{N} \\sum_{i=1}^N (y_i - \\hat{y}_i)^2$$\n\n## Challenge\nImplement `compute_mse_loss(y_pred, y_true)` returning the scalar MSE float rounded to 4 decimal places.",
    miniDrill: {
      title: "PyTorch Autograd & Tensor Training Quick Check",
      starterCode: "def compute_mse_loss(y_pred: list[float], y_true: list[float]) -> float:\n    # Hitung Mean Squared Error (MSE)\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# preds = [2.5, 0.0, 2.0, 8.0]\n# targets = [3.0, -0.5, 2.0, 7.0]\n# loss = compute_mse_loss(preds, targets)\n# assert round(loss, 4) == 0.375",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "def compute_mse_loss(y_pred: list[float], y_true: list[float]) -> float:\n    # Hitung Mean Squared Error (MSE)\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# preds = [2.5, 0.0, 2.0, 8.0]\n# targets = [3.0, -0.5, 2.0, 7.0]\n# loss = compute_mse_loss(preds, targets)\n# assert round(loss, 4) == 0.375",
  },
  {
    slug: "pytorch-cuda-training-loops",
    epochNumber: 42,
    track: "harness-ai",
    title: "Practical Deep Learning & CUDA",
    titleId: "Implementasi Deep Learning Praktis dengan PyTorch & CUDA",
    summary: "Scale PyTorch DataLoaders, validation checkpoints, mixed precision, and GPU device placement.",
    summaryId: "Skalakan DataLoader, checkpointing, regularisasi Dropout, dan akselerasi GPU PyTorch.",
    prerequisites: ["pytorch-autograd-gpu"],
    readingMinutes: 17,
    datasetId: "mnist",
    linkedSimulatorId: "loss-curve-trainer",
    legacyIds: ["ioai_11_pytorch_deep_learning", "module_ioai_deep_learning"],
    markdownBody: "# Framework PyTorch, Autograd, & Pelatihan Model\n\nPyTorch adalah kerangka kerja (*framework*) deep learning paling dominan di dunia riset AI dan kompetisi kompetitif karena sifat graf komputasi dinamisnya (*define-by-run*) dan integrasi perangkat keras CUDA yang mulus.\n\n---\n\n## 1. Komputasi Tensor & Mesin Autograd\n\nTensor PyTorch mirip dengan array NumPy, namun dilengkapi kemampuan komputasi pada GPU NVIDIA dan pelacakan gradien otomatis (*automatic differentiation*):\n\n```python\nimport torch\n\n# Membuat tensor dengan pelacakan gradien aktif\nx = torch.tensor([2.0, 3.0], requires_grad=True)\ny = x[0]**2 + 3 * x[1]**3\n\n# Hitung gradien parsial dy/dx\ny.backward()\nprint(\"Gradien x:\", x.grad)  # [4.0, 81.0]\n```\n\n---\n\n## 2. Struktur Modul Jaringan (`torch.nn.Module`)\n\nSetiap arsitektur di PyTorch didefinisikan sebagai subclass dari `nn.Module`:\n\n```python\nimport torch\nimport torch.nn as nn\n\nclass MultiLayerPerceptron(nn.Module):\n    def __init__(self, in_features: int, hidden: int, num_classes: int):\n        super().__init__()\n        self.network = nn.Sequential(\n            nn.Linear(in_features, hidden),\n            nn.BatchNorm1d(hidden),\n            nn.ReLU(),\n            nn.Dropout(p=0.2),\n            nn.Linear(hidden, num_classes)\n        )\n\n    def forward(self, x: torch.Tensor) -> torch.Tensor:\n        return self.network(x)\n```\n\n---\n\n## 3. Alur Loop Pelatihan Standar (Training Loop)\n\nSetiap iterasi pelatihan di PyTorch mengikuti pola 5 langkah wajib:\n\n```python\n# 1. Bersihkan gradien akumulasi dari iterasi sebelumnya\noptimizer.zero_grad()\n\n# 2. Forward pass: hitung prediksi model\noutputs = model(inputs)\n\n# 3. Hitung nilai loss fungsi objektif\nloss = criterion(outputs, targets)\n\n# 4. Backward pass: hitung turunan gradien otomatis\nloss.backward()\n\n# 5. Optimizer step: perbarui bobot parameter\noptimizer.step()\n```",
    miniDrill: {
      title: "Practical Deep Learning & CUDA Quick Check",
      starterCode: "def calculate_linear_layer_output(batch_size: int, in_features: int, out_features: int) -> tuple[int, int]:\n    # Kembalikan dimensi bentuk (shape) tensor output dari lapisan nn.Linear(in_features, out_features)\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# assert calculate_linear_layer_output(32, 128, 10) == (32, 10)\n# assert calculate_linear_layer_output(64, 512, 64) == (64, 64)\nprint('PyTorch layer dimension assertion passed!')",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "def calculate_linear_layer_output(batch_size: int, in_features: int, out_features: int) -> tuple[int, int]:\n    # Kembalikan dimensi bentuk (shape) tensor output dari lapisan nn.Linear(in_features, out_features)\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# assert calculate_linear_layer_output(32, 128, 10) == (32, 10)\n# assert calculate_linear_layer_output(64, 512, 64) == (64, 64)\nprint('PyTorch layer dimension assertion passed!')",
  },
  {
    slug: "digital-image-conv2d",
    epochNumber: 43,
    track: "harness-ai",
    title: "Digital Images & 2D Convolution Kernels",
    titleId: "Fondasi Citra Digital & Operasi Konvolusi 2D",
    summary: "Explore RGB channel tensors, Sobel edge filters, padding, and discrete 2D convolution.",
    summaryId: "Pahami tensor citra RGB, filter tepi Sobel, padding, dan operasi konvolusi 2D dasar.",
    prerequisites: ["neural-networks-backprop", "numpy-broadcasting"],
    readingMinutes: 16,
    datasetId: "mnist",
    linkedSimulatorId: "cnn-convolution-lab",
    legacyIds: ["ioai_12_image_fundamentals", "module_ioai_computer_vision"],
    markdownBody: "# Fondasi Citra Digital & Filter Konvolusi 2D\n\nPenglihatan Komputer (*Computer Vision*) adalah disiplin ilmu AI yang memungkinkan mesin memahami, mengekstrak informasi, dan mengambil keputusan dari gambar visual dan video dunia nyata.\n\n---\n\n## 1. Representasi Citra Digital\n\nSecara komputasi, citra digital adalah matriks numerik berdimensi 2D atau tensor 3D:\n- **Citra Grayscale**: Matriks 2D dengan dimensi $H \\times W$ di mana setiap nilai piksel merepresentasikan intensitas cahaya pada rentang $[0, 255]$ ($0 = \\text{hitam}$, $255 = \\text{putih}$).\n- **Citra Warna RGB**: Tensor 3D berukuran $H \\times W \\times 3$, memuat kanal Red (Merah), Green (Hijau), dan Blue (Biru).\n\n---\n\n## 2. Operasi Konvolusi Citra 2D\n\nKonvolusi citra 2D adalah proses menggeser sebuah matriks kecil berukuran $k \\times k$ (disebut **kernel** atau **filter**) di atas seluruh permukaan citra untuk menghasilkan *feature map* baru.\n\n### Formula Konvolusi Diskrit:\n$$S(i, j) = (I * K)(i, j) = \\sum_m \\sum_n I(i - m, j - n) K(m, n)$$\n\n### Contoh Filter Klasik:\n1. **Gaussian Blur Filter**: Mengaburkan citra dan mereduksi noise frekuensi tinggi.\n2. **Sobel Edge Detector**: Menghitung gradien intensitas spasial untuk mendeteksi tepi garis horizontal dan vertikal:\n   $$K_{\\text{Sobel}_x} = \\begin{bmatrix} -1 & 0 & 1 \\\\ -2 & 0 & 2 \\\\ -1 & 0 & 1 \\end{bmatrix}, \\quad K_{\\text{Sobel}_y} = \\begin{bmatrix} -1 & -2 & -1 \\\\ 0 & 0 & 0 \\\\ 1 & 2 & 1 \\end{bmatrix}$$\n3. **Laplacian Filter**: Turunan kedua untuk mendeteksi perubahan kontras tajam dari segala arah.",
    miniDrill: {
      title: "Digital Images & 2D Convolution Kernels Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 9.1 Fondasi Citra Digital & Operasi Konvolusi 2D\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 9.1 Fondasi Citra Digital & Operasi Konvolusi 2D\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "convolutional-networks",
    epochNumber: 44,
    track: "harness-ai",
    title: "2D Convolutions, Pooling & ResNets",
    titleId: "Konvolusi 2D, Pooling & Arsitektur ResNet",
    summary: "Calculate output spatial dimensions across convolution and pooling layers, IoU overlap, and residual skip paths.",
    summaryId: "Hitung dimensi spasial output konvolusi dan pooling, metrik IoU, serta jalur pintas residual.",
    prerequisites: ["digital-image-conv2d"],
    readingMinutes: 16,
    datasetId: "uciml_iris",
    linkedSimulatorId: "cnn-conv",
    legacyIds: ["module_advanced_ai", "module_ioai_computer_vision", "ai_01_cnn_architecture", "ioai_12_image_fundamentals", "ioai_13_cnn_architectures", "ioai_14_object_detection_segmentation", "cv-cnn"],
    markdownBody: `## Spatial Output Dimension Formula

Given input height/width $W$, square kernel size $K$, zero padding $P$, and stride $S$, the 2D convolution output dimension is:

$$W_{\\text{out}} = \\left\\lfloor \\frac{W - K + 2P}{S} \\right\\rfloor + 1$$

When $K = 3, P = 1, S = 1$, spatial resolution stays unchanged ($W_{\\text{out}} = W$).

### Residual Connections

Deep plain networks suffer optimization degradation even before overfitting. Adding an identity shortcut $y = \\mathcal{F}(x) + x$ ensures gradients flow directly across skipped blocks.`,
    paperToCode: {
      title: "Valid 2D Convolution & Output Shape Calculation",
      codeLines: [
        "import numpy as np",
        "def conv2d_valid(img, kernel):",
        "    H, W = img.shape",
        "    kH, kW = kernel.shape",
        "    out = np.zeros((H - kH + 1, W - kW + 1))",
        "    for r in range(out.shape[0]):",
        "        for c in range(out.shape[1]):",
        "            out[r, c] = np.sum(img[r:r+kH, c:c+kW] * kernel)",
        "    return out",
      ],
      segments: [
        {
          id: "seg-dim",
          heading: "1. Output Spatial Grid",
          proseMarkdown: "With $P=0, S=1$, output dimensions reduce to $(H - k_H + 1, W - k_W + 1)$.",
          codeLineRange: [3, 5],
        },
        {
          id: "seg-patch",
          heading: "2. Sliding Patch Inner Product",
          proseMarkdown: "Multiply each local window \`img[r:r+kH, c:c+kW]\` elementwise by \`kernel\` and sum.",
          codeLineRange: [6, 8],
        },
      ],
    },
    miniDrill: {
      title: "Conv2D Spatial Output Size",
      starterCode: `def conv_out(W, K, P=0, S=1):
    return (W - K + 2 * P) // S + 1

print("32x32, K=3, P=1, S=1 ->", conv_out(32, 3, 1, 1))
print("32x32, K=5, P=0, S=2 ->", conv_out(32, 5, 0, 2))`,
      expectedNote: "32 and 14",
    },
    starterNotebookCode: `import numpy as np

img = np.array([
    [1, 1, 1, 0, 0],
    [1, 1, 1, 0, 0],
    [1, 1, 1, 0, 0],
    [1, 1, 1, 0, 0],
    [1, 1, 1, 0, 0],
], dtype=np.float64)
sobel_x = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], dtype=np.float64)
out = np.zeros((3, 3))
for r in range(3):
    for c in range(3):
        out[r, c] = np.sum(img[r:r+3, c:c+3] * sobel_x)
print("Edge response:\n", out)`,
  },
  {
    slug: "cnn-resnet-architectures",
    epochNumber: 45,
    track: "harness-ai",
    title: "Deep CNNs & Residual Networks (ResNet)",
    titleId: "Arsitektur CNN Modern & Residual Connections (ResNet)",
    summary: "Prevent vanishing gradients in deep visual encoders using skip connections and batch norm.",
    summaryId: "Atasi vanishing gradient pada CNN dalam menggunakan skip connection ResNet dan BatchNorm.",
    prerequisites: ["convolutional-networks"],
    readingMinutes: 17,
    datasetId: "mnist",
    linkedSimulatorId: "cnn-convolution-lab",
    legacyIds: ["ioai_13_cnn_architectures", "module_ioai_computer_vision"],
    markdownBody: "# Convolutional Neural Networks (CNN) & ResNet\n\nJaringan saraf konvolusional (CNN) dirancang khusus untuk memproses data berstruktur kisi spasial seperti gambar, memanfaatkan dua prinsip kunci: **bobot bersama (*parameter sharing*)** dan **konektivitas lokal (*local receptive fields*)**.\n\n---\n\n## 1. Komponen Utama Lapisan CNN\n\n### A. Lapisan Konvolusi (Convolutional Layer)\nMenerapkan bank filter $3 \\times 3$ atau $5 \\times 5$ untuk mengekstrak fitur visual lokal (garis tepi, tekstur, pola).\n- **Stride ($s$)**: Jumlah langkah pergeseran filter piksel demi piksel.\n- **Padding ($p$)**: Penambahan nilai 0 di sekeliling batas tepi citra untuk mempertahankan ukuran spasial (*Same Padding*).\n\n### Formula Dimensi Spasial Output:\n$$W_{\\text{out}} = \\left\\lfloor \\frac{W_{\\text{in}} - K + 2p}{s} \\right\\rfloor + 1$$\n\n### B. Lapisan Pooling (Max / Average Pooling)\nMereduksi dimensi spasial (*downsampling*) untuk meningkatkan ketahanan model terhadap pergeseran posisi (*spatial translation invariance*) serta menghemat beban komputasi memori:\n$$\\text{MaxPool}_{2 \\times 2}: \\quad (H, W) \\longrightarrow \\left(\\frac{H}{2}, \\frac{W}{2}\\right)$$\n\n---\n\n## 2. Arsitektur ResNet (Residual Network)\n\nSebelum adanya ResNet, jaringan CNN yang sangat dalam ($> 20$ layer) mengalami fenomena *degradasi*, di mana akurasi pelatihan justru menurun karena gradien lenyap (*vanishing gradient*).\n\n### Blok Residual (Skip Connection):\nResNet memperkenalkan koneksi pintas (*shortcut/skip connection*) yang melewatkan input $\\mathbf{x}$ secara langsung ke output:\n$$\\mathbf{y} = \\mathcal{F}(\\mathbf{x}, \\{W_i\\}) + \\mathbf{x}$$\nDengan residual learning, jaringan hanya perlu mempelajari fungsi selisih $\\mathcal{F}(\\mathbf{x}) = \\mathbf{y} - \\mathbf{x}$. Jika fungsi identitas optimal, bobot $\\mathcal{F}$ dapat dengan mudah didegradasi ke nol tanpa merusak aliran gradien saat backpropagation.",
    miniDrill: {
      title: "Deep CNNs & Residual Networks (ResNet) Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 9.2 Convolutional Neural Networks (CNN) & Arsitektur ResNet\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 9.2 Convolutional Neural Networks (CNN) & Arsitektur ResNet\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "object-detection-yolo-unet",
    epochNumber: 46,
    track: "harness-ai",
    title: "Object Detection (IoU/YOLO) & U-Net",
    titleId: "Deteksi Objek (IoU, YOLO) & Segmentasi Semantik U-Net",
    summary: "Compute Intersection over Union, anchor boxes, non-max suppression, and encoder-decoder U-Net masks.",
    summaryId: "Hitung metrik IoU, Non-Maximum Suppression, deteksi YOLO, dan segmentasi citra U-Net.",
    prerequisites: ["digital-image-conv2d", "convolutional-networks"],
    readingMinutes: 18,
    datasetId: "mnist",
    linkedSimulatorId: "cnn-convolution-lab",
    legacyIds: ["ioai_14_object_detection_segmentation", "module_ioai_computer_vision"],
    markdownBody: "# Deteksi Objek (YOLO) & Segmentasi Citra (U-Net)\n\nTugas computer vision tingkat lanjut melampaui sekadar klasifikasi label gambar tunggal dengan menemukan lokasi objek secara presisi (*detection*) dan mengidentifikasi batas piksel setiap benda (*segmentation*).\n\n---\n\n## 1. Deteksi Objek (Object Detection)\n\nTujuan: Memprediksi kelas objek sekaligus koordinat kotak pembatas (*Bounding Box*):\n$$\\text{BBox} = [x_{\\text{center}}, y_{\\text{center}}, \\text{width}, \\text{height}]$$\n\n### A. Metrik Intersection over Union (IoU)\nMengukur tingkat tumpang tindih antara kotak prediksi ($B_{\\text{pred}}$) dan kotak sebenarnya ($B_{\\text{gt}}$):\n$$\\text{IoU} = \\frac{\\text{Area}(B_{\\text{pred}} \\cap B_{\\text{gt}})}{\\text{Area}(B_{\\text{pred}} \\cup B_{\\text{gt}})}$$\nPrediksi dianggap tepat jika $\\text{IoU} \\ge 0.5$ (atau threshold yang ditentukan).\n\n### B. Non-Maximum Suppression (NMS)\nAlgoritma eliminasi kotak redundan: Dari sekian banyak deteksi yang tumpang tindih pada objek yang sama, NMS mempertahankan kotak dengan skor kepercayaan tertinggi dan menghapus kotak lain yang memiliki $\\text{IoU} > \\text{threshold}$.\n\n### C. Paradigma Arsitektur:\n- **Two-Stage Detectors (R-CNN, Faster R-CNN)**: Menghasilkan Region Proposals terlebih dahulu sebelum klasifikasi (akurasi tinggi, kecepatan sedang).\n- **Single-Stage Detectors (YOLO, SSD)**: Memprediksi kelas dan bounding box langsung dalam satu kali forward pass terintegrasi (kecepatan *real-time* 60+ FPS).\n\n---\n\n## 2. Segmentasi Citra (Image Segmentation)\n\n- **Semantic Segmentation**: Mengklasifikasikan setiap piksel ke dalam kelas label tanpa membedakan antar-individu (misal: semua orang diwarnai merah).\n- **Instance Segmentation**: Mengklasifikasikan setiap piksel sekaligus membedakan entitas individu yang berbeda (orang A biru, orang B kuning).\n\n### Arsitektur U-Net\nU-Net adalah jaringan berbentuk huruf \"U\" dengan arsitektur **Encoder-Decoder**:\n1. **Contracting Path (Encoder)**: Konvolusi berulang dan pooling untuk menangkap konteks semantik global.\n2. **Expansive Path (Decoder)**: Up-convolution (transposed convolution) untuk merekonstruksi resolusi spasial tinggi.\n3. **Skip Connections**: Menggabungkan fitur beresolusi tinggi langsung dari encoder ke decoder untuk menjaga detail tepi objek.",
    miniDrill: {
      title: "Object Detection (IoU/YOLO) & U-Net Quick Check",
      starterCode: "def compute_iou(boxA: list[float], boxB: list[float]) -> float:\n    # Format box: [x1, y1, x2, y2]\n    # Hitung Intersection over Union (IoU) antara boxA dan boxB\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# # box: [0, 0, 10, 10] dan [5, 0, 15, 10]\n# # Intersection area = 5 * 10 = 50\n# # Area A = 100, Area B = 100, Union = 100 + 100 - 50 = 150\n# # IoU = 50 / 150 = 0.3333",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "def compute_iou(boxA: list[float], boxB: list[float]) -> float:\n    # Format box: [x1, y1, x2, y2]\n    # Hitung Intersection over Union (IoU) antara boxA dan boxB\n    pass\n\n# --- Verifikasi Uji Otomatis ---\n# # box: [0, 0, 10, 10] dan [5, 0, 15, 10]\n# # Intersection area = 5 * 10 = 50\n# # Area A = 100, Area B = 100, Union = 100 + 100 - 50 = 150\n# # IoU = 50 / 150 = 0.3333",
  },
  {
    slug: "text-tfidf-word-embeddings",
    epochNumber: 47,
    track: "harness-ai",
    title: "Text Embeddings, TF-IDF & Word2Vec",
    titleId: "Representasi Teks, TF-IDF & Word Embeddings",
    summary: "Map discrete tokens into geometric vector spaces via TF-IDF weighting and dense skip-gram embeddings.",
    summaryId: "Petakan kata ke ruang vektor kontinu melalui TF-IDF, cosine similarity, dan Word2Vec.",
    prerequisites: ["neural-networks-backprop", "cs50p-regex"],
    readingMinutes: 16,
    datasetId: "titanic",
    linkedSimulatorId: "transformer-attention-lab",
    legacyIds: ["ioai_15_text_processing_embeddings", "module_ioai_nlp"],
    markdownBody: "# Praproses Teks, TF-IDF, & Word Embeddings\n\nPemrosesan Bahasa Alami (*Natural Language Processing* / NLP) menjembatani komunikasi bahasa manusia dan pemahaman komputasi mesin. Karena komputer hanya memahami angka dan matriks, teks harus diubah menjadi representasi vektor numerik.\n\n---\n\n## 1. Alur Praproses Teks Standar\n\n1. **Pembersihan Teks**: Menghapus tanda baca, tag HTML, angka yang tidak relevan, dan konversi ke huruf kecil (*case folding*).\n2. **Tokenisasi**: Membagi paragraf atau kalimat menjadi unit-unit kata atau subkata (*tokens*).\n3. **Penghapusan Stopwords**: Menyaring kata-kata umum dengan informasi rendah (seperti \"dan\", \"di\", \"yang\").\n4. **Lemmatisasi vs Stemming**: Mengembalikan kata ke bentuk dasarnya (misal: \"berlari\" $\\rightarrow$ \"lari\").\n\n---\n\n## 2. Representasi Klasik: Bag-of-Words & TF-IDF\n\n### Term Frequency - Inverse Document Frequency (TF-IDF)\nMengukur seberapa penting sebuah kata $t$ dalam dokumen $d$ relatif terhadap seluruh korpus koleksi dokumen $D$:\n$$\\text{TF-IDF}(t, d, D) = \\text{TF}(t, d) \\times \\text{IDF}(t, D)$$\n$$\\text{IDF}(t, D) = \\log\\left( \\frac{1 + |D|}{1 + |\\{d \\in D : t \\in d\\}|} \\right) + 1$$\nKata yang sering muncul di seluruh dokumen korpus akan diberi bobot penalti rendah, sedangkan kata unik yang sering muncul dalam satu dokumen akan mendapat bobot tinggi.\n\n---\n\n## 3. Dense Word Embeddings: Word2Vec & GloVe\n\nModel TF-IDF menghasilkan representasi vektor yang sangat panjang, jarang (*sparse*), dan tidak menangkap makna semantik (jarak antar kata sama saja). Solusinya adalah **Dense Word Embeddings** di mana setiap kata dipetakan ke vektor padat berdimensi rendah ($d \\approx 100 - 300$).\n\n### A. Word2Vec\nBerdasarkan hipotesis distribusi: *\"kata-kata yang muncul dalam konteks yang mirip memiliki makna yang mirip\"*.\n- **Continuous Bag of Words (CBOW)**: Memprediksi kata target berdasarkan kata-kata konteks di sekitarnya.\n- **Skip-Gram**: Memprediksi kata-kata konteks di sekelilingnya berdasarkan kata target.\n\n### B. Properti Analogi Semantik\nVektor embedding dapat melakukan operasi aritmatika analogi makna:\n$$\\vec{v}_{\\text{King}} - \\vec{v}_{\\text{Man}} + \\vec{v}_{\\text{Woman}} \\approx \\vec{v}_{\\text{Queen}}$$\nKedekatan makna diukur menggunakan **Cosine Similarity**:\n$$\\cos(\\theta) = \\frac{\\mathbf{u} \\cdot \\mathbf{v}}{\\|\\mathbf{u}\\| \\|\\mathbf{v}\\|}$$",
    miniDrill: {
      title: "Text Embeddings, TF-IDF & Word2Vec Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 10.1 Representasi Teks, TF-IDF, & Word Embeddings (Word2Vec)\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 10.1 Representasi Teks, TF-IDF, & Word Embeddings (Word2Vec)\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "rnn-lstm-sequences",
    epochNumber: 48,
    track: "harness-ai",
    title: "Recurrent Networks & LSTM Gates",
    titleId: "Model Sekuensial RNN & Long Short-Term Memory (LSTM)",
    summary: "Model temporal dependencies with forget/input/output memory gates without exploding gradients.",
    summaryId: "Proses deret waktu dan teks sekuensial dengan gerbang memori forget/input/output LSTM.",
    prerequisites: ["text-tfidf-word-embeddings"],
    readingMinutes: 17,
    datasetId: "titanic",
    linkedSimulatorId: "transformer-attention-lab",
    legacyIds: ["ioai_16_rnn_lstm_nlp", "module_ioai_nlp"],
    markdownBody: "# Model Sekuensial: RNN, LSTM, & Analisis Sentimen\n\nTeks adalah data sekuensial alami di mana makna sebuah kata sangat bergantung pada urutan kata-kata sebelumnya. Jaringan neural standar (MLP) tidak memiliki memori urutan dan mensyaratkan input berukuran tetap, sehingga dibutuhkan arsitektur jaringan saraf berulang (*Recurrent Neural Networks*).\n\n---\n\n## 1. Arsitektur Recurrent Neural Network (RNN)\n\nRNN memproses token urutan satu per satu sambil mempertahankan status tersembunyi (*hidden state* $h_t$) sebagai representasi memori:\n$$h_t = \\tanh(W_{hh} h_{t-1} + W_{xh} x_t + b_h)$$\n$$y_t = \\text{softmax}(W_{hy} h_t + b_y)$$\n\n### Kelemahan RNN Klasik:\nSaat deret teks cukup panjang ($> 15$ kata), perkalian matriks berulang dalam *Backpropagation Through Time* (BPTT) menyebabkan gradien menyusut secara eksponensial (**Vanishing Gradient**) atau meledak (**Exploding Gradient**), sehingga RNN lupa konteks awal kalimat.\n\n---\n\n## 2. Arsitektur Long Short-Term Memory (LSTM)\n\nLSTM mengatasi masalah gradien lenyap dengan memperkenalkan **Cell State ($C_t$)** sebagai jalan tol informasi yang diatur oleh tiga mekanisme pintu (*gates*):\n\n1. **Forget Gate ($f_t$)**: Menentukan informasi apa dari status sel lama yang harus dibuang:\n   $$f_t = \\sigma(W_f [h_{t-1}, x_t] + b_f)$$\n2. **Input Gate ($i_t$)**: Menentukan informasi baru apa yang akan disimpan ke dalam status sel:\n   $$i_t = \\sigma(W_i [h_{t-1}, x_t] + b_i)$$\n   $$\\tilde{C}_t = \\tanh(W_c [h_{t-1}, x_t] + b_c)$$\n   $$C_t = f_t \\odot C_{t-1} + i_t \\odot \\tilde{C}_t$$\n3. **Output Gate ($o_t$)**: Menentukan hidden state output berdasarkan status sel yang telah diperbarui:\n   $$o_t = \\sigma(W_o [h_{t-1}, x_t] + b_o)$$\n   $$h_t = o_t \\odot \\tanh(C_t)$$\n\n---\n\n## 3. Implementasi Analisis Sentimen PyTorch\n\n```python\nimport torch\nimport torch.nn as nn\n\nclass SentimentLSTM(nn.Module):\n    def __init__(self, vocab_size: int, embed_dim: int, hidden_dim: int, num_classes: int = 2):\n        super().__init__()\n        self.embedding = nn.Embedding(vocab_size, embed_dim)\n        self.lstm = nn.LSTM(embed_dim, hidden_dim, batch_first=True)\n        self.fc = nn.Linear(hidden_dim, num_classes)\n\n    def forward(self, x: torch.Tensor) -> torch.Tensor:\n        embedded = self.embedding(x)\n        out, (hn, cn) = self.lstm(embedded)\n        # Gunakan status tersembunyi terakhir untuk klasifikasi\n        return self.fc(hn[-1])\n```",
    miniDrill: {
      title: "Recurrent Networks & LSTM Gates Quick Check",
      starterCode: "import numpy as np\n\nprint(\"EPOCH Module: 10.2 Model Sekuensial LSTM untuk Pemrosesan Bahasa Alami\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
      expectedNote: "Verify expected output in Python kernel",
    },
    starterNotebookCode: "import numpy as np\n\nprint(\"EPOCH Module: 10.2 Model Sekuensial LSTM untuk Pemrosesan Bahasa Alami\")\nx = np.linspace(-2.0, 2.0, 5)\ny = np.tanh(x)\nprint(\"Sample tensor x:\", x)\nprint(\"tanh(x):\", np.round(y, 4))\n",
  },
  {
    slug: "transformers-self-attention",
    epochNumber: 49,
    track: "harness-ai",
    title: "Self-Attention & Transformers",
    titleId: "Self-Attention & Arsitektur Transformer",
    summary: "Implement Scaled Dot-Product Attention in NumPy and trace why dividing by sqrt(d_k) preserves softmax gradients.",
    summaryId: "Implementasikan Scaled Dot-Product Attention di NumPy dan telusuri peran pembagi sqrt(d_k).",
    prerequisites: ["text-tfidf-word-embeddings", "linear-algebra-matrices"],
    readingMinutes: 18,
    datasetId: "uciml_iris",
    linkedSimulatorId: "transformer-attention",
    legacyIds: ["module_ioai_nlp", "ioai_15_text_processing_embeddings", "ioai_16_rnn_lstm_nlp", "ioai_17_transformers_llm", "nlp-transformer"],
    markdownBody: `## Scaled Dot-Product Attention

Given Queries $Q \\in \\mathbb{R}^{T \\times d_k}$, Keys $K \\in \\mathbb{R}^{T \\times d_k}$, and Values $V \\in \\mathbb{R}^{T \\times d_v}$:

$$\\text{Attention}(Q, K, V) = \\text{softmax}\\left( \\frac{Q K^T}{\\sqrt{d_k}} \\right) V$$

### Why Scale by $\\sqrt{d_k}$?

If entries of $q$ and $k$ have zero mean and unit variance, their dot product $q \\cdot k$ has variance $d_k$. Without scaling by $1/\\sqrt{d_k}$, large $d_k$ pushes dot products into extreme tails where softmax saturates and gradients vanish.`,
    paperToCode: {
      title: "Scaled Dot-Product Attention in NumPy",
      codeLines: [
        "import numpy as np",
        "def self_attention(Q, K, V):",
        "    d_k = K.shape[-1]",
        "    scores = (Q @ K.T) / np.sqrt(d_k)",
        "    shifted = scores - np.max(scores, axis=-1, keepdims=True)",
        "    exp_s = np.exp(shifted)",
        "    weights = exp_s / np.sum(exp_s, axis=-1, keepdims=True)",
        "    return weights @ V, weights",
      ],
      segments: [
        {
          id: "seg-scale",
          heading: "1. Scaled Similarity Scores",
          proseMarkdown: "Multiply $Q K^T$ producing shape \`(T, T)\` and divide by $\\sqrt{d_k}$ to keep variance near $1$.",
          codeLineRange: [3, 4],
        },
        {
          id: "seg-soft",
          heading: "2. Row-Wise Stable Softmax",
          proseMarkdown: "Normalize along keys (\`axis=-1\`) after subtracting row maxima so each query attends with weights summing to $1$.",
          codeLineRange: [5, 7],
        },
        {
          id: "seg-val",
          heading: "3. Weighted Value Aggregation",
          proseMarkdown: "Combine Value rows via \`weights @ V\` yielding output shape \`(T, d_v)\`.",
          codeLineRange: [8, 8],
        },
      ],
    },
    diagram: {
      id: "attention-flow",
      caption: "Scaled Dot-Product Attention matrix shapes for sequence length T and key dimension d_k.",
      svgMarkup: `<svg viewBox="0 0 640 165" xmlns="http://www.w3.org/2000/svg" fill="none">
  <rect x="20" y="24" width="84" height="48" rx="8" stroke="currentColor" stroke-width="1.5"/>
  <text x="62" y="46" text-anchor="middle" fill="currentColor" font-size="13" font-family="serif">Q</text>
  <text x="62" y="63" text-anchor="middle" fill="currentColor" font-size="11" font-family="monospace">(T, d_k)</text>
  <rect x="20" y="92" width="84" height="48" rx="8" stroke="currentColor" stroke-width="1.5"/>
  <text x="62" y="114" text-anchor="middle" fill="currentColor" font-size="13" font-family="serif">K^T</text>
  <text x="62" y="131" text-anchor="middle" fill="currentColor" font-size="11" font-family="monospace">(d_k, T)</text>
  <path d="M104 48L150 76M104 116L150 88" stroke="var(--accent-primary)" stroke-width="1.5"/>
  <rect x="152" y="52" width="136" height="60" rx="8" stroke="var(--accent-primary)" stroke-width="1.5"/>
  <text x="220" y="78" text-anchor="middle" fill="currentColor" font-size="13" font-family="serif">QK^T / sqrt(d_k)</text>
  <text x="220" y="98" text-anchor="middle" fill="currentColor" font-size="11" font-family="monospace">(T, T)</text>
  <path d="M288 82H328" stroke="var(--accent-primary)" stroke-width="1.5"/>
  <rect x="330" y="52" width="110" height="60" rx="8" stroke="currentColor" stroke-width="1.5"/>
  <text x="385" y="78" text-anchor="middle" fill="currentColor" font-size="13" font-family="serif">Softmax</text>
  <text x="385" y="98" text-anchor="middle" fill="currentColor" font-size="11" font-family="monospace">(T, T)</text>
  <path d="M440 82H486" stroke="currentColor" stroke-width="1.5"/>
  <rect x="488" y="52" width="130" height="60" rx="8" stroke="currentColor" stroke-width="1.5"/>
  <text x="553" y="78" text-anchor="middle" fill="currentColor" font-size="13" font-family="serif">Attn @ V</text>
  <text x="553" y="98" text-anchor="middle" fill="currentColor" font-size="11" font-family="monospace">(T, d_v)</text>
</svg>`,
    },
    miniDrill: {
      title: "Inspect Attention Output Shape",
      starterCode: `import numpy as np

T, d_k, d_v = 4, 8, 6
Q = np.ones((T, d_k))
K = np.ones((T, d_k))
V = np.arange(T * d_v, dtype=float).reshape(T, d_v)
scores = (Q @ K.T) / np.sqrt(d_k)
exp_s = np.exp(scores - scores.max(axis=-1, keepdims=True))
W = exp_s / exp_s.sum(axis=-1, keepdims=True)
print("Weights shape:", W.shape, "Output shape:", (W @ V).shape)`,
      expectedNote: "Weights shape: (4, 4), Output shape: (4, 6)",
    },
    starterNotebookCode: `import numpy as np

Q = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
K = np.array([[1.0, 0.0], [0.0, 1.0], [0.5, 0.5]])
V = np.array([[10.0, 0.0], [0.0, 10.0], [5.0, 5.0]])

scores = (Q @ K.T) / np.sqrt(K.shape[-1])
exp_s = np.exp(scores - np.max(scores, axis=-1, keepdims=True))
weights = exp_s / np.sum(exp_s, axis=-1, keepdims=True)
print("Attention weights:\n", np.round(weights, 3))
print("Context output:\n", np.round(weights @ V, 3))`,
  },
  {
    slug: "olympiad-ai-patterns",
    epochNumber: 50,
    track: "harness-ai",
    title: "OSN AI & IOAI Modeling Patterns",
    titleId: "Pola Soal Kompetisi OSN AI & IOAI",
    summary: "Diagnose learning curves, combine cross-validated out-of-fold pipelines, and avoid distribution shift bugs under exam pressure.",
    summaryId: "Diagnosis kurva belajar, gabungkan pipeline out-of-fold, dan hindari bug pergeseran distribusi saat ujian.",
    prerequisites: ["trees-ensembles-clustering", "kmeans-silhouette-clustering", "pytorch-cuda-training-loops", "cnn-resnet-architectures", "object-detection-yolo-unet", "rnn-lstm-sequences", "transformers-self-attention"],
    readingMinutes: 15,
    datasetId: "classification_credit",
    linkedSimulatorId: "bias-variance",
    legacyIds: ["tab-boss", "tab-tuning", "nlp-llm", "conv-alignment", "module_advanced_ai"],
    markdownBody: `## Learning Curve Diagnostics

Inspecting training vs validation trajectories separates capacity problems from variance problems before touching hyperparameters:

- **High training loss AND high validation loss:** Underfitting (high bias). Increase model expressiveness, add informative features, or train longer.
- **Low training loss AND rising validation loss:** Overfitting (high variance). Increase regularization $\\lambda$, add dropout, gather data, or stop earlier.
- **Large gap between CV score and test score:** Check feature leakage, group overlap, or target shift across splits.

### Out-of-Fold Ensembling

Average predictions from diverse model families (e.g., linear ridge + gradient boosted trees) computed strictly on out-of-fold validation predictions before fitting any blending weights.`,
    miniDrill: {
      title: "Out-of-Fold Blend Check",
      starterCode: `import numpy as np

oof_tree = np.array([0.82, 0.25, 0.68, 0.14])
oof_linear = np.array([0.74, 0.35, 0.72, 0.22])
blend = 0.6 * oof_tree + 0.4 * oof_linear
print("Blended predictions:", np.round(blend, 4))`,
      expectedNote: "Prints blended array [0.788, 0.29, 0.696, 0.172]",
    },
    starterNotebookCode: `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
import numpy as np

X, y = load_breast_cancer(return_X_y=True)
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
lr_scores = cross_val_score(make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)), X, y, cv=cv, scoring="roc_auc")
rf_scores = cross_val_score(RandomForestClassifier(n_estimators=80, random_state=42), X, y, cv=cv, scoring="roc_auc")
print("Logistic ROC-AUC:", round(float(np.mean(lr_scores)), 4))
print("RandomForest ROC-AUC:", round(float(np.mean(rf_scores)), 4))`,
  },
  {
    slug: "tools-linux-git-ssh",
    epochNumber: 51,
    track: "explore-python",
    title: "Linux Shell, Git & SSH Workflows",
    titleId: "Lingkungan Kerja Linux, Git & SSH",
    summary: "Master core shell navigation, text wrangling, Git version control, GPU monitoring, and remote SSH sessions for IOAI 2027 server environments.",
    summaryId: "Kuasai navigasi shell Linux, manipulasi teks, kontrol versi Git, pemantauan GPU, dan SSH server sesuai Silabus IOAI 2027.",
    prerequisites: ["python-memory-vectors"],
    readingMinutes: 14,
    datasetId: "uciml_iris",
    linkedSimulatorId: "numpy-sandbox",
    legacyIds: ["mit-missing-semester", "linux-git-ssh"],
    markdownBody: `## Mengapa Lingkungan Server Penting di IOAI 2027

Kompetisi IOAI berlangsung pada server Linux bersama dengan JupyterLab dan GPU. Berdasarkan **MIT The Missing Semester** dan Silabus IOAI 2027, berikut perintah inti yang wajib dikuasai:

### 1. Navigasi Shell & Manajemen Berkas
- \`ls -la\`, \`cd\`, \`pwd\`, \`mkdir -p\`, \`cp -r\`, \`mv\`, \`rm -i\`
- \`chmod +x script.sh\` untuk memberi izin eksekusi.
- \`head -n 20 data.csv\`, \`wc -l train.csv\`, \`grep -rn "TODO" src/\`, dan pipe (\`|\`) untuk inspeksi cepat tanpa memuat seluruh file ke Python.

### 2. Pemantauan Sumber Daya GPU & Proses
- \`nvidia-smi\` untuk memeriksa utilisasi GPU, memori VRAM, dan PID proses aktif.
- \`htop\` atau \`df -h\` untuk memantau RAM CPU serta sisa kapasitas penyimpanan dataset.

### 3. Kontrol Versi Git & Kerja Jarak Jauh SSH
- \`git status\`, \`git diff\`, \`git add -A\`, \`git commit -m "baseline"\`, \`git push origin main\`.
- \`ssh -i key.pem user@host\` serta port forwarding JupyterLab (\`ssh -L 8888:localhost:8888 user@host\`).`,
    miniDrill: {
      title: "Ringkasan Perintah Pipeline Data",
      starterCode: `commands = [
    ("Inspeksi GPU", "nvidia-smi"),
    ("Cek baris CSV", "wc -l train.csv"),
    ("Status Git", "git status -s"),
    ("Tunnel Jupyter", "ssh -L 8888:localhost:8888 user@server"),
]
for label, cmd in commands:
    print(f"{label:16s} -> {cmd}")`,
      expectedNote: "Mencetak daftar 4 perintah inti lingkungan kerja server IOAI 2027.",
    },
    starterNotebookCode: `import platform, shutil, os
print("OS:", platform.platform())
print("CPU cores:", os.cpu_count())
disk = shutil.disk_usage(".")
print(f"Free disk: {disk.free / (1024**3):.2f} GB")`,
  },
  {
    slug: "audio-speech",
    epochNumber: 52,
    track: "harness-ai",
    title: "Audio & Speech Modeling (Whisper, HuBERT)",
    titleId: "Pemrosesan Audio & Speech (Whisper / HuBERT)",
    summary: "Convert raw waveforms into spectrograms and leverage pretrained speech encoders (HuBERT, Whisper, Qwen-Audio) for IOAI 2027 tasks.",
    summaryId: "Ubah sinyal suara menjadi spektrogram dan manfaatkan encoder audio pralatih (HuBERT, Whisper, Qwen-Audio) untuk Silabus IOAI 2027.",
    prerequisites: ["transformers-self-attention"],
    readingMinutes: 15,
    datasetId: "uciml_iris",
    linkedSimulatorId: "transformer-attention",
    legacyIds: ["hf-audio", "audio-processing"],
    markdownBody: `## Representasi Sinyal Audio ke Spektrogram

Gelombang suara digital direpresentasikan sebagai vektor amplitudo 1D pada *sample rate* $f_s$ (umumnya $16\\,\\text{kHz}$ untuk model ucapan). Agar dapat diproses CNN maupun Transformer, sinyal dibagi menjadi jendela pendek lalu ditransformasikan dengan **STFT** (*Short-Time Fourier Transform*) menjadi **Mel-Spectrogram**.

$$S_{\\text{mel}}(t, k) = \\log\\left( \\sum_{f} M_{k, f} \\, |\\text{STFT}(x)(t, f)|^2 + \\epsilon \\right)$$

### Model Audio Pralatih di Silabus IOAI 2027
- **HuBERT / Wav2Vec 2.0:** *Self-supervised encoder* yang belajar representasi fonetik dari audio mentah tanpa label; kuat untuk klasifikasi nada/emosi dan tugas ekstraksi fitur.
- **Whisper:** Model *encoder-decoder* seq2seq untuk transkripsi otomatis (ASR) dan translasi multibahasa.
- **Qwen-Audio / Voxtral:** Model multimodal audio-teks untuk tanya jawab dan pemahaman konteks suara.`,
    miniDrill: {
      title: "Hitung Energi Frame Audio",
      starterCode: `import numpy as np

sr = 16000
t = np.linspace(0, 1, sr, endpoint=False)
wave = 0.5 * np.sin(2 * np.pi * 440 * t)
rms = float(np.sqrt(np.mean(wave ** 2)))
print("RMS 440Hz sine:", round(rms, 4))`,
      expectedNote: "Nilai RMS mendekati 0.3536 (0.5 / sqrt(2)).",
    },
    starterNotebookCode: `import numpy as np

sr = 16000
t = np.linspace(0, 1, sr, endpoint=False)
signal = np.sin(2 * np.pi * 440 * t) + 0.3 * np.sin(2 * np.pi * 880 * t)
spec = np.abs(np.fft.rfft(signal))
freqs = np.fft.rfftfreq(sr, 1 / sr)
peak_hz = float(freqs[np.argmax(spec)])
print("Frekuensi dominan (Hz):", round(peak_hz, 2))`,
  }
];

export const EPOCH_MODULE_BY_SLUG: Record<string, EpochModule> = Object.fromEntries(
  EPOCH_MODULES.map((m) => [m.slug, m])
);

export function resolveModuleSlug(slugOrLegacyId: string): EpochModule | undefined {
  if (EPOCH_MODULE_BY_SLUG[slugOrLegacyId]) {
    return EPOCH_MODULE_BY_SLUG[slugOrLegacyId];
  }
  return EPOCH_MODULES.find((m) => m.legacyIds.includes(slugOrLegacyId));
}
