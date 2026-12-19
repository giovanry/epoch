import json
from pathlib import Path

curriculum_path = Path("curriculum/manifests/curriculum.json")
with open(curriculum_path, "r", encoding="utf-8") as f:
    data = json.load(f)

ai_mods = [m for m in data if m.get("track") != "informatics" and not m.get("id", "").startswith("module_pkd")]
info_mods = [m for m in data if m.get("track") == "informatics" or m.get("id", "").startswith("module_pkd")]

data_dir = Path("frontend/src/data")
data_dir.mkdir(parents=True, exist_ok=True)

# Generate ai-ekka-curriculum.ts
ai_ts_content = """/**
 * AXION AI & DATA SCIENCE (EKKA OSN) CURRICULUM DATA
 * Strictly isolated: Zero references to Informatika / PKD / C++
 */

export interface MathBridgeItem {
  id: string;
  concept_name: string;
  latex_formula: string;
  tensor_dimensions: string;
  python_vectorized_code: string;
  explanation: string;
}

export interface VideoSession {
  id: string;
  title: string;
  type: "youtube" | "local";
  language: string;
  urlOrId: string;
  duration?: string;
}

export interface AiLesson {
  id: string;
  module_id?: string;
  module_title?: string;
  track_id?: string;
  track_title?: string;
  title: string;
  type: "CODING" | "THEORY" | "JUPYTER_PROJECT";
  content_path: string;
  video_url?: string;
  video_id?: string;
  videos?: VideoSession[];
  starter_code?: string;
  test_assertions?: string;
  markdown_content?: string;
  is_completed?: boolean;
  math_bridges?: MathBridgeItem[];
  quiz?: {
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  };
}

export interface AiModule {
  id: string;
  track?: string;
  track_id?: string;
  track_title?: string;
  title: string;
  description: string;
  level?: string;
  estimated_hours?: number;
  lessons: AiLesson[];
}

export interface AiTrack {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  modules: string[];
}

export const AI_TRACKS: AiTrack[] = [
  {
    id: "track_1",
    title: "Fase 1: Sintaksis Python & Algoritma",
    subtitle: "Fondasi Bahasa & Model Memori Objek",
    description: "Struktur data bawaan Python, manajemen memori, list comprehension, dan algoritma komputasi dasar.",
    modules: [
      "module_python_foundations",
      "module_cs50p_01_functions_variables",
      "module_cs50p_02_conditionals",
      "module_cs50p_03_loops",
      "module_cs50p_04_exceptions",
      "module_cs50p_05_libraries"
    ]
  },
  {
    id: "track_2",
    title: "Fase 2: Aljabar Linier & Kalkulus Vektor",
    subtitle: "Matematika Vektor & Komputasi NumPy",
    description: "Perkalian dot matriks, broadcasting tensor, eigenvalue, gradien parsial, dan analisis data Pandas.",
    modules: [
      "module_data_science",
      "module_cs50p_06_unit_tests",
      "module_cs50p_07_file_io",
      "module_cs50p_08_regex",
      "module_cs50p_09_oop",
      "module_cs50p_10_et_cetera"
    ]
  },
  {
    id: "track_3",
    title: "Fase 3: Machine Learning Teori & Pembuktian",
    subtitle: "Regresi, Klasifikasi & Evaluasi Model",
    description: "Gradient descent, logistic regression, support vector machines, decision trees, dan metrik akurasi/F1.",
    modules: [
      "module_machine_learning",
      "module_cs50ai_00_search",
      "module_cs50ai_01_knowledge",
      "module_cs50ai_02_uncertainty"
    ]
  },
  {
    id: "track_4",
    title: "Fase 4: Deep Learning & Proyek Kaggle",
    subtitle: "Neural Networks, CNNs & Kompetisi Data",
    description: "Backpropagation matriks, convolutional neural networks, transfer learning, dan submission pipeline Kaggle.",
    modules: [
      "module_deep_learning",
      "module_cs50ai_03_optimization",
      "module_cs50ai_04_learning",
      "module_cs50ai_05_neural_networks"
    ]
  }
];

export const AI_KAGGLE_DATASETS = [
  { id: "titanic", name: "Titanic: Machine Learning from Disaster", size: "60 KB", type: "tabular", rows: 891 },
  { id: "house_prices", name: "House Prices: Advanced Regression", size: "450 KB", type: "tabular", rows: 1460 },
  { id: "mnist", name: "Digit Recognizer (MNIST 28x28)", size: "15 MB", type: "vision", rows: 42000 },
  { id: "synthetic_dirty", name: "Synthetic Dirty Dataset (OSN Benchmark)", size: "1.2 MB", type: "tabular", rows: 5000 }
];

export const AI_MODULES: AiModule[] = """ + json.dumps(ai_mods, indent=2, ensure_ascii=False) + """;
"""

with open(data_dir / "ai-ekka-curriculum.ts", "w", encoding="utf-8") as f:
    f.write(ai_ts_content)

# Generate informatics-pkd-curriculum.ts
info_ts_content = """/**
 * AXION OSN INFORMATIKA (PKD C++) CURRICULUM DATA
 * Strictly isolated: Zero references to AI / Python / Notebook / Kaggle
 */

export interface ProblemStatement {
  title: string;
  timeLimit: string;
  memoryLimit: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  sampleCases: Array<{ input: string; output: string; explanation?: string }>;
}

export interface VideoSession {
  id: string;
  title: string;
  type: "youtube" | "local";
  language: string;
  urlOrId: string;
  duration?: string;
}

export interface InformaticsLesson {
  id: string;
  module_id?: string;
  module_title?: string;
  sectionCategory?: "beginner" | "advanced" | "drill";
  title: string;
  type: "CODING" | "THEORY";
  content_path: string;
  video_url?: string;
  video_id?: string;
  videos?: VideoSession[];
  problemStatement?: ProblemStatement;
  starter_code?: string;
  test_assertions?: string;
  markdown_content?: string;
  is_completed?: boolean;
  quiz?: {
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  };
}

export interface InformaticsModule {
  id: string;
  track?: string;
  track_id?: string;
  track_title?: string;
  sectionCategory?: "beginner" | "advanced" | "drill";
  title: string;
  description: string;
  level?: string;
  estimated_hours?: number;
  lessons: InformaticsLesson[];
}

export interface InformaticsSection {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  moduleIds: string[];
}

export const INFORMATICS_SECTIONS: InformaticsSection[] = [
  {
    id: "sec_1",
    title: "Section 1: Pemrograman Kompetitif Dasar (Beginner)",
    subtitle: "Bab 1 s.d. Bab 5 Buku PKD TOKI",
    description: "Pengenalan competitive programming, matematika diskrit (keterbagian, faktorisasi, aritmatika modular), teknik pencarian & pengurutan, brute force, dan divide and conquer.",
    moduleIds: [
      "module_pkd_01_pengenalan_cp",
      "module_pkd_02_matematika_diskrit",
      "module_pkd_03_pencarian_pengurutan",
      "module_pkd_04_brute_force",
      "module_pkd_05_divide_conquer"
    ]
  },
  {
    id: "sec_2",
    title: "Section 2: Algoritma & Struktur Data Lanjut (Advanced)",
    subtitle: "Bab 6 s.d. Bab 13 Buku PKD TOKI",
    description: "Greedy, Dynamic Programming (1D, 2D, Knapsack), struktur data linear (Stack, Queue, Deque), struktur data non-linear (Heap, BST, Segment Tree), representasi graf & traversal (BFS/DFS), shortest path (Dijkstra, Floyd-Warshall), dan spanning tree.",
    moduleIds: [
      "module_pkd_06_greedy",
      "module_pkd_07_dynamic_programming",
      "module_pkd_08_struktur_data_dasar",
      "module_pkd_09_teori_graf",
      "module_pkd_10_shortest_path",
      "module_pkd_11_spanning_tree",
      "module_pkd_12_geometri_komputasi",
      "module_pkd_13_analisis_soal_lanjut"
    ]
  },
  {
    id: "sec_3",
    title: "Section 3: Question Drill & Simulasi Tryout CBT",
    subtitle: "Paket Simulasi Ujian & Drill Soal OSN",
    description: "Latihan soal standar OSN-K, OSN-P, dan OSN Nasional dengan lingkungan penilaian otomatis TLX gaya ICPC/IOI.",
    moduleIds: [
      "module_pkd_14_question_drill"
    ]
  }
];

export const INFORMATICS_TRYOUT_PACKS = [
  {
    id: "tryout_pack_1",
    title: "Paket 1: Simulasi OSN-K (Tingkat Kota/Kabupaten)",
    level: "Dasar - Menengah",
    problemCount: 5,
    durationMinutes: 120,
    chapters: ["Bab 1: Pengenalan CP", "Bab 2: Matematika Diskrit", "Bab 3: Pencarian & Pengurutan", "Bab 4: Brute Force"]
  },
  {
    id: "tryout_pack_2",
    title: "Paket 2: Simulasi OSN-P (Tingkat Provinsi)",
    level: "Menengah - Mahir",
    problemCount: 4,
    durationMinutes: 180,
    chapters: ["Bab 5: Divide & Conquer", "Bab 6: Greedy", "Bab 7: Dynamic Programming", "Bab 9: Teori Graf Dasar"]
  },
  {
    id: "tryout_pack_3",
    title: "Paket 3: Simulasi OSN Nasional (Full Competition)",
    level: "Tingkat Lanjut (Olimpiade Nasional)",
    problemCount: 4,
    durationMinutes: 240,
    chapters: ["Bab 7: DP Lanjut", "Bab 10: Shortest Path & DAG", "Bab 11: Spanning Tree", "Bab 12: Geometri & Kasus Pojok"]
  }
];

export const INFORMATICS_MODULES: InformaticsModule[] = """ + json.dumps(info_mods, indent=2, ensure_ascii=False) + """;
"""

with open(data_dir / "informatics-pkd-curriculum.ts", "w", encoding="utf-8") as f:
    f.write(info_ts_content)

print(f"Generated {len(ai_mods)} AI modules and {len(info_mods)} Informatics modules.")
