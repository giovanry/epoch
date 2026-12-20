export interface IoaiArchiveProblem {
  id: string;
  year: 2024 | 2025 | 2026 | 2027;
  event: "EKKA" | "Pelatnas" | "IOAI" | "Internasional";
  kind: "Teori/Esai" | "Pemrograman/Praktik";
  syllabusSection: 1 | 2 | 3 | 4 | 5;
  title: string;
  summary: string;
  metric?: string;
  officialUrl: string;
  solutionUrl?: string;
  promptMarkdown: string;
  officialSolutionMarkdown: string;
  starterCode?: string;
}

export const IOAI_ARCHIVE_PROBLEMS: IoaiArchiveProblem[] = [
  {
    id: "ekka-2026-1-1",
    year: 2026,
    event: "EKKA",
    kind: "Pemrograman/Praktik",
    syllabusSection: 4,
    title: "1.1 Membership Inference Attack",
    summary: "Deteksi apakah sebuah teks masuk dalam data latih model bahasa berdasarkan sinyal kepercayaan/loss (privasi model).",
    metric: "ROC-AUC",
    officialUrl: "https://www.kaggle.com/t/be85fb60274648c0a5b3dbe8e1681ffa",
    solutionUrl: "https://docs.google.com/presentation/d/1G_vTJEUN8fcrIWYILkkNVSzERtRjgLz8/edit",
    promptMarkdown:
      "Soal final **EKKA 2026** (Bagian NLP & Privasi Model). Diberikan skor log-probabilitas / perplexity dari sampel teks, bangun klasifier untuk membedakan data anggota (*member*) vs bukan anggota (*non-member*) data latih.\n\nEvaluasi menggunakan **ROC-AUC** pada data uji Kaggle.",
    officialSolutionMarkdown:
      "Pendekatan baseline: bandingkan distribusi *loss* dan *min-k% prob* antar sampel, lalu latih regresi logistik terkalibrasi di atas fitur agregat token (mean, std, kuantil ke-10, panjang teks).",
    starterCode: `import numpy as np
import pandas as pd
from sklearn.metrics import roc_auc_score
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold

def extract_mia_features(token_logprobs: list[float]) -> dict[str, float]:
    arr = np.asarray(token_logprobs, dtype=np.float32)
    k = max(1, int(0.2 * len(arr)))
    min_k = np.sort(arr)[:k].mean()
    return {
        "mean_lp": float(arr.mean()),
        "std_lp": float(arr.std()),
        "min_k_20": float(min_k),
        "length": float(len(arr)),
    }

# Muat train.csv / test.csv dari Kaggle jika dijalankan lokal
print("Baseline Membership Inference Attack siap dijalankan.")
`,
  },
  {
    id: "ekka-2026-1-2",
    year: 2026,
    event: "EKKA",
    kind: "Pemrograman/Praktik",
    syllabusSection: 4,
    title: "1.2 Leave You on the Back of the Earth",
    summary: "Klasifikasi nada dan fitur akustik dari rekaman audio menjadi label kategori target.",
    metric: "Macro F1",
    officialUrl: "https://www.kaggle.com/t/4d2f203b54db4a4d84bad9fe3ac489bd",
    solutionUrl: "https://docs.google.com/presentation/d/1G_vTJEUN8fcrIWYILkkNVSzERtRjgLz8/edit",
    promptMarkdown:
      "Soal final **EKKA 2026** (Bagian Audio). Ubah gelombang suara menjadi representasi spektrogram / MFCC, lalu klasifikasikan nada audio menggunakan model klasik maupun encoder pralatih.",
    officialSolutionMarkdown:
      "Ekstrak Mel-Spectrogram dan statistik spektral (centroid, bandwidth, zero-crossing rate) atau fine-tune encoder audio seperti HuBERT/Wav2Vec2 dengan augmentasi *SpecAugment*.",
    starterCode: `import numpy as np
from sklearn.metrics import f1_score

def compute_energy_frames(signal: np.ndarray, frame_size: int = 1024, hop: int = 512) -> np.ndarray:
    frames = [signal[i:i + frame_size] for i in range(0, max(1, len(signal) - frame_size), hop)]
    return np.array([np.mean(f ** 2) for f in frames], dtype=np.float32)

# Ganti dengan loader librosa / torchaudio pada dataset Kaggle
sr = 16000
dummy = np.sin(2 * np.pi * 440 * np.linspace(0, 1, sr))
print("Jumlah frame energi:", len(compute_energy_frames(dummy)))
`,
  },
  {
    id: "ekka-2026-1-3",
    year: 2026,
    event: "EKKA",
    kind: "Pemrograman/Praktik",
    syllabusSection: 3,
    title: "1.3 Scan Beras",
    summary: "Segmentasi piksel citra butir beras untuk memisahkan objek dari latar belakang.",
    metric: "Mean IoU / Dice",
    officialUrl: "https://www.kaggle.com/t/39bf925f71644dbab8bd26dcd7e66568",
    solutionUrl: "https://docs.google.com/presentation/d/1G_vTJEUN8fcrIWYILkkNVSzERtRjgLz8/edit",
    promptMarkdown:
      "Soal final **EKKA 2026** (Bagian Computer Vision). Bangun model segmentasi citra untuk menghasilkan *mask* biner setiap butir beras pada hasil pemindaian.",
    officialSolutionMarkdown:
      "Kombinasikan *BCEWithLogitsLoss + Dice Loss* dengan arsitektur U-Net ber-encoder ResNet pralatih serta augmentasi rotasi/flip dan *morphological post-processing*.",
    starterCode: `import numpy as np

def iou_score(pred_mask: np.ndarray, true_mask: np.ndarray, eps: float = 1e-6) -> float:
    pred = pred_mask.astype(bool)
    true = true_mask.astype(bool)
    inter = np.logical_and(pred, true).sum()
    union = np.logical_or(pred, true).sum()
    return float((inter + eps) / (union + eps))

# Uji metrik IoU sederhana
a = np.zeros((8, 8)); a[2:6, 2:6] = 1
b = np.zeros((8, 8)); b[3:7, 2:6] = 1
print("Contoh IoU:", round(iou_score(a, b), 4))
`,
  },
  {
    id: "ekka-2026-2-1",
    year: 2026,
    event: "EKKA",
    kind: "Pemrograman/Praktik",
    syllabusSection: 1,
    title: "2.1 Alien Color Classification",
    summary: "Klasifikasi warna dengan kNN serta deteksi anomali sampel di luar distribusi latih.",
    metric: "Macro F1",
    officialUrl: "https://www.kaggle.com/t/02b13274337b4327bdc00def4eda6b86",
    solutionUrl: "https://docs.google.com/presentation/d/1G_vTJEUN8fcrIWYILkkNVSzERtRjgLz8/edit",
    promptMarkdown:
      "Soal final **EKKA 2026** (Machine Learning). Gunakan metrik jarak pada ruang fitur warna (RGB/HSV/Lab) untuk klasifikasi berbasis kNN dan identifikasi titik anomali.",
    officialSolutionMarkdown:
      "Lakukan penskalaan fitur atau transformasi ke ruang perseptual (CIE Lab), lalu gabungkan skor jarak kNN (*Local Outlier Factor* atau jarak tetangga ke-$k$) untuk menandai kelas anomali.",
    starterCode: `import numpy as np
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline

rng = np.random.default_rng(42)
X = np.vstack([rng.normal(0, 0.4, (40, 3)), rng.normal(2.0, 0.4, (40, 3))])
y = np.array([0] * 40 + [1] * 40)

pipe = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=5))
pipe.fit(X, y)
print("Akurasi baseline kNN:", round(float(pipe.score(X, y)), 4))
`,
  },
  {
    id: "ekka-2026-2-2",
    year: 2026,
    event: "EKKA",
    kind: "Pemrograman/Praktik",
    syllabusSection: 1,
    title: "2.2 Dua Puluh Stasiun Cuaca",
    summary: "Analisis dan reduksi dimensi (PCA) pada data deret waktu sensor dua puluh stasiun cuaca.",
    metric: "RMSE / Explained Variance",
    officialUrl: "https://www.kaggle.com/t/1b33aa94a1f84d31a0e63e0eca45c977",
    solutionUrl: "https://docs.google.com/presentation/d/1G_vTJEUN8fcrIWYILkkNVSzERtRjgLz8/edit",
    promptMarkdown:
      "Soal final **EKKA 2026** (Machine Learning). Diberikan pengukuran multivariat dari 20 stasiun cuaca, terapkan reduksi dimensi dan rekonstruksi / prediksi nilai hilang tanpa kebocoran data.",
    officialSolutionMarkdown:
      "Standardisasi per fitur hanya pada data latih, terapkan PCA untuk menangkap komponen spasial dominan, lalu bandingkan galat rekonstruksi terhadap variansi yang dijelaskan.",
    starterCode: `import numpy as np
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(0)
base = rng.normal(size=(120, 2))
W = rng.normal(size=(2, 20))
X_weather = base @ W + 0.1 * rng.normal(size=(120, 20))

X_std = StandardScaler().fit_transform(X_weather)
pca = PCA(n_components=3).fit(X_std)
print("Explained variance ratio:", np.round(pca.explained_variance_ratio_, 4))
`,
  },
  {
    id: "ekka-2026-2-3",
    year: 2026,
    event: "EKKA",
    kind: "Pemrograman/Praktik",
    syllabusSection: 4,
    title: "2.3 Kunjungan Negara",
    summary: "Pencocokan teks lintas bahasa (translasi dan retrieval) untuk mengidentifikasi relasi kunjungan antarnegara.",
    metric: "Recall@K / Accuracy",
    officialUrl: "https://www.kaggle.com/t/9df5498542ae4b56bfa9f7892a9d06cc",
    solutionUrl: "https://docs.google.com/presentation/d/1G_vTJEUN8fcrIWYILkkNVSzERtRjgLz8/edit",
    promptMarkdown:
      "Soal final **EKKA 2026** (Bagian NLP). Bangun sistem *retrieval* / translasi teks untuk mencocokkan kueri dengan dokumen target kunjungan negara paling relevan.",
    officialSolutionMarkdown:
      "Gabungkan *lexical retrieval* (TF-IDF / BM25) dengan *dense multilingual embeddings* (cosine similarity) serta normalisasi nama entitas untuk meningkatkan Recall@K.",
    starterCode: `import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

docs = [
    "Delegasi menghadiri konferensi AI di Astana Kazakhstan",
    "Kunjungan penelitian robotika ke Tokyo Jepang",
    "Pertukaran pelajar informatika menuju Beijing Tiongkok",
]
query = ["olimpiade kecerdasan buatan Kazakhstan"]

vec = TfidfVectorizer()
X = vec.fit_transform(docs + query)
scores = cosine_similarity(X[-1], X[:-1]).ravel()
print("Skor kemiripan:", np.round(scores, 4))
`,
  },
  {
    id: "ekka-2025-essay",
    year: 2025,
    event: "EKKA",
    kind: "Teori/Esai",
    syllabusSection: 1,
    title: "Esai Final EKKA 2025: Teori & Matematika AI",
    summary: "Soal esai tertulis final EKKA 2025 mencakup derivasi optimasi, probabilitas Bayes, dan evaluasi model.",
    officialUrl: "https://ioai.toki.id/assets/soal2025/Ekshibisi_Essay_Final_AI.pdf",
    promptMarkdown:
      "Latihan pemanasan teori berdasarkan **Esai Final EKKA 2025**:\n\nDiberikan fungsi rugi *Mean Squared Error* dengan regularisasi $L_2$ (*Ridge Regression*):\n\n$$J(w) = \\frac{1}{n} \\|Xw - y\\|_2^2 + \\lambda \\|w\\|_2^2$$\n\n1. Turunkan gradien $\\nabla_w J(w)$ terhadap vektor bobot $w$.\n2. Tunjukkan bentuk tertutup (*closed-form solution*) saat $\\nabla_w J(w) = 0$.\n3. Jelaskan mengapa matriks $X^\\top X + n\\lambda I$ selalu *invertible* untuk setiap $\\lambda > 0$.",
    officialSolutionMarkdown:
      "1. Gradien:\n\n$$\\nabla_w J(w) = \\frac{2}{n} X^\\top (Xw - y) + 2\\lambda w$$\n\n2. Setarakan dengan nol:\n\n$$(X^\\top X + n\\lambda I) w = X^\\top y \\implies w^* = (X^\\top X + n\\lambda I)^{-1} X^\\top y$$\n\n3. Karena $X^\\top X$ simetris semidefinit positif (seluruh nilai eigen $\\mu_i \\ge 0$), penambahan $n\\lambda I$ menggeser seluruh nilai eigen menjadi $\\mu_i + n\\lambda > 0$, sehingga determinan tidak nol dan matriks pasti dapat dibalik.",
  },
  {
    id: "ekka-2025-coding",
    year: 2025,
    event: "EKKA",
    kind: "Pemrograman/Praktik",
    syllabusSection: 2,
    title: "Final Pemrograman EKKA 2025",
    summary: "Paket soal pemrograman Python & pemodelan ML/DL dari babak final EKKA 2025.",
    metric: "Skor 0-100",
    officialUrl: "https://ioai.toki.id/assets/soal2025/EKKA_2025_coding_problems.pdf",
    promptMarkdown:
      "Kumpulan soal pemrograman final **EKKA 2025**. Gunakan *Starter Notebook* di bawah untuk melatih pipeline pra-proses, cross-validation, serta logging eksperimen baseline.",
    officialSolutionMarkdown:
      "Pastikan validasi silang bebas kebocoran data (*Pipeline* Scikit-Learn) dan selalu bandingkan model neural terhadap baseline klasik terkalibrasi.",
    starterCode: `import numpy as np
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.datasets import make_classification

X, y = make_classification(n_samples=200, n_features=8, random_state=42)
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
pipe = make_pipeline(StandardScaler(), LogisticRegression(C=1.0))
scores = cross_val_score(pipe, X, y, cv=cv, scoring="f1_macro")
print("Mean Macro F1:", round(float(scores.mean()), 4))
`,
  },
  {
    id: "ekka-2025-daring",
    year: 2025,
    event: "EKKA",
    kind: "Teori/Esai",
    syllabusSection: 1,
    title: "Seleksi Daring EKKA 2025 (TLX TOKI)",
    summary: "Soal cerita logika, matematika, dan Python dasar berformat output-only di platform TLX TOKI.",
    officialUrl: "https://tlx.toki.id/problems/ekshibisi-osn-ai-2025",
    promptMarkdown:
      "Latihan pemanasan seleksi daring **EKKA 2025**. Coba analisis soal peluang bersyarat berikut sebelum membuka naskah resmi di TLX:\n\nSebuah tes penyakit langka memiliki sensitivitas (*Recall*) $0.95$ dan tingkat *False Positive* $0.05$. Jika prevalensi penyakit di populasi adalah $1\\%$, hitung peluang $P(\\text{Sakit} \\mid \\text{Tes Positif})$ menggunakan Teorema Bayes.",
    officialSolutionMarkdown:
      "Dengan Teorema Bayes:\n\n$$P(D \\mid +) = \\frac{0.95 \\times 0.01}{(0.95 \\times 0.01) + (0.05 \\times 0.99)} = \\frac{0.0095}{0.0590} \\approx 0.1610 \\; (16.1\\%)$$\n\nMeskipun akurasi tes tinggi, rendahnya prevalensi membuat mayoritas hasil positif merupakan *false positive*.",
  },
  {
    id: "ioai-2026-astana",
    year: 2026,
    event: "IOAI",
    kind: "Pemrograman/Praktik",
    syllabusSection: 3,
    title: "Arsip Resmi IOAI 2026 (Astana, Kazakhstan)",
    summary: "Repositori resmi soal, dataset, dan notebook baseline kompetisi IOAI 2026.",
    metric: "Skor Normalisasi 0-100",
    officialUrl: "https://github.com/IOAI-official/IOAI-2026",
    promptMarkdown:
      "Buka repositori resmi **IOAI 2026** di GitHub untuk mengunduh task notebook, lalu gunakan *Starter Notebook* untuk menyusun template eksperimen lokal di **Epoch Companion App**.",
    officialSolutionMarkdown:
      "Skor IOAI dinormalisasi terhadap skor *baseline* dan solusi panitia. Prioritaskan validasi lokal yang mencerminkan distribusi uji serta efisiensi iterasi eksperimen.",
    starterCode: `import torch

print("PyTorch version:", torch.__version__)
print("CUDA available:", torch.cuda.is_available())
# Sesuaikan dengan task notebook resmi dari github.com/IOAI-official/IOAI-2026
`,
  },
  {
    id: "ioai-2025-beijing",
    year: 2025,
    event: "IOAI",
    kind: "Pemrograman/Praktik",
    syllabusSection: 4,
    title: "Arsip Resmi IOAI 2025 (Beijing, Tiongkok)",
    summary: "Kumpulan task resmi CV, NLP, dan ML praktis dari IOAI 2025 di Beijing.",
    metric: "Skor Normalisasi 0-100",
    officialUrl: "https://github.com/IOAI-official/IOAI-2025",
    promptMarkdown:
      "Kumpulan soal resmi **IOAI 2025** (Beijing) tersedia dalam format Jupyter Notebook di repositori resmi IOAI.",
    officialSolutionMarkdown:
      "Biasakan memulai dari baseline sederhana, audit format submission, lalu tingkatkan arsitektur berdasarkan bukti validasi.",
    starterCode: `import numpy as np
import pandas as pd

# Kerangka evaluasi dan logging eksperimen IOAI
def save_experiment(name: str, val_score: float) -> None:
    print(f"[EXP] {name} -> val_score={val_score:.5f}")

save_experiment("baseline_v1", 0.0)
`,
  },
  {
    id: "ioai-2024-burgas",
    year: 2024,
    event: "IOAI",
    kind: "Pemrograman/Praktik",
    syllabusSection: 2,
    title: "Arsip Resmi IOAI 2024 (Burgas, Bulgaria)",
    summary: "Task perdana IOAI internasional (Computer Vision, NLP, ML) lengkap dengan repositori resmi.",
    metric: "Skor Normalisasi 0-100",
    officialUrl: "https://github.com/IOAI-official/IOAI-2024",
    solutionUrl: "https://ioai-official.org/2024-tasks/",
    promptMarkdown:
      "Pelajari soal perdana **IOAI 2024** di Burgas sebagai latihan integrasi antara teori deep learning dan pemecahan masalah berbasis dataset nyata.",
    officialSolutionMarkdown:
      "Gunakan arsitektur pralatih yang relevan dengan modalitas soal dan perhatikan batas komputasi serta waktu kontes (6 jam).",
    starterCode: `import numpy as np
print("Starter notebook IOAI 2024 siap digunakan.")
`,
  },
  {
    id: "intl-haio-hungary",
    year: 2025,
    event: "Internasional",
    kind: "Pemrograman/Praktik",
    syllabusSection: 2,
    title: "Olimpiade AI Hungaria (HAIO)",
    summary: "Soal, solusi, dan materi latihan seleksi nasional Hungaria yang terstruktur.",
    officialUrl: "https://github.com/Hungarian-AI-Olympiad/HAIO-Hungarian-AI-Olympiad",
    promptMarkdown: "Arsip soal dan solusi **Hungarian AI Olympiad (HAIO)** untuk latihan menengah sebelum IOAI.",
    officialSolutionMarkdown: "Bandingkan implementasi Anda dengan solusi resmi di repositori HAIO.",
    starterCode: `import numpy as np\nprint("Starter notebook latihan HAIO siap.")\n`,
  },
  {
    id: "intl-poland-2025",
    year: 2025,
    event: "Internasional",
    kind: "Pemrograman/Praktik",
    syllabusSection: 5,
    title: "Olimpiade AI Polandia (I & II OlimpiadaAI)",
    summary: "Arsip soal tingkat nasional Polandia untuk latihan klasik, CV, NLP, dan RL.",
    officialUrl: "https://github.com/OlimpiadaAI/II-OlimpiadaAI",
    promptMarkdown: "Latihan tingkat menengah dari **OlimpiadaAI Polandia 2025** lengkap dengan dataset dan solusi referensi.",
    officialSolutionMarkdown: "Pelajari strategi feature engineering dan validasi lintas lipatan pada repositori resmi.",
    starterCode: `import numpy as np\nprint("Starter notebook OlimpiadaAI siap.")\n`,
  },
  {
    id: "intl-neoai-2025",
    year: 2025,
    event: "Internasional",
    kind: "Pemrograman/Praktik",
    syllabusSection: 3,
    title: "NEOAI 2025 (Eurasia Utara)",
    summary: "Kompetisi regional Kaggle berstandar IOAI untuk melatih alur eksperimen berwaktu.",
    officialUrl: "https://www.kaggle.com/competitions/neoai-2025/overview",
    promptMarkdown: "Simulasikan kontes regional **NEOAI 2025** di Kaggle untuk mengasah strategi eksperimen 5-6 jam.",
    officialSolutionMarkdown: "Gunakan pembagian waktu eksplorasi data (30m), baseline submission (45m), iterasi utama, dan ensembling akhir.",
    starterCode: `import numpy as np\nprint("Starter notebook NEOAI 2025 siap.")\n`,
  },
];
