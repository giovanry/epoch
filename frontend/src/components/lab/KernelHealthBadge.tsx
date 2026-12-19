"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useEpochStore } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import {
  checkKernelHealth,
  resetKernelSession,
  type KernelHealthResponse,
} from "@/lib/kernelClient";
import { CloseMark } from "@/lib/icons";
import { MODAL_BACKDROP, MODAL_SURFACE, SPRING_CRISP } from "@/lib/motion";

const REQUIRED_PACKAGES = ["numpy", "pandas", "scikit-learn", "scipy"];

export const KernelHealthBadge: React.FC = () => {
  const { dict } = useTranslation();
  const kernelUrl = useEpochStore((s) => s.kernelUrl);
  const isModalOpen = useEpochStore((s) => s.isKernelModalOpen);
  const setModalOpen = useEpochStore((s) => s.setKernelModalOpen);

  const [health, setHealth] = useState<KernelHealthResponse | null>(null);
  const [checking, setChecking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const refreshHealth = useCallback(async () => {
    setChecking(true);
    const res = await checkKernelHealth(kernelUrl);
    setHealth(res);
    setChecking(false);
  }, [kernelUrl]);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isModalOpen, setModalOpen]);

  const isConnected = health?.status === "connected";

  const handleCopyInstall = async () => {
    try {
      await navigator.clipboard.writeText("pip install -r backend/requirements.txt");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleRestartSession = async () => {
    const ok = await resetKernelSession(kernelUrl, "default");
    setResetMessage(ok ? dict.kernel.restarted : dict.kernel.offline);
    window.setTimeout(() => setResetMessage(null), 2200);
  };

  return (
    <>
      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        transition={SPRING_CRISP}
        onClick={() => {
          setModalOpen(true);
          refreshHealth();
        }}
        className="inline-flex min-h-[36px] items-center gap-2 rounded-[10px] border border-subtle bg-surface px-2.5 py-1 text-[12px] text-ink-secondary hover:border-ink-muted hover:text-ink"
      >
        <span
          aria-hidden="true"
          className="h-2 w-2 shrink-0 rounded-full"
          style={{
            backgroundColor: isConnected ? "#2F5B4F" : "#C0512F",
          }}
        />
        <span className="whitespace-nowrap font-mono">
          {isConnected
            ? `Kernel · ${health?.python_version || "3.x"}`
            : dict.kernel.offline}
        </span>
      </motion.button>

      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={dict.kernel.title}
            {...MODAL_BACKDROP}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              {...MODAL_SURFACE}
              className="epoch-card-elevated w-full max-w-lg p-6"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="mb-4 flex items-center justify-between border-b border-subtle pb-3">
              <h2 className="text-[20px] font-normal text-ink">{dict.kernel.title}</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close diagnostics"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[12px] text-ink-muted hover:text-ink"
              >
                <CloseMark className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 text-[14px]">
              <div className="flex items-center justify-between border-b border-subtle pb-3">
                <span className="text-ink-muted">{dict.kernel.statusLabel}</span>
                <span className="inline-flex items-center gap-2 font-mono text-ink">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: isConnected ? "#2F5B4F" : "#C0512F" }}
                  />
                  {isConnected ? dict.kernel.connected : dict.kernel.offline}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-subtle pb-3">
                <span className="text-ink-muted">{dict.kernel.pythonVersion}</span>
                <span className="font-mono text-ink">
                  {health?.python_version || "Unavailable"}
                </span>
              </div>

              <div>
                <p className="mb-2 text-[12px] epoch-meta-tag text-ink-muted">
                  {dict.kernel.packagesLabel}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {REQUIRED_PACKAGES.map((pkg) => {
                    const ver = health?.packages?.[pkg];
                    return (
                      <div
                        key={pkg}
                        className="flex items-center justify-between rounded-[8px] border border-subtle bg-canvas px-3 py-2 font-mono text-[12px]"
                      >
                        <span className="text-ink">{pkg}</span>
                        <span className={ver ? "text-forest-ink" : "text-accent-ink"}>
                          {ver || "missing"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {!isConnected && (
                <div className="rounded-[12px] border border-subtle bg-canvas p-3 text-[13px] text-ink-secondary">
                  <p className="mb-2">{dict.kernel.offlineInstructions}</p>
                  <pre className="overflow-x-auto font-mono text-[12px] text-ink">
                    uvicorn backend.app.main:app --reload --port 8000
                  </pre>
                </div>
              )}

              {health && health.missing_packages.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-subtle bg-canvas p-3">
                  <code className="font-mono text-[12px] text-ink">
                    pip install -r backend/requirements.txt
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyInstall}
                    className="epoch-btn-secondary py-2 px-3 text-[12px]"
                  >
                    {copied ? dict.kernel.copied : dict.kernel.copyInstall}
                  </button>
                </div>
              )}

              {resetMessage && (
                <p role="status" className="text-[13px] text-forest-ink">
                  {resetMessage}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleRestartSession}
                  disabled={!isConnected}
                  className="epoch-btn-secondary disabled:opacity-40"
                >
                  {dict.kernel.restartSession}
                </button>
                <button
                  type="button"
                  onClick={refreshHealth}
                  disabled={checking}
                  className="epoch-btn-primary"
                >
                  {checking ? "..." : dict.kernel.checkAgain}
                </button>
              </div>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
