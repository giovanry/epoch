"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { INGESTED_USEFUL_LINKS } from "@/data/ingested";
import type {
  UsefulLinkCategory,
  UsefulLinkItem,
  UsefulLinkType,
} from "@/types/content";
import { PinMark } from "@/lib/icons";

const CATEGORIES: Array<"Semua" | UsefulLinkCategory> = [
  "Semua",
  "Matematika AI",
  "Python & Data Science",
  "Machine Learning",
  "Deep Learning & LLM",
  "Repositori & Notebook",
  "Peta Belajar & Referensi",
];

const TYPES: Array<"Semua Tipe" | UsefulLinkType> = [
  "Semua Tipe",
  "Repositori",
  "Notion",
  "Playlist",
  "Artikel",
  "Portal",
];

const FAVORITES_KEY = "epoch_useful_links_favorites_v1";
const CUSTOM_LINKS_KEY = "epoch_useful_links_custom_v1";

export const UsefulLinksWorkspace: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"Semua" | UsefulLinkCategory>("Semua");
  const [typeFilter, setTypeFilter] = useState<"Semua Tipe" | UsefulLinkType>("Semua Tipe");
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [customLinks, setCustomLinks] = useState<UsefulLinkItem[]>([]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newCategory, setNewCategory] = useState<UsefulLinkCategory>("Peta Belajar & Referensi");
  const [newDesc, setNewDesc] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    try {
      const favRaw = localStorage.getItem(FAVORITES_KEY);
      if (favRaw) {
        const parsedFav = JSON.parse(favRaw);
        if (Array.isArray(parsedFav)) setFavoriteIds(parsedFav);
      }
      const customRaw = localStorage.getItem(CUSTOM_LINKS_KEY);
      if (customRaw) {
        const parsedCustom = JSON.parse(customRaw);
        if (Array.isArray(parsedCustom)) setCustomLinks(parsedCustom);
      }
    } catch {
      // ignore localStorage failures
    }
  }, []);

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const cleanTitle = newTitle.trim();
    const cleanUrl = newUrl.trim();
    if (!cleanTitle || !/^https?:\/\/.+/i.test(cleanUrl)) {
      setFormError("Masukkan judul serta URL valid diawali http:// atau https://.");
      return;
    }
    let domain = "web";
    try {
      domain = new URL(cleanUrl).hostname.replace(/^www\./, "");
    } catch {
      domain = "web";
    }
    const created: UsefulLinkItem = {
      id: `custom-link-${Date.now()}`,
      title: cleanTitle,
      url: cleanUrl,
      sourceDomain: domain,
      category: newCategory,
      type: "Artikel",
      difficulty: "Semua Tingkat",
      description: newDesc.trim() || `Tautan pribadi tersimpan dari ${domain}.`,
      tags: ["catatan-pribadi"],
      linkedRoadmapNodeIds: ["classical-ml"],
      isUserAdded: true,
    };
    const next = [created, ...customLinks];
    setCustomLinks(next);
    try {
      localStorage.setItem(CUSTOM_LINKS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setNewTitle("");
    setNewUrl("");
    setNewDesc("");
    setShowAddForm(false);
  };

  const allLinks = useMemo(
    () => [...customLinks, ...INGESTED_USEFUL_LINKS],
    [customLinks]
  );

  const visibleLinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const favSet = new Set(favoriteIds);
    const filtered = allLinks.filter((item) => {
      if (categoryFilter !== "Semua" && item.category !== categoryFilter) return false;
      if (typeFilter !== "Semua Tipe" && item.type !== typeFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.sourceDomain.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
    return filtered.sort((a, b) => {
      const af = favSet.has(a.id) ? 1 : 0;
      const bf = favSet.has(b.id) ? 1 : 0;
      return bf - af;
    });
  }, [allLinks, searchQuery, categoryFilter, typeFilter, favoriteIds]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 space-y-6">
      <header className="flex flex-col gap-4 border-b border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="epoch-meta-tag text-forest-ink">
            Direktori Referensi Terkurasi · GitHub, Notion, Pirknn &amp; Playlist
          </p>
          <h1 className="mt-1 text-[34px] font-normal">Useful Links</h1>
          <p className="mt-1 text-[15px] text-ink-secondary">
            {allLinks.length} tautan belajar tervalidasi bebas duplikasi URL, terhubung langsung dengan simpul AI Roadmap.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="epoch-btn-primary px-4 py-2 text-[13px] shrink-0"
        >
          {showAddForm ? "Tutup Form" : "+ Tambah Tautan"}
        </button>
      </header>

      {showAddForm && (
        <form onSubmit={handleAddLink} className="epoch-card space-y-4">
          <h2 className="font-serif text-[22px] font-normal text-ink">
            Simpan Referensi Belajar Pribadi
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block font-mono text-[11px] uppercase text-ink-muted">
                Judul Sumber
              </label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Misal: Stanford CS224N NLP"
                className="mt-1 w-full rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-[13px] text-ink"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-ink-muted">
                URL Lengkap
              </label>
              <input
                type="url"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://..."
                className="mt-1 w-full rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-[13px] text-ink"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-ink-muted">
                Kategori
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as UsefulLinkCategory)}
                className="mt-1 w-full rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-[13px] text-ink"
              >
                {CATEGORIES.filter((c) => c !== "Semua").map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase text-ink-muted">
              Catatan Singkat
            </label>
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Ringkasan topik utama atau bab yang ingin dipelajari..."
              className="mt-1 w-full rounded-[10px] border border-subtle bg-canvas px-3 py-2 text-[13px] text-ink"
            />
          </div>
          {formError && <p className="text-[12px] text-accent-ink">{formError}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="epoch-btn-secondary px-3 py-1.5 text-[12px]"
            >
              Batal
            </button>
            <button type="submit" className="epoch-btn-primary px-4 py-1.5 text-[12px]">
              Simpan Tautan
            </button>
          </div>
        </form>
      )}

      {/* Search & Filters */}
      <div className="epoch-card space-y-4">
        <div>
          <label
            htmlFor="useful-links-search"
            className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted"
          >
            Cari Judul, Topik, atau Domain
          </label>
          <input
            id="useful-links-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari: CS229, scikit-learn, Pirknn, Notion, Aljabar..."
            className="mt-1.5 w-full border-b border-subtle bg-transparent pb-2 text-[15px] text-ink placeholder:text-ink-muted focus:border-accent-border focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-[8px] px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                categoryFilter === cat
                  ? "bg-accent text-white"
                  : "border border-subtle bg-canvas text-ink-secondary hover:text-ink"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-subtle pt-3">
          <span className="font-mono text-[11px] text-ink-muted mr-1">Tipe:</span>
          {TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-[8px] px-2.5 py-1 text-[11px] font-mono ${
                typeFilter === t
                  ? "border border-forest-ink bg-forest text-[#FAF7F2]"
                  : "border border-subtle bg-surface text-ink-secondary hover:text-ink"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visibleLinks.map((item) => {
          const isFav = favoriteIds.includes(item.id);
          return (
            <article
              key={item.id}
              className={`flex flex-col justify-between rounded-[16px] border p-5 space-y-4 ${
                isFav
                  ? "border-accent-border bg-elevated"
                  : "border-subtle bg-surface"
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="epoch-meta-tag rounded-[6px] bg-elevated px-2 py-0.5 text-forest-ink">
                      {item.category}
                    </span>
                    <span className="rounded-[6px] border border-subtle bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-muted">
                      {item.type}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(item.id)}
                    aria-label={isFav ? "Hapus dari favorit" : "Tandai favorit"}
                    className={`rounded-[8px] border px-2 py-1 text-[11px] inline-flex items-center gap-1 ${
                      isFav
                        ? "border-accent-border bg-accent text-white"
                        : "border-subtle bg-canvas text-ink-muted hover:text-ink"
                    }`}
                  >
                    <PinMark className="h-3 w-3" />
                    <span>{isFav ? "Disematkan" : "Simpan"}</span>
                  </button>
                </div>

                <h2 className="font-serif text-[19px] font-normal leading-snug text-ink">
                  {item.title}
                </h2>
                <p className="font-mono text-[11px] text-accent-ink truncate">
                  {item.sourceDomain}
                </p>
                <p className="text-[13px] leading-relaxed text-ink-secondary">
                  {item.description}
                </p>
              </div>

              <div className="space-y-3 border-t border-subtle pt-3">
                {item.linkedRoadmapNodeIds.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {item.linkedRoadmapNodeIds.slice(0, 3).map((nid) => (
                      <Link
                        key={nid}
                        href={`/roadmap?node=${encodeURIComponent(nid)}`}
                        className="rounded-[6px] border border-subtle bg-canvas px-2 py-0.5 font-mono text-[10px] text-forest-ink no-underline hover:border-forest-ink"
                      >
                        Node: {nid}
                      </Link>
                    ))}
                  </div>
                )}

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="epoch-btn-secondary block text-center px-3 py-1.5 text-[12px] no-underline"
                >
                  Buka Sumber Eksternal
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
