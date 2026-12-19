"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface PortfolioPayload {
  username: string;
  displayName: string;
  bio: string;
  links?: { github?: string; kaggle?: string; linkedin?: string };
  level: number;
  totalXp: number;
  streakCount: number;
  branchScores: Record<string, number>;
  heatmapLog: Record<string, number>;
  completedBossFights: { nodeId: string; title: string; repoUrl?: string; completedAt: string }[];
}

function SkillRadarSvg({ scores }: { scores: Record<string, number> }) {
  const axes = [
    { key: "python", label: "Python" },
    { key: "math", label: "Math" },
    { key: "classical_ml", label: "Classical ML" },
    { key: "deep_learning", label: "Deep Learning" },
    { key: "vision_nlp", label: "Vision & NLP" },
  ];
  const cx = 130;
  const cy = 120;
  const maxR = 82;

  const polygonPoints = axes
    .map((axis, idx) => {
      const angle = (Math.PI * 2 * idx) / axes.length - Math.PI / 2;
      const val = Math.max(0.15, Math.min(1, (scores[axis.key] ?? 45) / 100));
      const r = maxR * val;
      return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg viewBox="0 0 260 240" className="w-full max-w-[260px] text-ink" aria-label="Skill Radar Chart">
      {[0.33, 0.66, 1].map((ring) => {
        const pts = axes
          .map((_, idx) => {
            const angle = (Math.PI * 2 * idx) / axes.length - Math.PI / 2;
            const r = maxR * ring;
            return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
          })
          .join(" ");
        return <polygon key={ring} points={pts} fill="none" stroke="currentColor" strokeOpacity="0.18" />;
      })}
      <polygon
        points={polygonPoints}
        fill="var(--accent-primary)"
        fillOpacity="0.22"
        stroke="var(--accent-primary)"
        strokeWidth="1.8"
      />
      {axes.map((axis, idx) => {
        const angle = (Math.PI * 2 * idx) / axes.length - Math.PI / 2;
        const lx = cx + (maxR + 18) * Math.cos(angle);
        const ly = cy + (maxR + 18) * Math.sin(angle);
        return (
          <text
            key={axis.key}
            x={lx}
            y={ly}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="currentColor"
            fontSize="10"
            fontFamily="monospace"
          >
            {axis.label}
          </text>
        );
      })}
    </svg>
  );
}

export default function PublicPortfolioPage({
  params,
}: {
  params: { username: string };
}) {
  const [data, setData] = useState<PortfolioPayload | null>(null);
  const [notFoundState, setNotFoundState] = useState(false);

  useEffect(() => {
    fetch(`/api/portfolio/${encodeURIComponent(params.username)}`)
      .then(async (res) => {
        if (!res.ok) {
          // Allow viewing local preview seamlessly if user toggled public preview locally before cloud sign-in
          try {
            const localRaw = localStorage.getItem("epoch_local_profile_v1");
            if (localRaw) {
              const local = JSON.parse(localRaw);
              if (local.isPublic && local.username === params.username) {
                setData({
                  username: local.username,
                  displayName: local.displayName || local.username,
                  bio: local.bio || "",
                  links: {
                    github: local.githubLink,
                    kaggle: local.kaggleLink,
                    linkedin: local.linkedinLink,
                  },
                  level: 1,
                  totalXp: 0,
                  streakCount: 0,
                  branchScores: { python: 60, math: 45, classical_ml: 40, deep_learning: 35, vision_nlp: 30 },
                  heatmapLog: {},
                  completedBossFights: [],
                });
                return;
              }
            }
          } catch {
            // ignore
          }
          setNotFoundState(true);
          return;
        }
        const json = (await res.json()) as PortfolioPayload;
        setData(json);
      })
      .catch(() => setNotFoundState(true));
  }, [params.username]);

  if (notFoundState) {
    return (
      <div className="mx-auto max-w-[760px] px-4 py-16 text-center space-y-4">
        <p className="font-mono text-[12px] text-accent-ink">404</p>
        <h1 className="text-[32px] font-normal">Portofolio Bersifat Privat atau Tidak Ditemukan</h1>
        <p className="text-[15px] text-ink-secondary">
          Pemilik akun belum mempublikasikan halaman <code className="font-mono text-ink">/u/{params.username}</code>.
        </p>
        <Link href="/profile" className="epoch-btn-primary inline-block px-4 py-2 text-[13px] no-underline">
          Atur Visibilitas di Profil
        </Link>
      </div>
    );
  }

  if (!data) {
    return <div className="p-8 text-[14px] text-ink-muted">Memuat portofolio publik...</div>;
  }

  const heatEntries = Object.entries(data.heatmapLog).slice(-14);

  return (
    <div className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6 space-y-8">
      <header className="epoch-card flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="font-mono text-[12px] text-forest-ink">@{data.username}</p>
          <h1 className="text-[36px] font-normal text-ink">{data.displayName}</h1>
          {data.bio && <p className="text-[15px] text-ink-secondary max-w-xl">{data.bio}</p>}
          <div className="flex flex-wrap gap-2 pt-1">
            {data.links?.github && (
              <a href={data.links.github} target="_blank" rel="noopener noreferrer" className="epoch-btn-secondary px-3 py-1 text-[12px] no-underline">
                GitHub
              </a>
            )}
            {data.links?.kaggle && (
              <a href={data.links.kaggle} target="_blank" rel="noopener noreferrer" className="epoch-btn-secondary px-3 py-1 text-[12px] no-underline">
                Kaggle
              </a>
            )}
            {data.links?.linkedin && (
              <a href={data.links.linkedin} target="_blank" rel="noopener noreferrer" className="epoch-btn-secondary px-3 py-1 text-[12px] no-underline">
                LinkedIn
              </a>
            )}
          </div>
        </div>

        <div className="flex gap-6">
          <div>
            <p className="epoch-meta-tag text-ink-muted">Level</p>
            <p className="font-serif-num text-[32px] text-ink">{data.level}</p>
          </div>
          <div>
            <p className="epoch-meta-tag text-ink-muted">Total XP</p>
            <p className="font-serif-num text-[32px] text-accent-ink">{data.totalXp}</p>
          </div>
          <div>
            <p className="epoch-meta-tag text-ink-muted">Streak</p>
            <p className="font-serif-num text-[32px] text-forest-ink">{data.streakCount}</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="epoch-card lg:col-span-5 flex flex-col items-center space-y-3">
          <h2 className="self-start text-[20px] font-normal text-ink">Skill Radar Chart</h2>
          <SkillRadarSvg scores={data.branchScores} />
        </section>

        <section className="epoch-card lg:col-span-7 space-y-4">
          <h2 className="text-[20px] font-normal text-ink">Heatmap Aktivitas Harian</h2>
          {heatEntries.length === 0 ? (
            <p className="text-[13px] text-ink-muted">Belum ada aktivitas harian tercatat di cloud.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {heatEntries.map(([date, count]) => (
                <div
                  key={date}
                  className="rounded-[8px] border border-subtle bg-canvas px-3 py-2 font-mono text-[11px]"
                >
                  <span className="text-ink-muted">{date}:</span>{" "}
                  <span className="text-forest-ink font-medium">{count} sesi</span>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-subtle pt-4 space-y-2">
            <h3 className="font-serif text-[18px] text-ink">Etalase Boss Fight</h3>
            {data.completedBossFights.length === 0 ? (
              <p className="text-[13px] text-ink-muted">
                Proyek akhir cabang yang telah dituntaskan akan muncul di sini.
              </p>
            ) : (
              <ul className="space-y-2">
                {data.completedBossFights.map((bf) => (
                  <li key={bf.nodeId} className="flex items-center justify-between rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-[13px]">
                    <span className="text-ink">{bf.title}</span>
                    {bf.repoUrl && (
                      <a href={bf.repoUrl} target="_blank" rel="noopener noreferrer" className="font-mono text-[11px] text-accent-ink">
                        GitHub Repo
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
