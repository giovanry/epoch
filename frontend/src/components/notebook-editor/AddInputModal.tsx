"use client";

import React, { useEffect, useState } from "react";
import {
  CURRICULUM_DATASETS,
  type AttachedDatasetRecord,
  type CurriculumDatasetPreset,
} from "@/lib/notebooksStore";
import { MS_DSFB_DATASETS, type MsDsfbDatasetEntry } from "@/data/ms-dsfb";
import {
  getSavedCompanionToken,
  kaggleFetchCompanionDataset,
  mountCompanionDataset,
  uploadCompanionDataset,
} from "@/lib/companionClient";

interface AddInputModalProps {
  open: boolean;
  companionOnline: boolean;
  onClose: () => void;
  onAttachDataset: (dataset: AttachedDatasetRecord, insertStarterCell: boolean) => void;
  onSendToTerminal: (command: string) => void;
}

export const AddInputModal: React.FC<AddInputModalProps> = ({
  open,
  companionOnline,
  onClose,
  onAttachDataset,
  onSendToTerminal,
}) => {
  const [activeTab, setActiveTab] = useState<"curriculum" | "upload" | "url" | "kaggle">("curriculum");
  const [insertStarterCell, setInsertStarterCell] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [currQuery, setCurrQuery] = useState("");
  const [directUrl, setDirectUrl] = useState("");
  const [directSlug, setDirectSlug] = useState("");
  const [kaggleInput, setKaggleInput] = useState("");
  const [partialMode, setPartialMode] = useState(false);
  const [uploadSlug, setUploadSlug] = useState("uploaded-data");

  useEffect(() => {
    if (!open) return;
    setFeedback(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleMountCurriculum = async (preset: CurriculumDatasetPreset) => {
    setBusy(true);
    setFeedback(null);
    try {
      let files = [
        {
          name: preset.filename,
          mountPath: `/epoch/input/${preset.slug}/${preset.filename}`,
          sizeBytes: preset.inlineCsv.length,
        },
      ];
      if (companionOnline) {
        const res = await mountCompanionDataset(getSavedCompanionToken(), {
          slug: preset.slug,
          filename: preset.filename,
          contentText: preset.inlineCsv,
        });
        if (res.files.length > 0) {
          files = res.files.map((f) => ({
            name: f.name,
            mountPath: f.mountPath,
            sizeBytes: f.sizeBytes,
          }));
        }
      }
      onAttachDataset(
        {
          id: preset.id,
          slug: preset.slug,
          title: preset.title,
          mountPath: `/epoch/input/${preset.slug}`,
          sourceType: "curriculum",
          format: preset.format,
          inlineCsv: preset.inlineCsv,
          files,
        },
        insertStarterCell
      );
      onClose();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Gagal mount dataset kurikulum.");
    } finally {
      setBusy(false);
    }
  };

  const handleLocalUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setFeedback(null);
    try {
      const cleanSlug =
        uploadSlug.trim().toLowerCase().replace(/[^a-z0-9-_]+/g, "-") || "uploaded-data";

      if (companionOnline) {
        const res = await uploadCompanionDataset(getSavedCompanionToken(), cleanSlug, file);
        onAttachDataset(
          {
            id: `upload-${Date.now()}`,
            slug: res.slug,
            title: file.name,
            mountPath: res.mountPath,
            sourceType: "upload",
            format: file.name.split(".").pop()?.toLowerCase() || "csv",
            files: res.files.map((f) => ({
              name: f.name,
              mountPath: f.mountPath,
              sizeBytes: f.sizeBytes,
            })),
          },
          insertStarterCell
        );
        onClose();
      } else {
        if (file.size > 5 * 1024 * 1024) {
          setFeedback("Berkas di atas 5 MB membutuhkan Epoch Companion untuk di-mount ke disk lokal.");
          return;
        }
        const text = await file.text();
        onAttachDataset(
          {
            id: `upload-${Date.now()}`,
            slug: cleanSlug,
            title: file.name,
            mountPath: `/epoch/input/${cleanSlug}`,
            sourceType: "upload",
            format: file.name.split(".").pop()?.toLowerCase() || "csv",
            inlineCsv: text,
            files: [
              {
                name: file.name,
                mountPath: `/epoch/input/${cleanSlug}/${file.name}`,
                sizeBytes: file.size,
              },
            ],
          },
          insertStarterCell
        );
        onClose();
      }
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Gagal mengunggah berkas.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const handleDirectUrlMount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!directUrl.trim()) return;
    const inferredSlug =
      directSlug.trim().toLowerCase().replace(/[^a-z0-9-_]+/g, "-") ||
      `url-${Date.now().toString().slice(-4)}`;

    if (partialMode || !companionOnline) {
      const cmd = `mkdir -p input/${inferredSlug} && curl -L "${directUrl.trim()}" -o input/${inferredSlug}/dataset.dat`;
      onSendToTerminal(cmd);
      setFeedback("Perintah unduhan dikirim ke Draft Terminal di bawah.");
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      const res = await mountCompanionDataset(getSavedCompanionToken(), {
        slug: inferredSlug,
        sourceUrl: directUrl.trim(),
      });
      onAttachDataset(
        {
          id: `url-${Date.now()}`,
          slug: res.slug,
          title: inferredSlug,
          mountPath: res.mountPath,
          sourceType: "url",
          sourceUrl: directUrl.trim(),
          files: res.files.map((f) => ({
            name: f.name,
            mountPath: f.mountPath,
            sizeBytes: f.sizeBytes,
          })),
        },
        insertStarterCell
      );
      onClose();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Gagal mengunduh URL ke Companion.");
    } finally {
      setBusy(false);
    }
  };

  const handleKaggleMount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kaggleInput.trim()) return;
    const rawSlug = kaggleInput
      .trim()
      .replace(/^https?:\/\/(www\.)?kaggle\.com\/datasets\//i, "")
      .replace(/\/+$/, "");

    if (partialMode || !companionOnline) {
      const folder = rawSlug.replace(/[^a-zA-Z0-9._-]+/g, "-").toLowerCase();
      const cmd = `kaggle datasets files ${rawSlug} && mkdir -p input/${folder} && kaggle datasets download -d ${rawSlug} -p input/${folder} --unzip`;
      onSendToTerminal(cmd);
      setFeedback("Perintah Kaggle CLI dikirim ke Draft Terminal (cocok untuk memilih subset berkas besar).");
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      const res = await kaggleFetchCompanionDataset(getSavedCompanionToken(), kaggleInput.trim());
      if (res.needsCredentials && res.files.length === 0) {
        setFeedback(res.message || "Kaggle membutuhkan ~/.kaggle/kaggle.json di mesin lokal.");
        onSendToTerminal(`kaggle datasets download -d ${res.kaggleSlug} -p input/${res.slug} --unzip`);
        return;
      }
      onAttachDataset(
        {
          id: `kaggle-${Date.now()}`,
          slug: res.slug,
          title: `Kaggle: ${res.kaggleSlug}`,
          mountPath: res.mountPath,
          sourceType: "kaggle",
          sourceUrl: `https://www.kaggle.com/datasets/${res.kaggleSlug}`,
          files: res.files.map((f) => ({
            name: f.name,
            mountPath: f.mountPath,
            sizeBytes: f.sizeBytes,
          })),
        },
        insertStarterCell
      );
      onClose();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Gagal mengunduh dataset Kaggle.");
    } finally {
      setBusy(false);
    }
  };

  const filteredPresets = CURRICULUM_DATASETS.filter((d) => {
    const q = currQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      d.title.toLowerCase().includes(q) ||
      d.moduleTag.toLowerCase().includes(q) ||
      d.description.toLowerCase().includes(q)
    );
  });

  const filteredMsDsfb = MS_DSFB_DATASETS.filter((d) => {
    const q = currQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      d.title.toLowerCase().includes(q) ||
      d.filename.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q)
    );
  });

  const handleMountMsDsfb = async (ds: MsDsfbDatasetEntry) => {
    setBusy(true);
    setFeedback(null);
    try {
      let files = [
        {
          name: ds.filename,
          mountPath: ds.mountPath,
          sizeBytes: ds.sizeBytes,
        },
      ];
      if (companionOnline) {
        const res = await mountCompanionDataset(getSavedCompanionToken(), {
          slug: "ms-dsfb",
          filename: ds.filename,
          sourceUrl: ds.sourceUrl,
        });
        if (res.files.length > 0) {
          files = res.files.map((f) => ({
            name: f.name,
            mountPath: f.mountPath,
            sizeBytes: f.sizeBytes,
          }));
        }
      }
      onAttachDataset(
        {
          id: ds.id,
          slug: ds.slug,
          title: ds.title,
          mountPath: "/epoch/input/ms-dsfb",
          sourceType: "url",
          sourceUrl: ds.sourceUrl,
          format: ds.format,
          files,
        },
        insertStarterCell
      );
      onClose();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Gagal mount dataset MS-DSFB.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-input-title"
    >
      <div
        className="flex max-h-[88vh] w-full max-w-[720px] flex-col overflow-hidden rounded-[16px] border shadow-2xl"
        style={{
          backgroundColor: "var(--nb-panel)",
          borderColor: "var(--nb-border)",
          color: "var(--nb-ink)",
        }}
      >
        <div
          className="flex items-center justify-between gap-4 border-b px-5 py-3.5"
          style={{ borderColor: "var(--nb-border)" }}
        >
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--nb-forest)" }}>
              Mount Input ke /epoch/input/
            </p>
            <h2 id="add-input-title" className="text-[19px] font-semibold">
              + Add Input Dataset
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Add Input"
            className="flex h-8 w-8 items-center justify-center rounded-[8px] border text-[16px]"
            style={{ borderColor: "var(--nb-border)", color: "var(--nb-muted)" }}
          >
            &times;
          </button>
        </div>

        <div
          className="flex flex-wrap gap-1 border-b px-5 pt-2.5"
          style={{ borderColor: "var(--nb-border)" }}
        >
          {(
            [
              ["curriculum", "Dataset Kurikulum"],
              ["upload", "Unggah Lokal"],
              ["url", "Direct URL"],
              ["kaggle", "Kaggle Dataset"],
            ] as const
          ).map(([tabId, label]) => {
            const active = activeTab === tabId;
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => {
                  setActiveTab(tabId);
                  setFeedback(null);
                }}
                className="border-b-2 px-3.5 py-2 text-[12px] font-medium transition-colors"
                style={{
                  borderColor: active ? "var(--nb-accent)" : "transparent",
                  color: active ? "var(--nb-accent)" : "var(--nb-muted)",
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <label className="flex items-center gap-2 text-[12px]" style={{ color: "var(--nb-muted)" }}>
            <input
              type="checkbox"
              checked={insertStarterCell}
              onChange={(e) => setInsertStarterCell(e.target.checked)}
            />
            <span>Sisipkan otomatis sel Python pencari berkas <code className="font-mono">/epoch/input/</code> setelah mount</span>
          </label>

          {feedback && (
            <div
              className="rounded-[10px] border p-3 text-[12px]"
              style={{ borderColor: "var(--nb-accent)", backgroundColor: "var(--nb-cell)" }}
            >
              {feedback}
            </div>
          )}

          {activeTab === "curriculum" && (
            <div className="space-y-3">
              <input
                type="search"
                value={currQuery}
                onChange={(e) => setCurrQuery(e.target.value)}
                placeholder="Cari dataset Modul 2, Iris, Diabetes, NLP, EKKA..."
                className="w-full rounded-[10px] border px-3.5 py-2 text-[13px] outline-none"
                style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
              />
              <div className="space-y-2.5">
                {filteredPresets.map((preset) => (
                  <div
                    key={preset.id}
                    className="flex flex-col gap-3 rounded-[12px] border p-4 sm:flex-row sm:items-center sm:justify-between"
                    style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] uppercase" style={{ color: "var(--nb-forest)" }}>
                          {preset.moduleTag}
                        </span>
                        <span className="font-mono text-[10px]" style={{ color: "var(--nb-muted)" }}>
                          /epoch/input/{preset.slug}/{preset.filename}
                        </span>
                      </div>
                      <h3 className="mt-1 text-[14px] font-semibold">{preset.title}</h3>
                      <p className="mt-1 text-[12px]" style={{ color: "var(--nb-muted)" }}>
                        {preset.description} ({preset.rowsEstimate})
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleMountCurriculum(preset)}
                      className="min-h-[36px] shrink-0 rounded-[8px] px-4 text-[12px] font-semibold text-white disabled:opacity-50"
                      style={{ backgroundColor: "var(--nb-accent)" }}
                    >
                      {busy ? "Memasang..." : "+ Pasang Input"}
                    </button>
                  </div>
                ))}

                {filteredMsDsfb.length > 0 && (
                  <div className="pt-3 space-y-2.5">
                    <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--nb-forest)" }}>
                      Microsoft DS for Beginners ({filteredMsDsfb.length})
                    </p>
                    {filteredMsDsfb.map((ds) => (
                      <div
                        key={ds.id}
                        className="flex flex-col gap-3 rounded-[12px] border p-4 sm:flex-row sm:items-center sm:justify-between"
                        style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[10px] uppercase" style={{ color: "var(--nb-forest)" }}>
                              {ds.category}
                            </span>
                            <span className="font-mono text-[10px]" style={{ color: "var(--nb-muted)" }}>
                              {ds.mountPath}
                            </span>
                          </div>
                          <h3 className="mt-1 text-[14px] font-semibold">{ds.filename}</h3>
                          <p className="mt-1 font-mono text-[11px]" style={{ color: "var(--nb-muted)" }}>
                            {(ds.sizeBytes / 1024).toFixed(1)} KB · GitHub Raw CDN
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleMountMsDsfb(ds)}
                          className="min-h-[36px] shrink-0 rounded-[8px] px-4 text-[12px] font-semibold text-white disabled:opacity-50"
                          style={{ backgroundColor: "var(--nb-forest)" }}
                        >
                          {busy ? "Memasang..." : "+ Mount CSV"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "upload" && (
            <div
              className="space-y-4 rounded-[12px] border p-5"
              style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
            >
              <div>
                <label htmlFor="upload-slug-input" className="block text-[12px] font-medium">
                  Nama Folder Input (/epoch/input/&lt;slug&gt;)
                </label>
                <input
                  id="upload-slug-input"
                  type="text"
                  value={uploadSlug}
                  onChange={(e) => setUploadSlug(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border px-3 py-2 font-mono text-[12px]"
                  style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-bg)" }}
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium">
                  Pilih berkas (.csv, .tsv, .json, .parquet, .zip)
                </label>
                <input
                  type="file"
                  accept=".csv,.tsv,.json,.jsonl,.parquet,.zip,.txt"
                  onChange={handleLocalUpload}
                  className="mt-2 block w-full text-[12px]"
                />
                <p className="mt-2 text-[11px]" style={{ color: "var(--nb-muted)" }}>
                  {companionOnline
                    ? "Companion lokal aktif: berkas hingga 250 MB (termasuk .zip/.parquet) akan diekstrak langsung ke ~/EpochWorkspace/input/."
                    : "Mode Browser WASM: berkas teks .csv/.json hingga 5 MB dimuat langsung ke Pyodide VFS. Hubungkan Companion untuk dataset besar."}
                </p>
              </div>
            </div>
          )}

          {activeTab === "url" && (
            <form
              onSubmit={handleDirectUrlMount}
              className="space-y-4 rounded-[12px] border p-5"
              style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
            >
              <div>
                <label htmlFor="url-ds-input" className="block text-[12px] font-medium">
                  URL Langsung Dataset (.csv, .zip, .tar.gz, .parquet)
                </label>
                <input
                  id="url-ds-input"
                  type="url"
                  required
                  value={directUrl}
                  onChange={(e) => setDirectUrl(e.target.value)}
                  placeholder="https://raw.githubusercontent.com/.../data.csv"
                  className="mt-1.5 w-full rounded-[8px] border px-3 py-2 font-mono text-[12px]"
                  style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-bg)" }}
                />
              </div>
              <div>
                <label htmlFor="url-slug-input" className="block text-[12px] font-medium">
                  Slug Folder Tujuan
                </label>
                <input
                  id="url-slug-input"
                  type="text"
                  value={directSlug}
                  onChange={(e) => setDirectSlug(e.target.value)}
                  placeholder="misal: imdb-reviews"
                  className="mt-1.5 w-full rounded-[8px] border px-3 py-2 font-mono text-[12px]"
                  style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-bg)" }}
                />
              </div>
              <label className="flex items-center gap-2 text-[12px]" style={{ color: "var(--nb-muted)" }}>
                <input
                  type="checkbox"
                  checked={partialMode}
                  onChange={(e) => setPartialMode(e.target.checked)}
                />
                <span>Kirim skrip `curl` ke Draft Terminal alih-alih mengunduh otomatis (untuk berkas sangat besar)</span>
              </label>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[38px] rounded-[8px] px-4 text-[12px] font-semibold text-white"
                style={{ backgroundColor: "var(--nb-accent)" }}
              >
                {busy ? "Mengunduh..." : partialMode || !companionOnline ? "Kirim ke Draft Terminal" : "Mount ke /epoch/input/"}
              </button>
            </form>
          )}

          {activeTab === "kaggle" && (
            <form
              onSubmit={handleKaggleMount}
              className="space-y-4 rounded-[12px] border p-5"
              style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
            >
              <div>
                <label htmlFor="kaggle-slug-input" className="block text-[12px] font-medium">
                  Kaggle Slug atau URL Dataset
                </label>
                <input
                  id="kaggle-slug-input"
                  type="text"
                  required
                  value={kaggleInput}
                  onChange={(e) => setKaggleInput(e.target.value)}
                  placeholder="uciml/iris atau https://www.kaggle.com/datasets/..."
                  className="mt-1.5 w-full rounded-[8px] border px-3 py-2 font-mono text-[12px]"
                  style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-bg)" }}
                />
              </div>
              <label className="flex items-center gap-2 text-[12px]" style={{ color: "var(--nb-muted)" }}>
                <input
                  type="checkbox"
                  checked={partialMode}
                  onChange={(e) => setPartialMode(e.target.checked)}
                />
                <span>Unduh sebagian via Draft Terminal (cek isi arsip dulu dengan <code className="font-mono">kaggle datasets files</code>)</span>
              </label>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[38px] rounded-[8px] px-4 text-[12px] font-semibold text-white"
                style={{ backgroundColor: "var(--nb-accent)" }}
              >
                {busy ? "Mengambil Kaggle..." : partialMode || !companionOnline ? "Siapkan di Draft Terminal" : "Mount via Companion Kaggle"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
