"use client";

import React, { useState } from "react";
import {
  useEpochStore,
  type GroqModelId,
  type LocaleCode,
  type ThemeMode,
} from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import { checkKernelHealth, type KernelHealthResponse } from "@/lib/kernelClient";
import { testGroqConnection } from "@/lib/groqClient";
import { downloadBackupBundle } from "@/lib/backupBundle";
import { SmartDropzonePanel } from "@/components/tools/SmartDropzone";

export default function SettingsPage() {
  const { dict } = useTranslation();
  const state = useEpochStore();

  const [kernelUrlInput, setKernelUrlInput] = useState(state.kernelUrl);
  const [healthResult, setHealthResult] = useState<KernelHealthResponse | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  const [groqKeyInput, setGroqKeyInput] = useState(state.groqApiKey);
  const [groqModelInput, setGroqModelInput] = useState<GroqModelId>(state.groqModel);
  const [groqStatus, setGroqStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [testingGroq, setTestingGroq] = useState(false);

  const [showImportDropzone, setShowImportDropzone] = useState(false);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [resetInput, setResetInput] = useState("");
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  const handleRunHealthCheck = async () => {
    state.setKernelUrl(kernelUrlInput);
    setCheckingHealth(true);
    const res = await checkKernelHealth(kernelUrlInput);
    setHealthResult(res);
    setCheckingHealth(false);
  };

  const handleSaveAndTestGroq = async () => {
    state.setGroqConfig(groqKeyInput, groqModelInput);
    setTestingGroq(true);
    const res = await testGroqConnection(groqKeyInput, groqModelInput);
    setGroqStatus(res);
    setTestingGroq(false);
  };

  const handleExport = () => {
    const bundle = downloadBackupBundle(state);
    setBackupNotice(
      `Exported ${bundle.state.completedModules.length} modules, ${Object.keys(bundle.state.solvedProblems).length} problems, and ${bundle.state.experimentRuns.length} runs.`
    );
  };

  const handleReset = () => {
    if (resetInput.trim() !== "RESET EPOCH") return;
    state.resetLocalProgress();
    setResetInput("");
    setResetNotice(dict.settings.resetSuccess);
  };

  return (
    <div className="mx-auto w-full max-w-[720px] px-4 py-10 sm:px-6 sm:py-16">
      <header className="border-b border-subtle pb-8">
        <p className="epoch-meta-tag text-forest-ink">{dict.brand.wordmark}</p>
        <h1 className="mt-2 text-[40px] font-normal text-ink">{dict.settings.heading}</h1>
        <p className="mt-3 text-[16px] text-ink-secondary">{dict.settings.lead}</p>
      </header>

      {/* 1. Appearance */}
      <section className="border-b border-subtle py-8">
        <h2 className="text-[28px] font-normal text-ink">{dict.settings.appearanceTitle}</h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:gap-6">
          {(
            [
              ["dark", dict.settings.darkDefault],
              ["light", dict.settings.lightMode],
            ] as [ThemeMode, string][]
          ).map(([mode, label]) => (
            <label
              key={mode}
              className="flex min-h-[44px] cursor-pointer items-center gap-3 text-[15px] text-ink"
            >
              <input
                type="radio"
                name="epoch-theme"
                checked={state.theme === mode}
                onChange={() => state.setTheme(mode)}
                className="h-4 w-4 accent-[#C0512F]"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* 2. Language */}
      <section className="border-b border-subtle py-8">
        <h2 className="text-[28px] font-normal text-ink">{dict.settings.languageTitle}</h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:gap-6">
          {(
            [
              ["en", dict.settings.englishDefault],
              ["id", dict.settings.indonesian],
            ] as [LocaleCode, string][]
          ).map(([code, label]) => (
            <label
              key={code}
              className="flex min-h-[44px] cursor-pointer items-center gap-3 text-[15px] text-ink"
            >
              <input
                type="radio"
                name="epoch-locale"
                checked={state.locale === code}
                onChange={() => state.setLocale(code)}
                className="h-4 w-4 accent-[#C0512F]"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* 3. Local Python Kernel */}
      <section className="border-b border-subtle py-8 space-y-4">
        <h2 className="text-[28px] font-normal text-ink">{dict.settings.kernelTitle}</h2>
        <div>
          <label htmlFor="kernel-url" className="epoch-meta-tag text-ink-muted">
            {dict.settings.kernelUrlLabel}
          </label>
          <input
            id="kernel-url"
            type="url"
            value={kernelUrlInput}
            onChange={(e) => setKernelUrlInput(e.target.value)}
            onBlur={() => state.setKernelUrl(kernelUrlInput)}
            placeholder="http://127.0.0.1:8000"
            className="epoch-input-underline font-mono"
          />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleRunHealthCheck}
            disabled={checkingHealth}
            className="epoch-btn-primary"
          >
            {checkingHealth ? "..." : dict.settings.runHealthCheck}
          </button>
          {healthResult && (
            <span
              role="status"
              className={`font-mono text-[13px] ${
                healthResult.status === "connected" ? "text-forest-ink" : "text-accent-ink"
              }`}
            >
              {healthResult.status === "connected"
                ? `${dict.kernel.connected} · Python ${healthResult.python_version}`
                : dict.kernel.offline}
            </span>
          )}
        </div>
      </section>

      {/* 4. Socratic AI Assistant */}
      <section className="border-b border-subtle py-8 space-y-5">
        <h2 className="text-[28px] font-normal text-ink">{dict.settings.tutorTitle}</h2>
        <div>
          <label htmlFor="groq-key" className="epoch-meta-tag text-ink-muted">
            {dict.settings.groqKeyLabel}
          </label>
          <input
            id="groq-key"
            type="password"
            value={groqKeyInput}
            onChange={(e) => setGroqKeyInput(e.target.value)}
            placeholder="gsk_..."
            className="epoch-input-underline font-mono"
          />
        </div>

        <div>
          <label htmlFor="groq-model" className="epoch-meta-tag block text-ink-muted">
            {dict.settings.groqModelLabel}
          </label>
          <select
            id="groq-model"
            value={groqModelInput}
            onChange={(e) => {
              const next = e.target.value as GroqModelId;
              setGroqModelInput(next);
              state.setGroqConfig(groqKeyInput, next);
            }}
            className="mt-2 w-full rounded-[12px] border border-subtle bg-surface px-4 py-3 font-mono text-[14px] text-ink"
          >
            <option value="llama-3.3-70b-versatile">Llama 3.3 70B (llama-3.3-70b-versatile)</option>
            <option value="llama-3.1-8b-instant">Llama 3.1 8B (llama-3.1-8b-instant)</option>
            <option value="openai/gpt-oss-120b">GPT OSS 120B (openai/gpt-oss-120b)</option>
            <option value="openai/gpt-oss-20b">GPT OSS 20B (openai/gpt-oss-20b)</option>
            <option value="local-fallback">{dict.settings.localFallbackOption}</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleSaveAndTestGroq}
            disabled={testingGroq}
            className="epoch-btn-secondary"
          >
            {testingGroq ? "..." : dict.settings.testConnection}
          </button>
          {groqStatus && (
            <p
              role="status"
              className={`text-[13px] ${groqStatus.ok ? "text-forest-ink" : "text-accent-ink"}`}
            >
              {groqStatus.message}
            </p>
          )}
        </div>
      </section>

      {/* 5. Data and Portability */}
      <section className="py-8 space-y-6">
        <h2 className="text-[28px] font-normal text-ink">{dict.settings.portabilityTitle}</h2>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={handleExport} className="epoch-btn-primary">
            {dict.settings.exportBackup}
          </button>
          <button
            type="button"
            onClick={() => setShowImportDropzone((v) => !v)}
            className="epoch-btn-secondary"
          >
            {dict.settings.importBackup}
          </button>
        </div>

        {backupNotice && (
          <p role="status" className="text-[13px] text-forest-ink">
            {backupNotice}
          </p>
        )}

        {showImportDropzone && (
          <div className="epoch-card">
            <SmartDropzonePanel />
          </div>
        )}

        <div className="border-t border-subtle pt-6 space-y-3">
          <label htmlFor="reset-confirm" className="block text-[14px] text-ink-secondary">
            {dict.settings.resetConfirmLabel}
          </label>
          <input
            id="reset-confirm"
            type="text"
            value={resetInput}
            onChange={(e) => setResetInput(e.target.value)}
            placeholder="RESET EPOCH"
            className="epoch-input-underline font-mono"
          />
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleReset}
              disabled={resetInput.trim() !== "RESET EPOCH"}
              className="epoch-btn-secondary border-accent-border text-accent-ink disabled:opacity-40"
            >
              {dict.settings.resetButton}
            </button>
            {resetNotice && (
              <span role="status" className="text-[13px] text-forest-ink">
                {resetNotice}
              </span>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
