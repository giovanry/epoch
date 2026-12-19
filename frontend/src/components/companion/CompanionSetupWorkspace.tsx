"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  checkCompanionPackages,
  fetchCompanionTelemetry,
  getSavedCompanionToken,
  probeCompanionHealth,
  saveCompanionToken,
  type CompanionHealth,
  type CompanionTelemetry,
} from "@/lib/companionClient";
import { CheckMark } from "@/lib/icons";

export const CompanionSetupWorkspace: React.FC = () => {
  const [tokenInput, setTokenInput] = useState("");
  const [health, setHealth] = useState<CompanionHealth | null>(null);
  const [telemetry, setTelemetry] = useState<CompanionTelemetry | null>(null);
  const [packages, setPackages] = useState<Record<string, string | null> | null>(null);
  const [checking, setChecking] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const runDiagnostics = useCallback(async (tokenToUse: string) => {
    setChecking(true);
    setErrorMessage(null);
    const h = await probeCompanionHealth(tokenToUse);
    setHealth(h);

    if (!h.reachable) {
      setTelemetry(null);
      setPackages(null);
      setChecking(false);
      return;
    }

    if (!tokenToUse.trim()) {
      setErrorMessage("Companion App aktif di port 8765, namun Pairing Token belum diisi.");
      setTelemetry(null);
      setPackages(null);
      setChecking(false);
      return;
    }

    if (!h.paired) {
      setErrorMessage("Token pairing tidak cocok. Periksa kembali token di terminal Companion App.");
      setTelemetry(null);
      setPackages(null);
      setChecking(false);
      return;
    }

    const [tel, pkgs] = await Promise.all([
      fetchCompanionTelemetry(tokenToUse),
      checkCompanionPackages(tokenToUse),
    ]);
    setTelemetry(tel);
    setPackages(pkgs);
    setChecking(false);
  }, []);

  useEffect(() => {
    const saved = getSavedCompanionToken();
    setTokenInput(saved);
    void runDiagnostics(saved);
  }, [runDiagnostics]);

  const handleTestConnection = (e: React.FormEvent) => {
    e.preventDefault();
    saveCompanionToken(tokenInput);
    void runDiagnostics(tokenInput);
  };

  const installCommand =
    'pip install "git+https://github.com/giovanry/epoch.git#subdirectory=companion" && epoch-companion start';

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(installCommand);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      // Clipboard may be blocked in non-HTTPS contexts
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 space-y-8">
      <header className="flex flex-col gap-4 border-b border-subtle pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-2">
          <p className="epoch-meta-tag text-forest-ink">Bring Your Own Compute (127.0.0.1:8765)</p>
          <h1 className="text-[34px] font-normal sm:text-[42px]">Epoch Companion App</h1>
          <p className="text-[15px] text-ink-secondary">
            Jalankan sel Python/Jupyter memakai CPU dan GPU perangkat Anda secara lokal tanpa mengirim dataset pribadi ke server luar.
          </p>
        </div>

        <Link
          href="/notebooks"
          className="epoch-btn-secondary px-4 py-2 text-[13px] no-underline shrink-0"
        >
          Buka Notebook Studio
        </Link>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 7 columns: Installation & Token Pairing */}
        <div className="space-y-6 lg:col-span-7">
          <section className="epoch-card space-y-4">
            <h2 className="text-[22px] font-normal text-ink">1. Instalasi Companion Engine</h2>

            <div className="space-y-3">
              <div className="rounded-[12px] border border-subtle bg-canvas p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="epoch-meta-tag text-accent-ink">Terminal (Direkomendasikan)</span>
                  <button
                    type="button"
                    onClick={handleCopyCommand}
                    className="rounded-[8px] border border-subtle bg-surface px-2.5 py-1 font-mono text-[11px] text-ink-secondary hover:text-ink"
                  >
                    {copiedCmd ? "Tersalin" : "Salin Perintah"}
                  </button>
                </div>
                <pre className="overflow-x-auto font-mono text-[13px] text-ink">
                  <code>
                    pip install "git+https://github.com/giovanry/epoch.git#subdirectory=companion"
                    {"\n"}epoch-companion start
                  </code>
                </pre>
                <p className="text-[12px] text-ink-muted">
                  Atau jika sudah meng-clone repo lokal di laptop: <code className="font-mono text-ink">pip install -e ./companion &amp;&amp; epoch-companion start</code>
                </p>
              </div>

              <div className="rounded-[12px] border border-subtle bg-canvas p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-[14px] font-medium text-ink">Paket Desktop (.exe / .dmg)</p>
                  <p className="text-[12px] text-ink-secondary">
                    Alternatif biner siap pakai dari halaman rilis repositori Epoch untuk pengguna non-terminal.
                  </p>
                </div>
                <Link
                  href="/useful-links"
                  className="epoch-btn-secondary px-3 py-1.5 text-[12px] no-underline shrink-0"
                >
                  Panduan Rilis
                </Link>
              </div>
            </div>
          </section>

          <section className="epoch-card space-y-4">
            <h2 className="text-[22px] font-normal text-ink">2. Hubungkan Pairing Token</h2>
            <p className="text-[14px] text-ink-secondary">
              Salin token 32 karakter dari terminal <code className="font-mono text-ink">epoch-companion start</code> (tersimpan otomatis di <code className="font-mono text-ink">~/.epoch/config.json</code>) lalu tempel di bawah.
            </p>

            <form onSubmit={handleTestConnection} className="space-y-4">
              <div>
                <label
                  htmlFor="companion-token-input"
                  className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted"
                >
                  Pairing Token (Header X-Epoch-Token)
                </label>
                <input
                  id="companion-token-input"
                  type="text"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="Tempel token acak 32 karakter dari Companion App..."
                  className="mt-1.5 w-full border-b border-subtle bg-transparent pb-2 font-mono text-[14px] text-ink placeholder:text-ink-muted focus:border-accent-border focus:outline-none"
                />
              </div>

              {errorMessage && (
                <p role="alert" className="rounded-[10px] border border-accent-border bg-elevated px-3 py-2 text-[13px] text-accent-ink">
                  {errorMessage}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={checking}
                  className="epoch-btn-primary px-5 py-2 text-[13px] min-h-[44px]"
                >
                  {checking ? "Memeriksa Koneksi..." : "Uji Koneksi"}
                </button>
                <span className="text-[12px] text-ink-muted">
                  Jika Companion tidak menyala, Notebook Studio otomatis memakai Pyodide WebAssembly.
                </span>
              </div>
            </form>
          </section>
        </div>

        {/* Right 5 columns: Live Hardware & Package Diagnostics */}
        <aside className="space-y-5 lg:col-span-5">
          <section className="epoch-card space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-subtle pb-3">
              <h2 className="text-[20px] font-normal text-ink">Diagnostik Lokal (Port 8765)</h2>
              <span
                className={`inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1 font-mono text-[11px] ${
                  health?.reachable && health.paired
                    ? "bg-forest text-[#FAF7F2]"
                    : health?.reachable
                    ? "border border-accent-border text-accent-ink"
                    : "border border-subtle text-ink-muted"
                }`}
              >
                {health?.reachable && health.paired && <CheckMark className="h-3.5 w-3.5" />}
                <span>
                  {checking
                    ? "Memeriksa..."
                    : health?.reachable && health.paired
                    ? "Ter-pair & Aktif"
                    : health?.reachable
                    ? "Menunggu Pairing"
                    : "Tidak Aktif"}
                </span>
              </span>
            </div>

            <dl className="space-y-2.5 text-[13px]">
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-ink-muted">Status Port 8765</dt>
                <dd className="font-mono text-ink">
                  {health?.reachable ? "127.0.0.1:8765 Aktif" : "Belum berjalan"}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-ink-muted">Versi Companion</dt>
                <dd className="font-mono text-ink">{health?.version ?? "-"}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-ink-muted">Python Lokal</dt>
                <dd className="font-mono text-ink">{health?.pythonVersion ?? "-"}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-ink-muted">GPU / CUDA</dt>
                <dd className="font-mono text-ink">
                  {health?.reachable
                    ? health.gpuAvailable
                      ? health.gpuName || "CUDA Tersedia"
                      : "CPU Only"
                    : "-"}
                </dd>
              </div>
              {telemetry && (
                <>
                  <div className="flex items-baseline justify-between gap-2">
                    <dt className="text-ink-muted">CPU / RAM</dt>
                    <dd className="font-mono text-ink">
                      {telemetry.cpuPercent}% CPU · {telemetry.ramUsedGb}/{telemetry.ramTotalGb} GB
                    </dd>
                  </div>
                </>
              )}
            </dl>

            <div className="border-t border-subtle pt-4 space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                Pustaka Python Inti
              </p>
              {!packages ? (
                <p className="text-[12px] text-ink-muted">
                  Pasangkan Companion Token lalu tekan Uji Koneksi untuk memeriksa pustaka lokal.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(packages).map(([pkg, ver]) => (
                    <div
                      key={pkg}
                      className="flex items-center justify-between rounded-[8px] border border-subtle bg-canvas px-2.5 py-1.5 font-mono text-[11px]"
                    >
                      <span className="text-ink">{pkg}</span>
                      <span className={ver ? "text-forest-ink" : "text-ink-muted"}>
                        {ver ?? "Belum"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};
