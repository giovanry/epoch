"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEpochStore } from "@/store/useEpochStore";
import { triggerGoogleDriveConnect, triggerGoogleSignIn } from "@/lib/auth-client";
import { syncCloudBidirectional } from "@/lib/cloudSync";
import { SPRING_CRISP } from "@/lib/motion";

type ProfileTab = "profile" | "connections" | "privacy";

interface PairedDeviceRow {
  id: string;
  deviceName: string;
  osPlatform: string | null;
  lastSeenAt: string;
}

interface AuthDiagnosticsState {
  configured: boolean;
  hasDatabase: boolean;
  hasGoogleClientId: boolean;
  hasGoogleClientSecret: boolean;
  hasAuthSecret: boolean;
  callbackUrl: string;
}

const LOCAL_PROFILE_KEY = "epoch_local_profile_v1";

export const ProfileWorkspace: React.FC = () => {
  const completedModules = useEpochStore((s) => s.completedModules);
  const completedNotebooks = useEpochStore((s) => s.completedNotebooks);
  const solvedProblems = useEpochStore((s) => s.solvedProblems);
  const experimentRuns = useEpochStore((s) => s.experimentRuns);
  const labNotes = useEpochStore((s) => s.labNotes);
  const groqApiKey = useEpochStore((s) => s.groqApiKey);
  const groqModel = useEpochStore((s) => s.groqModel);
  const setGroqConfig = useEpochStore((s) => s.setGroqConfig);
  const resetLocalProgress = useEpochStore((s) => s.resetLocalProgress);
  const driveConnected = useEpochStore((s) => s.driveConnected);
  const cloudSyncState = useEpochStore((s) => s.cloudSyncState);
  const lastSyncedAt = useEpochStore((s) => s.lastSyncedAt);

  const [tab, setTab] = useState<ProfileTab>("profile");
  const [authConfigured, setAuthConfigured] = useState(false);
  const [authDiagnostics, setAuthDiagnostics] = useState<AuthDiagnosticsState | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [pairedDevices, setPairedDevices] = useState<PairedDeviceRow[]>([]);

  const [username, setUsername] = useState("epoch-learner");
  const [displayName, setDisplayName] = useState("Pembelajar Epoch");
  const [bio, setBio] = useState("");
  const [githubLink, setGithubLink] = useState("");
  const [kaggleLink, setKaggleLink] = useState("");
  const [linkedinLink, setLinkedinLink] = useState("");
  const [levelPref, setLevelPref] = useState<"pemula" | "menengah" | "kompetisi">("pemula");
  const [dailyMinutes, setDailyMinutes] = useState(30);
  const [eli5Mode, setEli5Mode] = useState(true);
  const [isPublic, setIsPublic] = useState(false);

  const [byokInput, setByokInput] = useState("");
  const [useLocalOllama, setUseLocalOllama] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showMergePrompt, setShowMergePrompt] = useState(false);

  useEffect(() => {
    setByokInput(groqApiKey);
  }, [groqApiKey]);

  useEffect(() => {
    try {
      const savedLocal = localStorage.getItem(LOCAL_PROFILE_KEY);
      if (savedLocal) {
        const parsed = JSON.parse(savedLocal);
        if (parsed.username) setUsername(parsed.username);
        if (parsed.displayName) setDisplayName(parsed.displayName);
        if (typeof parsed.bio === "string") setBio(parsed.bio);
        if (parsed.githubLink) setGithubLink(parsed.githubLink);
        if (parsed.kaggleLink) setKaggleLink(parsed.kaggleLink);
        if (parsed.linkedinLink) setLinkedinLink(parsed.linkedinLink);
        if (typeof parsed.isPublic === "boolean") setIsPublic(parsed.isPublic);
        if (typeof parsed.useLocalOllama === "boolean") setUseLocalOllama(parsed.useLocalOllama);
      }
    } catch {
      // ignore storage read failure
    }

    fetch("/api/profile")
      .then((res) => res.json())
      .then((data) => {
        setAuthConfigured(Boolean(data.configured));
        if (data.diagnostics) {
          setAuthDiagnostics(data.diagnostics);
        }
        setAuthenticated(Boolean(data.authenticated));
        if (data.authenticated && data.profile) {
          setUsername(data.profile.username || "epoch-learner");
          setDisplayName(data.profile.displayName || "Pembelajar Epoch");
          setBio(data.profile.bio || "");
          setGithubLink(data.profile.links?.github || "");
          setKaggleLink(data.profile.links?.kaggle || "");
          setLinkedinLink(data.profile.links?.linkedin || "");
          setIsPublic(Boolean(data.profile.isPublic));
          if (data.profile.learningPrefs) {
            setLevelPref(data.profile.learningPrefs.level || "pemula");
            setDailyMinutes(data.profile.learningPrefs.dailyMinutes || 30);
            setEli5Mode(Boolean(data.profile.learningPrefs.beginnerModeEli5));
          }
        }
        if (Array.isArray(data.pairedDevices)) {
          setPairedDevices(data.pairedDevices);
        }
        if (
          data.authenticated &&
          localStorage.getItem("epoch_merged") !== "true" &&
          (completedModules.length > 0 || Object.keys(solvedProblems).length > 0)
        ) {
          setShowMergePrompt(true);
        }
      })
      .catch(() => {
        setAuthConfigured(false);
      });
  }, [completedModules.length, solvedProblems]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const localPayload = {
      username,
      displayName,
      bio,
      githubLink,
      kaggleLink,
      linkedinLink,
      levelPref,
      dailyMinutes,
      eli5Mode,
      isPublic,
      useLocalOllama,
    };
    try {
      localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(localPayload));
    } catch {
      // ignore quota
    }

    if (authenticated) {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          displayName,
          bio,
          links: { github: githubLink, kaggle: kaggleLink, linkedin: linkedinLink },
          isPublic,
          learningPrefs: {
            level: levelPref,
            track: "semua",
            dailyMinutes,
            beginnerModeEli5: eli5Mode,
          },
        }),
      });
      setStatusMessage(
        res.ok ? "Profil dan preferensi tersimpan ke Neon Postgres." : "Gagal menyimpan ke server; perubahan disimpan lokal."
      );
      return;
    }

    setStatusMessage("Profil dan preferensi tersimpan secara lokal di peramban.");
  };

  const handleMergeGuestProgress = async () => {
    await handleManualSync();
  };

  const handleRevokeDevice = async (deviceId: string) => {
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ revokeDeviceId: deviceId }),
    });
    if (res.ok) {
      setPairedDevices((prev) => prev.filter((d) => d.id !== deviceId));
      setStatusMessage("Akses perangkat Companion dicabut.");
    }
  };

  const handleExportProgress = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      completedModules,
      completedNotebooks,
      solvedProblems,
      experimentRuns,
      labNotes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `epoch-progress-${username || "user"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("Hapus progres lokal atau akun Epoch secara permanen?")) return;
    if (authenticated) {
      await fetch("/api/profile", { method: "DELETE" });
    }
    resetLocalProgress();
    setStatusMessage("Data lokal dan sesi akun berhasil dibersihkan.");
  };

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setStatusMessage(null);
    const result = await triggerGoogleSignIn("/profile");
    if (!result.ok) {
      const missing: string[] = [];
      if (authDiagnostics && !authDiagnostics.hasDatabase) missing.push("DATABASE_URL");
      if (authDiagnostics && !authDiagnostics.hasGoogleClientId) missing.push("GOOGLE_CLIENT_ID");
      if (authDiagnostics && !authDiagnostics.hasGoogleClientSecret) missing.push("GOOGLE_CLIENT_SECRET");
      const detail =
        missing.length > 0
          ? `Environment Vercel belum terpasang atau belum di-redeploy: ${missing.join(", ")}.`
          : result.error || "Gagal menghubungkan ke Google OAuth.";
      setStatusMessage(detail);
      setIsSigningIn(false);
    }
  };

  const handleConnectGoogleDrive = async () => {
    setIsSigningIn(true);
    setStatusMessage(null);
    const result = await triggerGoogleDriveConnect("/profile");
    if (!result.ok) {
      setStatusMessage(result.error || "Gagal menghubungkan izin Google Drive.");
      setIsSigningIn(false);
    }
  };

  const handleManualSync = async () => {
    setStatusMessage("Menyinkronkan progres ke Neon Postgres...");
    const result = await syncCloudBidirectional();
    if (result.error) {
      setStatusMessage(`Sinkronisasi gagal: ${result.error}`);
      return;
    }
    if (result.authenticated) {
      try {
        localStorage.setItem("epoch_merged", "true");
      } catch {
        // ignore storage quota
      }
      setShowMergePrompt(false);
      setStatusMessage("Semua progres modul, soal, notebook, dan eksperimen tersinkron ke akun Google.");
    }
  };

  const tabs: { id: ProfileTab; label: string }[] = [
    { id: "profile", label: "Profil & Preferensi" },
    { id: "connections", label: "Akun, Drive & Perangkat" },
    { id: "privacy", label: "Data & Privasi" },
  ];

  return (
    <div className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6 space-y-6">
      <header className="flex flex-col gap-4 border-b border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="epoch-meta-tag text-forest-ink">Akun &amp; Preferensi BYOC</p>
          <h1 className="mt-1 text-[34px] font-normal">Profil Pembelajar</h1>
          <p className="mt-1 text-[15px] text-ink-secondary">
            Kelola identitas portofolio, sinkronisasi Google Drive, perangkat Companion App, dan kontrol privasi data.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {!authenticated ? (
            <button
              type="button"
              disabled={isSigningIn}
              onClick={() => void handleGoogleSignIn()}
              className="epoch-btn-primary px-4 py-2 text-[13px] min-h-[44px] disabled:opacity-60"
            >
              {isSigningIn
                ? "Menghubungkan ke Google..."
                : authConfigured
                ? "Masuk dengan Google SSO"
                : "Masuk Google SSO (Perlu Env)"}
            </button>
          ) : (
            <button
              type="button"
              disabled={cloudSyncState === "syncing"}
              onClick={() => void handleManualSync()}
              className="epoch-btn-primary px-4 py-2 text-[13px] min-h-[44px] disabled:opacity-60"
            >
              {cloudSyncState === "syncing"
                ? "Menyinkronkan..."
                : lastSyncedAt
                ? "Sinkronkan Progres Sekarang"
                : "Sync Cloud"}
            </button>
          )}
          <Link
            href={`/u/${encodeURIComponent(username || "epoch-learner")}`}
            className="epoch-btn-secondary px-4 py-2 text-[13px] no-underline min-h-[44px] inline-flex items-center"
          >
            Pratinjau Portofolio Publik
          </Link>
        </div>
      </header>

      {!authenticated && authDiagnostics && !authDiagnostics.configured && (
        <div className="epoch-card space-y-2 border-accent-border bg-elevated">
          <p className="font-mono text-[11px] uppercase tracking-wider text-accent-ink">
            Status Konfigurasi Google SSO Server
          </p>
          <p className="text-[13px] text-ink-secondary">
            Tambahkan variabel berikut di Vercel Settings &rarr; Environment Variables lalu{" "}
            <strong className="text-ink">Redeploy</strong> agar login Google aktif:
          </p>
          <ul className="flex flex-wrap gap-3 font-mono text-[12px]">
            <li className={authDiagnostics.hasDatabase ? "text-forest-ink" : "text-accent-ink"}>
              {authDiagnostics.hasDatabase ? "[OK]" : "[KURANG]"} DATABASE_URL
            </li>
            <li className={authDiagnostics.hasGoogleClientId ? "text-forest-ink" : "text-accent-ink"}>
              {authDiagnostics.hasGoogleClientId ? "[OK]" : "[KURANG]"} GOOGLE_CLIENT_ID
            </li>
            <li className={authDiagnostics.hasGoogleClientSecret ? "text-forest-ink" : "text-accent-ink"}>
              {authDiagnostics.hasGoogleClientSecret ? "[OK]" : "[KURANG]"} GOOGLE_CLIENT_SECRET
            </li>
            <li className={authDiagnostics.hasAuthSecret ? "text-forest-ink" : "text-ink-muted"}>
              {authDiagnostics.hasAuthSecret ? "[OK]" : "[OPSIONAL]"} BETTER_AUTH_SECRET
            </li>
          </ul>
          <p className="text-[12px] text-ink-muted">
            Redirect URI di Google Cloud Console:{" "}
            <code className="font-mono text-ink">{authDiagnostics.callbackUrl}</code>
          </p>
        </div>
      )}

      {showMergePrompt && (
        <div
          role="dialog"
          aria-label="Gabungkan progres belajar lokal"
          className="epoch-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-accent-border"
        >
          <p className="text-[14px] text-ink">
            Ditemukan progres belajar lokal di peramban ini. Gabungkan ke akun Google Anda?
          </p>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowMergePrompt(false)}
              className="epoch-btn-secondary px-3 py-1.5 text-[12px]"
            >
              Nanti Saja
            </button>
            <button
              type="button"
              onClick={() => void handleMergeGuestProgress()}
              className="epoch-btn-primary px-3 py-1.5 text-[12px]"
            >
              Gabungkan Sekarang
            </button>
          </div>
        </div>
      )}

      {statusMessage && (
        <p className="rounded-[12px] border border-subtle bg-elevated px-4 py-2.5 text-[13px] text-forest-ink">
          {statusMessage}
        </p>
      )}

      <div
        role="tablist"
        aria-label="Menu Pengaturan Profil"
        className="flex flex-wrap gap-2 rounded-[14px] border border-subtle bg-surface p-1.5 w-fit"
      >
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`relative min-h-[38px] rounded-[10px] px-3.5 py-1.5 text-[12px] transition-colors ${
                active ? "text-white font-semibold" : "text-ink-secondary hover:text-ink"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="profile-tab-pill"
                  transition={SPRING_CRISP}
                  className="pointer-events-none absolute inset-0 rounded-[10px] bg-accent"
                />
              )}
              <span className="relative z-10">{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "profile" && (
        <form onSubmit={handleSaveProfile} className="epoch-card space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] uppercase text-ink-muted">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="mt-1 w-full rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-[14px] text-ink"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-ink-muted">
                @username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1 w-full rounded-[10px] border border-subtle bg-canvas px-3 py-2 font-mono text-[14px] text-ink"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase text-ink-muted">
              Bio Singkat
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Fokus belajar Python, Aljabar Linear, atau Deep Learning..."
              className="mt-1 w-full rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-[14px] text-ink"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block font-mono text-[11px] uppercase text-ink-muted">GitHub URL</label>
              <input
                type="url"
                value={githubLink}
                onChange={(e) => setGithubLink(e.target.value)}
                placeholder="https://github.com/username"
                className="mt-1 w-full rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-[13px] text-ink"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-ink-muted">Kaggle URL</label>
              <input
                type="url"
                value={kaggleLink}
                onChange={(e) => setKaggleLink(e.target.value)}
                placeholder="https://kaggle.com/username"
                className="mt-1 w-full rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-[13px] text-ink"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-ink-muted">LinkedIn URL</label>
              <input
                type="url"
                value={linkedinLink}
                onChange={(e) => setLinkedinLink(e.target.value)}
                placeholder="https://linkedin.com/in/username"
                className="mt-1 w-full rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-[13px] text-ink"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-subtle pt-4 sm:grid-cols-3">
            <div>
              <label className="block font-mono text-[11px] uppercase text-ink-muted">Level Belajar</label>
              <select
                value={levelPref}
                onChange={(e) => setLevelPref(e.target.value as "pemula" | "menengah" | "kompetisi")}
                className="mt-1 w-full rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-[13px] text-ink"
              >
                <option value="pemula">Pemula</option>
                <option value="menengah">Menengah</option>
                <option value="kompetisi">Kompetisi</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-ink-muted">Target Menit / Hari</label>
              <input
                type="number"
                min={10}
                max={240}
                value={dailyMinutes}
                onChange={(e) => setDailyMinutes(Number(e.target.value) || 30)}
                className="mt-1 w-full rounded-[10px] border border-subtle bg-canvas px-3 py-2 font-mono text-[13px] text-ink"
              />
            </div>
            <div className="flex flex-col justify-end gap-2">
              <label className="inline-flex items-center gap-2 text-[13px] text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={eli5Mode}
                  onChange={(e) => setEli5Mode(e.target.checked)}
                />
                <span>Mode Pemula ELI5</span>
              </label>
              <label className="inline-flex items-center gap-2 text-[13px] text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                />
                <span>Publikasikan Portofolio (/u/{username})</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" className="epoch-btn-primary px-5 py-2 text-[13px] min-h-[44px]">
              Simpan Perubahan Profil
            </button>
          </div>
        </form>
      )}

      {tab === "connections" && (
        <div className="space-y-5">
          <section className="epoch-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-[20px] font-normal text-ink">Google Drive Pribadi (`drive.file`)</h2>
              <p className="text-[13px] text-ink-secondary">
                Simpan `.ipynb` di folder <code className="font-mono text-ink">Epoch Workspace/</code> milik akun Google Anda sendiri tanpa penyimpanan server pusat.
              </p>
            </div>
            <button
              type="button"
              disabled={isSigningIn}
              onClick={() => void handleConnectGoogleDrive()}
              className="epoch-btn-primary px-4 py-2 text-[13px] min-h-[44px] shrink-0 disabled:opacity-60"
            >
              {driveConnected ? "Google Drive Terhubung (Refresh Izin)" : "Hubungkan Google Drive"}
            </button>
          </section>

          <section className="epoch-card space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] font-normal text-ink">Paired Devices (Companion App)</h2>
              <Link href="/companion" className="epoch-btn-secondary px-3 py-1.5 text-[12px] no-underline">
                Setup Companion
              </Link>
            </div>

            {pairedDevices.length === 0 ? (
              <p className="text-[13px] text-ink-muted">
                Belum ada perangkat Companion terhubung ke akun cloud. Gunakan halaman Setup Companion untuk memasangkan `127.0.0.1:8765`.
              </p>
            ) : (
              <ul className="space-y-2">
                {pairedDevices.map((dev) => (
                  <li
                    key={dev.id}
                    className="flex items-center justify-between rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-[13px]"
                  >
                    <div>
                      <span className="font-medium text-ink">{dev.deviceName}</span>
                      <span className="ml-2 font-mono text-[11px] text-ink-muted">
                        {dev.osPlatform || "Desktop"} · {dev.lastSeenAt.slice(0, 10)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleRevokeDevice(dev.id)}
                      className="rounded-[8px] border border-accent-border px-2.5 py-1 text-[11px] text-accent-ink"
                    >
                      Cabut Akses (Revoke)
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="epoch-card space-y-3">
            <h2 className="text-[20px] font-normal text-ink">Asisten Belajar: BYOK atau Ollama Lokal</h2>
            <p className="text-[13px] text-ink-secondary">
              API Key disimpan hanya di perangkat Anda (`localStorage`) dan tidak pernah disimpan polos di server.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="password"
                value={byokInput}
                onChange={(e) => setByokInput(e.target.value)}
                placeholder="API Key LLM pribadi (opsional)..."
                className="flex-1 rounded-[10px] border border-subtle bg-canvas px-3 py-2 font-mono text-[13px] text-ink"
              />
              <button
                type="button"
                onClick={() => {
                  setGroqConfig(byokInput, groqModel);
                  setStatusMessage("API Key BYOK disimpan lokal di perangkat.");
                }}
                className="epoch-btn-secondary px-4 py-2 text-[12px]"
              >
                Simpan Key Lokal
              </button>
            </div>
            <label className="inline-flex items-center gap-2 text-[13px] text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={useLocalOllama}
                onChange={(e) => setUseLocalOllama(e.target.checked)}
              />
              <span>Gunakan Ollama Lokal via Companion App (`127.0.0.1:8765/llm/chat`)</span>
            </label>
          </section>
        </div>
      )}

      {tab === "privacy" && (
        <section className="epoch-card space-y-4">
          <h2 className="text-[20px] font-normal text-ink">Kontrol Data &amp; Privasi</h2>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExportProgress}
              className="epoch-btn-secondary px-4 py-2 text-[13px]"
            >
              Export Seluruh Progres (.json)
            </button>
            <Link href="/onboarding" className="epoch-btn-secondary px-4 py-2 text-[13px] no-underline">
              Ulangi Onboarding
            </Link>
            <button
              type="button"
              onClick={() => void handleDeleteAccount()}
              className="rounded-[12px] border border-accent-border bg-canvas px-4 py-2 text-[13px] text-accent-ink hover:bg-elevated"
            >
              Hapus Akun &amp; Data Permanen
            </button>
          </div>
          <div className="flex gap-4 border-t border-subtle pt-3 text-[12px] text-ink-muted">
            <Link href="/privacy" className="text-ink-secondary hover:text-ink">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-ink-secondary hover:text-ink">
              Terms of Service
            </Link>
          </div>
        </section>
      )}
    </div>
  );
};
