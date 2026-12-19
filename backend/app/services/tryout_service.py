import json
import os
from pathlib import Path
from typing import Any, Dict, List, Optional
from backend.app.core.config import settings
from backend.app.models.schema import (
    TryoutPackMeta,
    TryoutQuestion,
    TryoutSubmissionItem,
    TryoutSubmitRequest,
    TryoutSubmitResponse,
    TryoutTopicBreakdown,
)

TRYOUTS_DIR = settings.base_dir / "data" / "tryouts"


class TryoutService:
    def __init__(self):
        self._cache: Dict[str, Dict[str, Any]] = {}

    def _load_pack(self, pack_id: str) -> Optional[Dict[str, Any]]:
        if pack_id in self._cache:
            return self._cache[pack_id]

        file_path = TRYOUTS_DIR / f"{pack_id}.json"
        if not file_path.exists():
            return None

        with open(file_path, "r", encoding="utf-8") as f:
            data = json.load(f)
            self._cache[pack_id] = data
            return data

    def list_packs(self) -> List[TryoutPackMeta]:
        packs_meta = [
            TryoutPackMeta(
                id="tryout_pack_1",
                title="Tryout Paket 1: Simulasi Fondasi & Analitik Logika",
                subtitle="OSN-K Informatika Ambiscamp (40 Soal)",
                description="Simulasi komprehensif mencakup Berpikir Komputasional, Teori Bilangan, Aljabar Boolean, Rekursi, dan Kombinatorika.",
                duration_minutes=120,
                total_questions=40,
                category="OSN-K Standard",
            ),
            TryoutPackMeta(
                id="tryout_pack_2",
                title="Tryout Paket 2: Simulasi Algoritma & Pembacaan Kode C++",
                subtitle="Code Tracing, Dry-Run & Kompleksitas Asimtotik (40 Soal)",
                description="Fokus pada pembacaan potongan kode C++, fungsi rekursif bertingkat, loop invariants, dan perhitungan diskrit cepat.",
                duration_minutes=120,
                total_questions=40,
                category="Code Tracing",
            ),
            TryoutPackMeta(
                id="tryout_pack_3",
                title="Tryout Paket 3: Full Olympiad Mock Exam",
                subtitle="Simulasi Lengkap Ambiscamp 2025 (40 Soal)",
                description="Format standar OSN-K 3 jenis soal: Berpikir Komputasional (10), Pemecahan Masalah (15), dan Algoritmika C++ (15).",
                duration_minutes=150,
                total_questions=40,
                category="Full Mock",
            ),
        ]
        return packs_meta

    def get_pack_details(
        self, pack_id: str, mode: str = "exam"
    ) -> Optional[Dict[str, Any]]:
        pack = self._load_pack(pack_id)
        if not pack:
            return None

        # Deep copy to avoid mutating cache
        result = {
            "id": pack["id"],
            "title": pack["title"],
            "subtitle": pack.get("subtitle", ""),
            "description": pack.get("description", ""),
            "duration_minutes": pack.get("duration_minutes", 120),
            "total_questions": len(pack.get("questions", [])),
            "category": pack.get("category", "General"),
            "questions": [],
        }

        for q in pack.get("questions", []):
            item = {
                "id": q["id"],
                "number": q["number"],
                "topic": q.get("topic", "Logika & Algoritma"),
                "type": q.get("type", "mcq"),
                "text": q["text"],
                "code_snippet": q.get("code_snippet"),
                "image_url": q.get("image_url"),
                "options": q.get("options"),
            }
            # Only reveal answer and explanation in practice mode!
            if mode == "practice":
                item["correct_answer"] = q.get("correct_answer")
                item["explanation"] = q.get("explanation")

            result["questions"].append(item)

        return result

    def evaluate_submission(
        self, req: TryoutSubmitRequest
    ) -> TryoutSubmitResponse:
        pack = self._load_pack(req.pack_id)
        if not pack:
            raise ValueError(f"Tryout pack '{req.pack_id}' tidak ditemukan.")

        questions_dict = {q["id"]: q for q in pack.get("questions", [])}
        user_answers_dict = {a.question_id: a.answer.strip() for a in req.answers}

        total_correct = 0
        total_questions = len(questions_dict)
        question_results: List[Dict[str, Any]] = []

        # Topic aggregation
        topic_stats: Dict[str, Dict[str, int]] = {}

        for q_id, q_data in questions_dict.items():
            topic = q_data.get("topic", "Umum")
            if topic not in topic_stats:
                topic_stats[topic] = {"total": 0, "correct": 0}
            topic_stats[topic]["total"] += 1

            correct_raw = str(q_data.get("correct_answer", "")).strip()
            user_raw = user_answers_dict.get(q_id, "")

            is_correct = self._check_answer(user_raw, correct_raw)
            if is_correct:
                total_correct += 1
                topic_stats[topic]["correct"] += 1

            question_results.append(
                {
                    "question_id": q_id,
                    "number": q_data.get("number"),
                    "topic": topic,
                    "text": q_data.get("text", "")[:200],
                    "code_snippet": q_data.get("code_snippet"),
                    "user_answer": user_raw,
                    "correct_answer": correct_raw,
                    "is_correct": is_correct,
                    "explanation": q_data.get("explanation", ""),
                }
            )

        # Sort question results by number
        question_results.sort(key=lambda x: x["number"])

        # Calculate Breakdown
        breakdowns: List[TryoutTopicBreakdown] = []
        for top, stats in topic_stats.items():
            pct = (
                round((stats["correct"] / stats["total"]) * 100, 1)
                if stats["total"] > 0
                else 0.0
            )
            breakdowns.append(
                TryoutTopicBreakdown(
                    topic=top,
                    total=stats["total"],
                    correct=stats["correct"],
                    accuracy_percent=pct,
                )
            )

        # Sort breakdown by lowest accuracy first so user knows their weaknesses!
        breakdowns.sort(key=lambda x: x.accuracy_percent)

        accuracy = (
            round((total_correct / total_questions) * 100, 1)
            if total_questions > 0
            else 0.0
        )
        total_score = total_correct * 4  # Standard OSN-K 4 points per correct answer

        return TryoutSubmitResponse(
            pack_id=req.pack_id,
            total_score=total_score,
            max_score=total_questions * 4,
            accuracy_percent=accuracy,
            total_time_seconds=req.duration_spent_seconds,
            breakdown=breakdowns,
            question_results=question_results,
            total_questions=total_questions,
            correct_answers=total_correct,
            score_percentage=accuracy,
            passed=accuracy >= 60.0,
            topic_breakdown=breakdowns,
            review_items=question_results,
        )

    def _check_answer(self, user_ans: str, correct_ans: str) -> bool:
        if not user_ans or not correct_ans:
            return False

        u = user_ans.strip().upper()
        c = correct_ans.strip().upper()

        if u == c:
            return True

        # Extract letter option if user wrote "A" or "A. Opsi"
        if len(u) == 1 and c.startswith(u):
            return True
        if len(c) == 1 and u.startswith(c):
            return True

        # Numeric check (handling integers or commas)
        try:
            u_clean = u.replace(",", "").replace(".", "").replace(" ", "")
            c_clean = c.replace(",", "").replace(".", "").replace(" ", "")
            if u_clean == c_clean:
                return True
        except Exception:
            pass

        return False

    def import_questions(self, pack_id: str, questions_data: List[Dict[str, Any]]) -> Dict[str, Any]:
        pack = self._load_pack(pack_id)
        if not pack:
            pack = {
                "id": pack_id,
                "title": f"Custom Tryout ({pack_id})",
                "subtitle": "Koleksi Soal Kustom Pengguna",
                "description": "Paket soal tryout yang diimpor melalui fitur Smart Dropzone.",
                "duration_minutes": 120,
                "total_questions": len(questions_data),
                "category": "Custom Import",
                "questions": [],
            }

        pack["questions"] = questions_data
        pack["total_questions"] = len(questions_data)

        # Save to disk
        file_path = TRYOUTS_DIR / f"{pack_id}.json"
        with open(file_path, "w", encoding="utf-8") as f:
            json.dump(pack, f, indent=2, ensure_ascii=False)

        self._cache[pack_id] = pack
        return {"status": "success", "total_imported": len(questions_data)}


tryout_service = TryoutService()
