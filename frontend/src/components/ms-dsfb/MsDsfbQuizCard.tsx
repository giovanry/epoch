"use client";

import React, { useEffect, useState } from "react";
import type { MsDsfbQuiz } from "@/data/ms-dsfb";
import { loadMsDsfbProgress, recordMsDsfbQuizScore } from "@/lib/msDsfbProgress";

interface MsDsfbQuizCardProps {
  quiz: MsDsfbQuiz;
  defaultOpen?: boolean;
}

export const MsDsfbQuizCard: React.FC<MsDsfbQuizCardProps> = ({
  quiz,
  defaultOpen = quiz.type === "post",
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [bestScore, setBestScore] = useState<{ score: number; total: number } | null>(null);

  useEffect(() => {
    const prog = loadMsDsfbProgress();
    const rec = prog.quizScores[quiz.quizId];
    if (rec) setBestScore({ score: rec.score, total: rec.total });
  }, [quiz.quizId]);

  const handleSubmit = () => {
    let score = 0;
    quiz.questions.forEach((q, qIdx) => {
      const picked = selected[qIdx];
      if (picked !== undefined && q.answerOptions[picked]?.isCorrect) {
        score += 1;
      }
    });
    const total = quiz.questions.length;
    setSubmitted(true);
    recordMsDsfbQuizScore(quiz.quizId, score, total);
    setBestScore((prev) =>
      !prev || score >= prev.score ? { score, total } : prev
    );
  };

  const handleReset = () => {
    setSelected({});
    setSubmitted(false);
  };

  const answeredCount = Object.keys(selected).length;
  const totalQuestions = quiz.questions.length;
  const currentScore = submitted
    ? quiz.questions.reduce(
        (acc, q, idx) =>
          acc + (selected[idx] !== undefined && q.answerOptions[selected[idx]]?.isCorrect ? 1 : 0),
        0
      )
    : 0;

  return (
    <section
      aria-label={quiz.title}
      className="rounded-[14px] border border-subtle bg-surface overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-surface-elevated"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider"
              style={{
                backgroundColor:
                  quiz.type === "pre" ? "rgba(47, 91, 79, 0.1)" : "rgba(192, 81, 47, 0.1)",
                color: quiz.type === "pre" ? "#2F5B4F" : "#C0512F",
              }}
            >
              {quiz.type === "pre" ? "Pre-Lecture Quiz" : "Post-Lecture Quiz"}
            </span>
            {bestScore && (
              <span className="font-mono text-[11px] text-forest-ink">
                Skor Terbaik: {bestScore.score}/{bestScore.total}
              </span>
            )}
          </div>
          <h3 className="mt-1 font-serif text-[20px] font-normal text-ink">{quiz.title}</h3>
        </div>
        <span className="shrink-0 font-mono text-[12px] text-ink-muted">
          {open ? "Tutup" : `Buka (${totalQuestions} soal)`}
        </span>
      </button>

      {open && (
        <div className="border-t border-subtle bg-surface-elevated px-5 py-5 space-y-6">
          {quiz.questions.map((q, qIdx) => {
            const picked = selected[qIdx];
            return (
              <div key={qIdx} className="space-y-2.5">
                <p className="text-[14px] font-medium leading-relaxed text-ink">
                  <span className="mr-2 font-mono text-[12px] text-ink-muted">
                    {qIdx + 1}.
                  </span>
                  {q.questionText.replace(/_/g, "")}
                </p>

                <div className="space-y-2 pl-5">
                  {q.answerOptions.map((opt, oIdx) => {
                    const isSelected = picked === oIdx;
                    let borderColor = "rgba(28, 26, 23, 0.14)";
                    let bgColor = "#FAF7F2";
                    let textColor = "#1C1A17";

                    if (submitted) {
                      if (opt.isCorrect) {
                        borderColor = "#2F5B4F";
                        bgColor = "rgba(47, 91, 79, 0.1)";
                        textColor = "#2F5B4F";
                      } else if (isSelected && !opt.isCorrect) {
                        borderColor = "#C0512F";
                        bgColor = "rgba(192, 81, 47, 0.1)";
                        textColor = "#C0512F";
                      }
                    } else if (isSelected) {
                      borderColor = "#C0512F";
                      bgColor = "rgba(192, 81, 47, 0.08)";
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setSelected((prev) => ({
                            ...prev,
                            [qIdx]: oIdx,
                          }))
                        }
                        className="flex w-full items-center justify-between gap-3 rounded-[10px] border px-3.5 py-2.5 text-left text-[13px] transition-colors disabled:cursor-default"
                        style={{
                          borderColor,
                          backgroundColor: bgColor,
                          color: textColor,
                        }}
                      >
                        <span>{opt.answerText}</span>
                        {submitted && opt.isCorrect && (
                          <span className="shrink-0 font-mono text-[10px] font-semibold uppercase">
                            Benar
                          </span>
                        )}
                        {submitted && isSelected && !opt.isCorrect && (
                          <span className="shrink-0 font-mono text-[10px] font-semibold uppercase">
                            Salah
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {submitted && q.explanation && (
                  <p className="ml-5 rounded-[8px] border border-subtle bg-canvas px-3 py-2 text-[12px] text-ink-secondary">
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-subtle pt-4">
            {submitted ? (
              <>
                <p className="font-serif text-[20px] text-ink">
                  Skor Anda:{" "}
                  <span style={{ color: currentScore === totalQuestions ? "#2F5B4F" : "#C0512F" }}>
                    {currentScore} / {totalQuestions}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="epoch-btn-secondary min-h-[40px] px-4 text-[13px]"
                >
                  Ulangi Kuis
                </button>
              </>
            ) : (
              <>
                <span className="font-mono text-[12px] text-ink-muted">
                  Terjawab {answeredCount} dari {totalQuestions} soal
                </span>
                <button
                  type="button"
                  disabled={answeredCount < totalQuestions}
                  onClick={handleSubmit}
                  className="epoch-btn-primary min-h-[40px] px-5 text-[13px] disabled:opacity-50"
                >
                  Periksa Jawaban
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
