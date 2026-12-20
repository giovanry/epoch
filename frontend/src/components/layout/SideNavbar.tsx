"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEpochStore } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import { EPOCH_MODULES } from "@/data/curriculum";
import { getSavedCompanionToken, probeCompanionHealth } from "@/lib/companionClient";
import {
  ArenaMark,
  BookMark,
  CloseMark,
  DatabaseMark,
  HomeMark,
  IoaiMark,
  LabMark,
  LinkMark,
  NotebookMark,
  PinMark,
  RoadmapMark,
  SettingsMark,
  StreakMark,
} from "@/lib/icons";
import { DRAWER_LEFT, MODAL_BACKDROP, SPRING_CRISP } from "@/lib/motion";

type SidebarTrack = "epoch" | "ioai" | "ms-dsfb";

interface SidebarNavItem {
  id: string;
  href: string;
  label: string;
  aliases: string[];
  Icon: React.FC<{ className?: string }>;
  exact?: boolean;
}

const TRACK_META: { id: SidebarTrack; label: string; href: string }[] = [
  { id: "epoch", label: "Epoch", href: "/dashboard" },
  { id: "ioai", label: "IOAI", href: "/ioai" },
  { id: "ms-dsfb", label: "MS-DSFB", href: "/ms-dsfb" },
];

const TRACK_MENUS: Record<SidebarTrack, SidebarNavItem[]> = {
  epoch: [
    { id: "home", href: "/", label: "Beranda", aliases: [], Icon: HomeMark, exact: true },
    { id: "dashboard", href: "/dashboard", label: "Ringkasan Belajar", aliases: [], Icon: StreakMark },
    {
      id: "kurikulum",
      href: "/kurikulum",
      label: "Kurikulum Utama",
      aliases: ["/curriculum", "/learn", "/epoch/"],
      Icon: BookMark,
    },
    { id: "roadmap", href: "/roadmap", label: "Peta Belajar AI", aliases: [], Icon: RoadmapMark },
    { id: "labs", href: "/labs", label: "Lab Visual AI", aliases: ["/lab"], Icon: LabMark },
    {
      id: "arena",
      href: "/arena",
      label: "Arena Latihan",
      aliases: ["/problems", "/exam"],
      Icon: ArenaMark,
    },
    { id: "useful-links", href: "/useful-links", label: "Useful Links", aliases: [], Icon: LinkMark },
  ],
  ioai: [
    { id: "ioai-home", href: "/ioai", label: "Ringkasan Jalur IOAI", aliases: [], Icon: IoaiMark, exact: true },
    {
      id: "ioai-modul",
      href: "/ioai/modul/modul-1/00-pengantar",
      label: "Modul 1–5 IA TOKI",
      aliases: ["/ioai/modul/"],
      Icon: BookMark,
    },
    { id: "ioai-silabus", href: "/ioai/silabus", label: "Tracker Silabus 2027", aliases: [], Icon: StreakMark },
    { id: "ioai-roadmap", href: "/roadmap", label: "Peta Belajar IOAI", aliases: [], Icon: RoadmapMark },
    {
      id: "ioai-arsip",
      href: "/arena/ioai",
      label: "Arsip Soal EKKA/IOAI",
      aliases: ["/ioai/arsip-soal"],
      Icon: ArenaMark,
    },
  ],
  "ms-dsfb": [
    { id: "ms-home", href: "/ms-dsfb", label: "Ringkasan 10 Minggu", aliases: [], Icon: DatabaseMark, exact: true },
    { id: "ms-roadmap", href: "/ms-dsfb/roadmap", label: "Roadmap MS-DSFB", aliases: [], Icon: RoadmapMark },
    {
      id: "ms-lessons",
      href: "/ms-dsfb/lesson/01-defining-data-science",
      label: "Materi & Dokumentasi",
      aliases: ["/ms-dsfb/lesson/"],
      Icon: BookMark,
    },
    { id: "ms-examples", href: "/ms-dsfb/examples", label: "Contoh Pemula", aliases: [], Icon: LabMark },
    { id: "ms-notebooks", href: "/ms-dsfb/notebooks", label: "Koleksi Notebook", aliases: [], Icon: NotebookMark },
  ],
};

function detectTrack(pathname: string): SidebarTrack {
  if (pathname.startsWith("/ioai") || pathname.startsWith("/arena/ioai")) return "ioai";
  if (pathname.startsWith("/ms-dsfb")) return "ms-dsfb";
  return "epoch";
}

export const SideNavbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { dict, locale } = useTranslation();

  const completedModules = useEpochStore((s) => s.completedModules);
  const solvedProblems = useEpochStore((s) => s.solvedProblems);
  const isMobileMenuOpen = useEpochStore((s) => s.isSidebarOpen);
  const setMobileMenuOpen = useEpochStore((s) => s.setSidebarOpen);
  const openGlossary = useEpochStore((s) => s.openGlossary);
  const activeExamSession = useEpochStore((s) => s.activeExamSession);

  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(true);
  const [companionOnline, setCompanionOnline] = useState(false);

  const activeTrack = detectTrack(pathname);
  const isExpanded = isPinned || isHovered;
  const completedCount = EPOCH_MODULES.filter((m) => completedModules.includes(m.slug)).length;
  const solvedCount = Object.keys(solvedProblems).length;
  const progressPct = Math.round((completedCount / EPOCH_MODULES.length) * 100);

  const isStrictExam =
    Boolean(activeExamSession) &&
    activeExamSession?.strictMode === true &&
    !activeExamSession.submitted;

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname, setMobileMenuOpen]);

  useEffect(() => {
    let mounted = true;
    const probe = async () => {
      const h = await probeCompanionHealth(getSavedCompanionToken());
      if (mounted) setCompanionOnline(Boolean(h.reachable));
    };
    void probe();
    const id = window.setInterval(() => void probe(), 15000);
    return () => {
      mounted = false;
      window.clearInterval(id);
    };
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isMobileMenuOpen, setMobileMenuOpen]);

  const handleExamGuard = (e: React.MouseEvent, href: string) => {
    if (isStrictExam && !href.startsWith("/exam") && !href.startsWith("/arena")) {
      const ok = window.confirm(dict.exam.leaveWarning);
      if (!ok) {
        e.preventDefault();
      }
    }
  };

  const isRouteActive = (item: SidebarNavItem): boolean => {
    if (item.exact) return pathname === item.href;
    if (pathname === item.href || pathname.startsWith(`${item.href}/`)) return true;
    return item.aliases.some((alias) => pathname === alias || pathname.startsWith(alias));
  };

  const isUniversalActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const renderSidebarBody = (expanded: boolean, isMobileDrawer: boolean) => {
    const navItems = TRACK_MENUS[activeTrack];
    return (
      <div className="flex h-full flex-col justify-between overflow-x-hidden">
        <div className="flex flex-col overflow-x-hidden">
          {/* Brand Header Row */}
          <div className="flex h-12 items-center justify-between border-b border-subtle px-2.5 overflow-hidden">
            <Link
              href="/"
              onClick={(e) => {
                e.stopPropagation();
                handleExamGuard(e, "/");
              }}
              title={dict.brand.wordmark}
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[10px] px-1 py-1 text-ink no-underline hover:text-accent-ink"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-accent-border bg-elevated font-serif text-[18px] leading-none text-accent-ink">
                e
              </div>
              <AnimatePresence initial={false}>
                {expanded && (
                  <motion.div
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -6 }}
                    transition={{ duration: 0.16 }}
                    className="min-w-0 whitespace-nowrap"
                  >
                    <span className="font-serif text-[20px] font-normal tracking-tight text-ink">
                      {dict.brand.wordmark}
                    </span>
                    <span className="ml-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                      Studio
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </Link>

            {isMobileDrawer ? (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation"
                className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-[10px] text-ink-muted hover:bg-elevated hover:text-ink"
              >
                <CloseMark className="h-4 w-4" />
              </button>
            ) : (
              expanded && (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  transition={SPRING_CRISP}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsPinned((prev) => !prev);
                    if (isPinned) setIsHovered(false);
                  }}
                  aria-label={isPinned ? "Collapse sidebar" : "Pin sidebar"}
                  title={isPinned ? "Collapse sidebar" : "Pin sidebar"}
                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] transition-colors ${
                    isPinned
                      ? "text-accent-ink bg-elevated"
                      : "text-ink-muted hover:bg-elevated hover:text-ink"
                  }`}
                >
                  <PinMark className="h-3.5 w-3.5" />
                </motion.button>
              )
            )}
          </div>

          {/* 3-Track Switcher */}
          {expanded && (
            <div className="px-2.5 pt-2.5">
              <div
                role="tablist"
                aria-label="Pilih Track Kurikulum"
                className="grid grid-cols-3 gap-0.5 rounded-[12px] p-1"
                style={{
                  border: "1px solid rgba(47, 91, 79, 0.14)",
                  backgroundColor: "var(--bg-canvas, #FAF7F2)",
                }}
              >
                {TRACK_META.map((trk) => {
                  const isActive = activeTrack === trk.id;
                  return (
                    <button
                      key={trk.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => router.push(trk.href)}
                      className="min-h-[30px] rounded-[9px] px-1 text-[11px] font-medium transition-colors whitespace-nowrap"
                      style={{
                        backgroundColor: isActive ? "rgba(192, 81, 47, 0.08)" : "transparent",
                        color: isActive ? "#C0512F" : "#8A817A",
                      }}
                    >
                      {trk.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Active Track Navigation Items */}
          <nav aria-label="Main vertical navigation" className="space-y-1 p-2">
            {expanded && (
              <p className="px-2.5 pb-1 pt-1 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                {activeTrack === "epoch"
                  ? "Jalur Epoch"
                  : activeTrack === "ioai"
                  ? "Jalur IOAI 2027"
                  : "Microsoft DS"}
              </p>
            )}
            {navItems.map((item) => {
              const active = isRouteActive(item);
              const Icon = item.Icon;

              return (
                <motion.div
                  key={item.id}
                  whileHover={{ x: expanded ? 2 : 0 }}
                  whileTap={{ scale: 0.98 }}
                  transition={SPRING_CRISP}
                  className="relative"
                >
                  {active && (
                    <motion.div
                      layoutId={isMobileDrawer ? "mobile-side-pill" : "side-nav-active-pill"}
                      transition={SPRING_CRISP}
                      className="pointer-events-none absolute inset-0 rounded-[10px] border border-accent-border bg-elevated"
                    />
                  )}
                  {active && (
                    <motion.span
                      layoutId={isMobileDrawer ? "mobile-side-bar" : "side-nav-active-bar"}
                      transition={SPRING_CRISP}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-accent z-20"
                    />
                  )}
                  <Link
                    href={item.href}
                    title={!expanded ? item.label : undefined}
                    onClick={(e) => handleExamGuard(e, item.href)}
                    className={`relative z-10 flex min-h-[38px] items-center gap-3 rounded-[10px] px-2.5 py-2 text-[13px] no-underline transition-colors ${
                      active
                        ? "font-medium text-ink"
                        : "text-ink-secondary hover:bg-elevated/60 hover:text-ink"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        active ? "text-accent-ink" : "text-ink-muted"
                      }`}
                    />
                    {expanded && <span className="truncate whitespace-nowrap">{item.label}</span>}
                  </Link>
                </motion.div>
              );
            })}
          </nav>
        </div>

        {/* Universal Workspace Menu + Study Progress */}
        <div
          className="p-2 space-y-2 overflow-hidden"
          style={{ borderTop: "1px solid rgba(47, 91, 79, 0.08)" }}
        >
          <div className="space-y-0.5">
            {expanded && (
              <p className="px-2.5 pb-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                Ruang Kerja
              </p>
            )}
            <Link
              href="/notebooks"
              title={!expanded ? "My Notebooks" : undefined}
              onClick={(e) => handleExamGuard(e, "/notebooks")}
              className={`flex min-h-[36px] items-center gap-3 rounded-[10px] px-2.5 py-1.5 text-[13px] no-underline transition-colors ${
                isUniversalActive("/notebooks")
                  ? "bg-elevated font-medium text-accent-ink"
                  : "text-ink-secondary hover:bg-elevated/60 hover:text-ink"
              }`}
            >
              <NotebookMark className="h-4 w-4 shrink-0" />
              {expanded && <span className="truncate whitespace-nowrap">My Notebooks</span>}
            </Link>

            <Link
              href="/companion"
              title={!expanded ? "Companion Engine" : undefined}
              onClick={(e) => handleExamGuard(e, "/companion")}
              className={`flex min-h-[36px] items-center justify-between gap-2 rounded-[10px] px-2.5 py-1.5 text-[13px] no-underline transition-colors ${
                isUniversalActive("/companion")
                  ? "bg-elevated font-medium text-ink"
                  : "text-ink-secondary hover:bg-elevated/60 hover:text-ink"
              }`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <SettingsMark className="h-4 w-4 shrink-0" />
                {expanded && <span className="truncate whitespace-nowrap">Companion Engine</span>}
              </span>
              <span
                aria-label={companionOnline ? "Companion terhubung" : "Companion luring"}
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: companionOnline ? "#2F5B4F" : "#8A817A" }}
              />
            </Link>

            <Link
              href="/profile"
              title={!expanded ? "Profil & Portofolio" : undefined}
              onClick={(e) => handleExamGuard(e, "/profile")}
              className={`flex min-h-[36px] items-center gap-3 rounded-[10px] px-2.5 py-1.5 text-[13px] no-underline transition-colors ${
                isUniversalActive("/profile")
                  ? "bg-elevated font-medium text-ink"
                  : "text-ink-secondary hover:bg-elevated/60 hover:text-ink"
              }`}
            >
              <HomeMark className="h-4 w-4 shrink-0" />
              {expanded && <span className="truncate whitespace-nowrap">Profil &amp; Portofolio</span>}
            </Link>
          </div>

          {expanded ? (
            <div className="rounded-[12px] border border-subtle bg-canvas p-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="epoch-meta-tag text-ink-muted">
                  {locale === "id" ? "Progres Modul" : "Modules"}
                </span>
                <span className="font-serif-num text-[14px] text-ink">
                  {completedCount}/{EPOCH_MODULES.length}
                </span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-elevated">
                <motion.div
                  className="h-full bg-accent"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={SPRING_CRISP}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-ink-muted">
                <span>{solvedCount} {locale === "id" ? "soal" : "solved"}</span>
                <button
                  type="button"
                  onClick={() => openGlossary(null)}
                  className="font-mono text-[10px] text-forest-ink hover:underline"
                >
                  {dict.tools.glossaryTitle}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5">
              <span
                title={`${completedCount}/${EPOCH_MODULES.length} modules`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-subtle bg-canvas font-serif-num text-[12px] text-ink"
              >
                {completedCount}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <motion.aside
        aria-label="Primary vertical sidebar"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={(e) => {
          const target = e.target as HTMLElement;
          if (target.closest("button") || target.closest("a")) return;
          setIsPinned(true);
        }}
        initial={false}
        animate={{ width: isExpanded ? 244 : 58 }}
        transition={SPRING_CRISP}
        className="hidden md:flex h-screen self-start sticky top-0 z-40 shrink-0 flex-col border-r border-subtle bg-surface select-none overflow-hidden"
      >
        {renderSidebarBody(isExpanded, false)}
      </motion.aside>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <motion.div
              {...MODAL_BACKDROP}
              className="fixed inset-0 bg-black/55"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              {...DRAWER_LEFT}
              aria-label="Mobile vertical navigation"
              className="relative z-10 flex h-full w-[264px] max-w-[84vw] flex-col border-r border-subtle bg-surface shadow-raised"
            >
              {renderSidebarBody(true, true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
