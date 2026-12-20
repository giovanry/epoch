"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  fetchCompanionDatasetTree,
  fetchCompanionTelemetry,
  getSavedCompanionToken,
  type CompanionDatasetTree,
  type CompanionHealth,
  type CompanionTelemetry,
} from "@/lib/companionClient";
import type { AttachedDatasetRecord, NotebookRuntimeTarget } from "@/lib/notebooksStore";

interface RightSidebarPanelProps {
  attachedDatasets: AttachedDatasetRecord[];
  runtime: NotebookRuntimeTarget;
  internetEnabled: boolean;
  companionHealth: CompanionHealth | null;
  onChangeRuntime: (next: NotebookRuntimeTarget) => void;
  onToggleInternet: () => void;
  onOpenAddInput: () => void;
  onPreviewFile: (mountPath: string) => void;
  onRemoveAttachedDataset: (id: string) => void;
  onClose: () => void;
}

export const RightSidebarPanel: React.FC<RightSidebarPanelProps> = ({
  attachedDatasets,
  runtime,
  internetEnabled,
  companionHealth,
  onChangeRuntime,
  onToggleInternet,
  onOpenAddInput,
  onPreviewFile,
  onRemoveAttachedDataset,
  onClose,
}) => {
  const [telemetry, setTelemetry] = useState<CompanionTelemetry | null>(null);
  const [companionTree, setCompanionTree] = useState<CompanionDatasetTree | null>(null);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const companionOnline = Boolean(companionHealth?.reachable && companionHealth?.paired);

  const refreshTree = async () => {
    if (!companionOnline) return;
    const tree = await fetchCompanionDatasetTree(getSavedCompanionToken());
    if (tree) setCompanionTree(tree);
  };

  useEffect(() => {
    if (!companionOnline) {
      setTelemetry(null);
      return;
    }
    const token = getSavedCompanionToken();
    const poll = () => {
      void fetchCompanionTelemetry(token).then((t) => {
        if (t) setTelemetry(t);
      });
    };
    poll();
    void refreshTree();
    const id = window.setInterval(poll, 3000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companionOnline]);

  const copyPath = async (p: string) => {
    try {
      await navigator.clipboard.writeText(p);
      setCopiedPath(p);
      setTimeout(() => setCopiedPath(null), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const ramPercent =
    telemetry && telemetry.ramTotalGb > 0
      ? Math.min(100, Math.round((telemetry.ramUsedGb / telemetry.ramTotalGb) * 100))
      : 0;
  const vramPercent =
    telemetry && telemetry.vramTotalGb > 0
      ? Math.min(100, Math.round((telemetry.vramUsedGb / telemetry.vramTotalGb) * 100))
      : 0;
  const diskPercent =
    telemetry && telemetry.diskTotalGb && telemetry.diskTotalGb > 0
      ? Math.min(100, Math.round(((telemetry.diskUsedGb ?? 0) / telemetry.diskTotalGb) * 100))
      : 0;

  return (
    <aside
      aria-label="Inspektor Data & Sesi"
      className="flex h-full w-full flex-col border-l"
      style={{
        backgroundColor: "var(--nb-panel)",
        borderColor: "var(--nb-border)",
        color: "var(--nb-ink)",
      }}
    >
      <div
        className="flex items-center justify-between border-b px-3.5 py-2.5"
        style={{ borderColor: "var(--nb-border)" }}
      >
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--nb-muted)" }}>
          Data &amp; Sesi
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup panel kanan"
          className="rounded px-1.5 py-0.5 font-mono text-[12px] hover:opacity-80"
          style={{ color: "var(--nb-muted)" }}
        >
          &times;
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-5">
        {/* Section 1: Input Datasets (/epoch/input) */}
        <section>
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--nb-muted)" }}>
              Input (/epoch/input)
            </h3>
            <button
              type="button"
              onClick={onOpenAddInput}
              className="rounded-[7px] px-2.5 py-1 text-[11px] font-semibold text-white"
              style={{ backgroundColor: "var(--nb-accent)" }}
            >
              + Add Input
            </button>
          </div>

          <div className="mt-2.5 space-y-2">
            {attachedDatasets.length === 0 && (!companionTree || companionTree.inputs.length === 0) ? (
              <div
                className="rounded-[10px] border border-dashed p-3 text-[12px]"
                style={{ borderColor: "var(--nb-border)", color: "var(--nb-muted)" }}
              >
                Belum ada dataset terpasang. Klik <strong style={{ color: "var(--nb-ink)" }}>+ Add Input</strong> untuk memasang CSV kurikulum, unggahan lokal, URL, atau Kaggle.
              </div>
            ) : (
              <>
                {attachedDatasets.map((ds) => (
                  <div
                    key={ds.id}
                    className="rounded-[10px] border p-2.5 text-[12px]"
                    style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{ds.title}</p>
                        <p className="truncate font-mono text-[10px]" style={{ color: "var(--nb-forest)" }}>
                          {ds.mountPath}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveAttachedDataset(ds.id)}
                        title="Lepas dataset dari notebook"
                        className="text-[11px] opacity-60 hover:opacity-100"
                      >
                        &times;
                      </button>
                    </div>

                    <div className="mt-2 space-y-1 border-t pt-2" style={{ borderColor: "var(--nb-border)" }}>
                      {(ds.files && ds.files.length > 0
                        ? ds.files
                        : [{ name: `${ds.slug}.csv`, mountPath: `${ds.mountPath}/${ds.slug}.csv` }]
                      ).map((f) => (
                        <div key={f.mountPath} className="flex items-center justify-between gap-1 font-mono text-[11px]">
                          <button
                            type="button"
                            onClick={() => onPreviewFile(f.mountPath)}
                            className="truncate text-left hover:underline"
                            style={{ color: "var(--nb-ink)" }}
                          >
                            {f.name}
                          </button>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onPreviewFile(f.mountPath)}
                              className="rounded px-1.5 py-0.5 text-[10px]"
                              style={{ backgroundColor: "var(--nb-panel)", color: "var(--nb-forest)" }}
                            >
                              Pratinjau
                            </button>
                            <button
                              type="button"
                              onClick={() => void copyPath(f.mountPath)}
                              className="rounded px-1.5 py-0.5 text-[10px]"
                              style={{ backgroundColor: "var(--nb-panel)", color: "var(--nb-muted)" }}
                            >
                              {copiedPath === f.mountPath ? "Tersalin" : "Salin Path"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {companionTree &&
                  companionTree.inputs
                    .filter((t) => !attachedDatasets.some((a) => a.slug === t.slug))
                    .map((t) => (
                      <div
                        key={t.slug}
                        className="rounded-[10px] border p-2.5 text-[12px]"
                        style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
                      >
                        <p className="truncate font-mono text-[11px] font-semibold">
                          Lokal: {t.mountPath}
                        </p>
                        <div className="mt-1.5 space-y-1">
                          {t.files.slice(0, 6).map((f) => (
                            <div key={f.mountPath} className="flex items-center justify-between gap-1 font-mono text-[10px]">
                              <button
                                type="button"
                                onClick={() => onPreviewFile(f.mountPath)}
                                className="truncate text-left hover:underline"
                              >
                                {f.name}
                              </button>
                              <button
                                type="button"
                                onClick={() => void copyPath(f.mountPath)}
                                style={{ color: "var(--nb-muted)" }}
                              >
                                {copiedPath === f.mountPath ? "OK" : "Path"}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
              </>
            )}
          </div>
        </section>

        {/* Section 2: Output (/epoch/working) */}
        <section className="border-t pt-4" style={{ borderColor: "var(--nb-border)" }}>
          <div className="flex items-center justify-between">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--nb-muted)" }}>
              Output (/epoch/working)
            </h3>
            {companionOnline && (
              <button
                type="button"
                onClick={() => void refreshTree()}
                className="font-mono text-[10px] hover:underline"
                style={{ color: "var(--nb-accent)" }}
              >
                Segarkan
              </button>
            )}
          </div>
          {companionTree && companionTree.outputs.length > 0 ? (
            <ul className="mt-2 space-y-1">
              {companionTree.outputs.map((outFile) => (
                <li
                  key={outFile.mountPath}
                  className="flex items-center justify-between rounded px-2 py-1 font-mono text-[11px]"
                  style={{ backgroundColor: "var(--nb-cell)" }}
                >
                  <button
                    type="button"
                    onClick={() => onPreviewFile(outFile.mountPath)}
                    className="truncate hover:underline"
                  >
                    {outFile.relativePath}
                  </button>
                  <span style={{ color: "var(--nb-muted)" }}>
                    {(outFile.sizeBytes / 1024).toFixed(1)} KB
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[12px]" style={{ color: "var(--nb-muted)" }}>
              Berkas keluaran (misal <code className="font-mono">submission.csv</code> atau bobot model) muncul di sini.
            </p>
          )}
        </section>

        {/* Section 3: Session Options */}
        <section className="border-t pt-4 space-y-3" style={{ borderColor: "var(--nb-border)" }}>
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--nb-muted)" }}>
            Session Options
          </h3>

          <div>
            <label htmlFor="session-runtime-select" className="block text-[11px]" style={{ color: "var(--nb-muted)" }}>
              Mesin Eksekusi
            </label>
            <select
              id="session-runtime-select"
              value={runtime}
              onChange={(e) => onChangeRuntime(e.target.value as NotebookRuntimeTarget)}
              className="mt-1 min-h-[36px] w-full rounded-[8px] border px-2.5 text-[12px]"
              style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
            >
              <option value="browser">Browser Pyodide (WASM)</option>
              <option value="companion">Epoch Companion (GPU / Lokal)</option>
              <option value="colab">Google Colab (Ekspor/Sync)</option>
            </select>
          </div>

          <label className="flex items-center justify-between text-[12px]">
            <span>Akses Internet / Fetch URL</span>
            <input
              type="checkbox"
              checked={internetEnabled}
              onChange={onToggleInternet}
            />
          </label>

          <div
            className="rounded-[8px] border px-3 py-2 font-mono text-[11px]"
            style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
          >
            <div className="flex justify-between">
              <span style={{ color: "var(--nb-muted)" }}>Lingkungan</span>
              <span>{companionOnline && runtime === "companion" ? `Python ${companionHealth?.pythonVersion || "Lokal"}` : "Pyodide 0.26"}</span>
            </div>
            {!companionOnline && (
              <Link
                href="/companion"
                className="mt-1.5 inline-block text-[10px] font-medium hover:underline"
                style={{ color: "var(--nb-accent)" }}
              >
                Hubungkan Epoch Companion (GPU / Terminal) &rarr;
              </Link>
            )}
          </div>
        </section>

        {/* Section 4: Hardware Telemetry */}
        <section className="border-t pt-4 space-y-2.5" style={{ borderColor: "var(--nb-border)" }}>
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--nb-muted)" }}>
            Hardware Telemetry
          </h3>

          {telemetry ? (
            <div className="space-y-2.5 font-mono text-[11px]">
              <div>
                <div className="flex justify-between">
                  <span>CPU</span>
                  <span>{telemetry.cpuPercent}%</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: "var(--nb-cell)" }}>
                  <div
                    className="h-full transition-all"
                    style={{ width: `${Math.min(100, telemetry.cpuPercent)}%`, backgroundColor: "var(--nb-accent)" }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between">
                  <span>RAM</span>
                  <span>
                    {telemetry.ramUsedGb} / {telemetry.ramTotalGb} GB
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: "var(--nb-cell)" }}>
                  <div
                    className="h-full transition-all"
                    style={{ width: `${ramPercent}%`, backgroundColor: "var(--nb-forest)" }}
                  />
                </div>
              </div>

              {telemetry.gpuAvailable && (
                <div>
                  <div className="flex justify-between">
                    <span className="truncate">{telemetry.gpuName || "GPU"}</span>
                    <span>
                      {telemetry.vramUsedGb} / {telemetry.vramTotalGb} GB
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: "var(--nb-cell)" }}>
                    <div
                      className="h-full transition-all"
                      style={{ width: `${vramPercent}%`, backgroundColor: "var(--nb-accent)" }}
                    />
                  </div>
                </div>
              )}

              {telemetry.diskTotalGb && telemetry.diskTotalGb > 0 && (
                <div>
                  <div className="flex justify-between">
                    <span>Disk Lokal</span>
                    <span>
                      {telemetry.diskUsedGb} / {telemetry.diskTotalGb} GB
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: "var(--nb-cell)" }}>
                    <div
                      className="h-full transition-all"
                      style={{ width: `${diskPercent}%`, backgroundColor: "var(--nb-forest)" }}
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-[12px] leading-relaxed" style={{ color: "var(--nb-muted)" }}>
              Berjalan di sandbox WebAssembly browser. Aktifkan Epoch Companion lokal untuk memantau CPU, RAM, VRAM GPU, dan kapasitas disk real-time.
            </p>
          )}
        </section>
      </div>
    </aside>
  );
};
