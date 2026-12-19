#!/usr/bin/env python3
"""
AXIOM - SMART MATERIAL INGESTOR (AI & DATA SCIENCE ROADMAP)
Drag-and-drop or specify a file to automatically classify, move to materials/ai/,
link to the AI curriculum (ai-ekka-curriculum.ts), and remove the original file.
"""

import os
import sys
import shutil
import re
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
MATERIALS_AI_DIR = BASE_DIR / "materials" / "ai"
CURRICULUM_TS = BASE_DIR / "frontend" / "src" / "data" / "ai-ekka-curriculum.ts"

AI_TOPICS = [
    {
        "id": "phase1_math_python",
        "name": "Fase 1: Fondasi Python & Terjemahan Matematika",
        "folder": "Fase_1_Math_Python",
        "keywords": ["python", "syntax", "variabel", "fungsi", "loop", "aljabar", "linear", "matrix", "matriks", "vektor", "kalkulus", "turunan", "gradient", "cs50p"],
        "target_lesson_id": "py_01_syntax"
    },
    {
        "id": "phase2_eda_pandas",
        "name": "Fase 2: Exploratory Data Analysis & Pandas",
        "folder": "Fase_2_EDA_Pandas",
        "keywords": ["pandas", "dataframe", "numpy", "matplotlib", "seaborn", "eda", "clean", "data", "statistik", "visualisasi", "korelasi"],
        "target_lesson_id": "eda_01_pandas"
    },
    {
        "id": "phase3_classical_ml",
        "name": "Fase 3: Classical Machine Learning",
        "folder": "Fase_3_Classical_ML",
        "keywords": ["scikit", "sklearn", "regresi", "regression", "klasifikasi", "classification", "decision tree", "random forest", "svm", "knn", "clustering", "kmeans", "supervised"],
        "target_lesson_id": "ml_01_supervised"
    },
    {
        "id": "phase4_deep_learning",
        "name": "Fase 4: Deep Learning & Kasus EKKA OSN",
        "folder": "Fase_4_Deep_Learning",
        "keywords": ["deep learning", "neural", "jaringan saraf", "pytorch", "backpropagation", "loss", "relu", "sigmoid", "cnn", "transformer", "ekka", "ioai", "cs50ai"],
        "target_lesson_id": "dl_01_neural_nets"
    }
]

def determine_topic(filename: str):
    name_lower = filename.lower()
    best_match = AI_TOPICS[0]
    max_score = 0
    
    for topic in AI_TOPICS:
        score = sum(1 for kw in topic["keywords"] if kw in name_lower)
        if score > max_score:
            max_score = score
            best_match = topic
            
    return best_match

def sanitize_filename(name: str) -> str:
    return re.sub(r'[^\w\-_\.]', '_', name)

def update_curriculum_ts(file_type: str, file_title: str, relative_path: str, lesson_id: str):
    if not CURRICULUM_TS.exists():
        print(f"[WARN] File kurikulum tidak ditemukan di {CURRICULUM_TS}")
        return False
        
    content = CURRICULUM_TS.read_text(encoding="utf-8")
    
    if file_type == "video":
        new_video_entry = (
            f'{{\n'
            f'          id: "vid_{re.sub(r"[^a-zA-Z0-9]", "_", file_title).lower()}",\n'
            f'          title: "{file_title}",\n'
            f'          type: "local",\n'
            f'          language: "id",\n'
            f'          urlOrId: "{relative_path.replace(os.sep, "/")}",\n'
            f'          duration: "Rekaman Pelatihan"\n'
            f'        }}'
        )
        
        # Inject into videos array of target lesson
        lesson_pattern = rf'(id:\s*"{lesson_id}"[\s\S]*?videos:\s*\[)'
        if re.search(lesson_pattern, content):
            content = re.sub(lesson_pattern, rf'\1\n        {new_video_entry},', content, count=1)
            CURRICULUM_TS.write_text(content, encoding="utf-8")
            print(f"[OK] Video '{file_title}' berhasil didaftarkan ke playlist lesson [{lesson_id}] di kurikulum!")
            return True
        else:
            # Fallback append to first videos array
            if "videos: [" in content:
                content = content.replace("videos: [", f"videos: [\n        {new_video_entry},", 1)
                CURRICULUM_TS.write_text(content, encoding="utf-8")
                print(f"[OK] Video '{file_title}' berhasil ditambahkan ke kurikulum.")
                return True
    else:
        # Document/text material
        note_comment = f"\n// [AUTO-INGESTED MATERIAL] {file_title}: {relative_path}\n"
        content += note_comment
        CURRICULUM_TS.write_text(content, encoding="utf-8")
        print(f"[OK] Dokumen materi '{file_title}' ditautkan ke kurikulum.")
        return True

def ingest(source_path_str: str):
    source_path = Path(source_path_str.strip('"').strip("'")).resolve()
    if not source_path.exists():
        print(f"[ERROR] File sumber tidak ditemukan: {source_path}")
        return False
        
    ext = source_path.suffix.lower()
    filename = source_path.name
    clean_stem = source_path.stem.replace("_", " ").title()
    
    # Classify type
    if ext in [".mp4", ".mkv", ".webm", ".avi", ".mov"]:
        file_type = "video"
    elif ext in [".pdf", ".md", ".docx", ".txt"]:
        file_type = "document"
    elif ext in [".ipynb", ".py"]:
        file_type = "notebook"
    else:
        file_type = "other"
        
    topic = determine_topic(filename)
    dest_dir = MATERIALS_AI_DIR / topic["folder"]
    dest_dir.mkdir(parents=True, exist_ok=True)
    dest_path = dest_dir / sanitize_filename(filename)
    
    print("\n==================================================================")
    print("           AXIOM SMART MATERIAL AUTO-INGESTOR                    ")
    print("==================================================================")
    print(f"File Sumber    : {source_path}")
    print(f"Tipe Terdeteksi: {file_type.upper()} ({ext})")
    print(f"Topik Roadmap  : {topic['name']}")
    print(f"Target Lokasi  : {dest_path}")
    print("------------------------------------------------------------------")
    
    # 1. Pindahkan file ke direktori target
    shutil.copy2(source_path, dest_path)
    
    # 2. Hubungkan ke data kurikulum
    relative_rel = f"materials/ai/{topic['folder']}/{dest_path.name}"
    update_curriculum_ts(file_type, clean_stem, relative_rel, topic["target_lesson_id"])
    
    # 3. Hapus file aslinya sesuai instruksi
    try:
        source_path.unlink()
        print(f"[OK] File original berhasil dihapus dari direktori asal.")
    except Exception as e:
        print(f"[INFO] File original tetap tersimpan (tidak dapat dihapus otomatis: {e})")
        
    print("\n[SUKSES] Materi berhasil dipindahkan dan siap diakses di Axiom AI Studio!")
    return True

if __name__ == "__main__":
    if len(sys.argv) > 1:
        target = sys.argv[1]
    else:
        target = input("Masukkan path file materi yang ingin dimasukkan ke Axiom (atau drag-and-drop ke sini): ").strip()
        
    if target:
        ingest(target)
    else:
        print("Tidak ada file yang ditentukan.")
