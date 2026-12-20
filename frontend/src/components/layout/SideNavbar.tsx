"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEpochStore } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import { EPOCH_MODULES } from "@/data/curriculum";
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
  ToolboxMark,
} from "@/lib/icons";
import { DRAWER_LEFT, MODAL_BACKDROP, SPRING_CRISP } from "@/lib/motion";

interface SidebarNavItem {
  id: string;
  href: string;
  labelKey:
    | "dashboard"
    | "curriculum"
    | "notebooks"
    | "usefulLinks"
    | "datasets"
    | "roadmap"
    | "ioai"
    | "labs"
    | "arena"
    | "toolbox"
    | "settings";
  aliases: string[];
  Icon: React.FC<{ className?: string }>;
}

const SIDEBAR_ITEMS: SidebarNavItem[] = [
  { id: "dashboard", href: "/dashboard", labelKey: "dashboard", aliases: [], Icon: HomeMark },
  {
    id: "kurikulum",
    href: "/kurikulum",
    labelKey: "curriculum",
    aliases: ["/curriculum", "/learn", "/epoch/"],
    Icon: BookMark,
  },
  { id: "notebooks", href: "/notebooks", labelKey: "notebooks", aliases: [], Icon: NotebookMark },
  { id: "useful-links", href: "/useful-links", labelKey: "usefulLinks", aliases: [], Icon: LinkMark },
  { id: "datasets", href: "/datasets", labelKey: "datasets", aliases: [], Icon: DatabaseMark },
  { id: "roadmap", href: "/roadmap", labelKey: "roadmap", aliases: [], Icon: RoadmapMark },
  { id: "ioai", href: "/ioai", labelKey: "ioai", aliases: ["/ioai/", "/arena/ioai"], Icon: IoaiMark },
  { id: "labs", href: "/labs", labelKey: "labs", aliases: ["/lab"], Icon: LabMark },
  {
    id: "arena",
    href: "/arena",
    labelKey: "arena",
    aliases: ["/problems", "/exam"],
    Icon: ArenaMark,
  },
  { id: "toolbox", href: "/toolbox", labelKey: "toolbox", aliases: ["/experiments"], Icon: ToolboxMark },
  { id: "settings", href: "/settings", labelKey: "settings", aliases: [], Icon: SettingsMark },
];

export const SideNavbar: React.FC = () => {
  const pathname = usePathname();
  const { dict, locale } = useTranslation();

  const completedModules = useEpochStore((s) => s.completedModules);
  const solvedProblems = useEpochStore((s) => s.solvedProblems);
  const isMobileMenuOpen = useEpochStore((s) => s.isSidebarOpen);
  const setMobileMenuOpen = useEpochStore((s) => s.setSidebarOpen);
  const openGlossary = useEpochStore((s) => s.openGlossary);
  const openLabNotes = useEpochStore((s) => s.openLabNotes);
  const activeExamSession = useEpochStore((s) => s.activeExamSession);

  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(true);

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
    if (pathname === item.href || pathname.startsWith(`${item.href}/`)) return true;
    return item.aliases.some(
      (alias) => pathname === alias || pathname.startsWith(alias)
    );
  };

  const renderSidebarBody = (expanded: boolean, isMobileDrawer: boolean) => (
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

        {/* 9 Core Navigation Items */}
        <nav aria-label="Main vertical navigation" className="space-y-1 p-2">
          {SIDEBAR_ITEMS.map((item) => {
            const active = isRouteActive(item);
            const label = dict.nav[item.labelKey];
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
                  title={!expanded ? label : undefined}
                  onClick={(e) => handleExamGuard(e, item.href)}
                  className={`relative z-10 flex min-h-[40px] items-center gap-3 rounded-[10px] px-2.5 py-2 text-[13px] no-underline transition-colors ${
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
                  {expanded && (
                    <span className="truncate whitespace-nowrap">{label}</span>
                  )}
                </Link>
              </motion.div>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Bottom Study Metrics & Quick Drawers */}
      <div className="border-t border-subtle p-2.5 space-y-2.5 overflow-hidden">
        {expanded ? (
          <>
            <div className="rounded-[12px] border border-subtle bg-canvas p-2.5 space-y-2">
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
                <span className="inline-flex items-center gap-1 text-forest-ink font-medium">
                  <StreakMark className="h-3.5 w-3.5" />
                  {solvedCount} {locale === "id" ? "soal selesai" : "solved"}
                </span>
                <span className="font-mono">{progressPct}%</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => openGlossary(null)}
                className="min-h-[34px] rounded-[8px] border border-subtle bg-canvas px-2 py-1 text-[11px] font-medium text-ink-secondary hover:border-accent-border hover:text-ink"
              >
                {dict.tools.glossaryTitle}
              </button>
              <button
                type="button"
                onClick={() => openLabNotes(EPOCH_MODULES[0].slug)}
                className="min-h-[34px] rounded-[8px] border border-subtle bg-canvas px-2 py-1 text-[11px] font-medium text-ink-secondary hover:border-accent-border hover:text-ink"
              >
                {locale === "id" ? "Catatan" : "Notes"}
              </button>
              <Link
                href="/companion"
                onClick={(e) => handleExamGuard(e, "/companion")}
                className="flex min-h-[34px] items-center justify-center rounded-[8px] border border-subtle bg-canvas px-2 py-1 text-[11px] font-medium text-ink-secondary no-underline hover:border-forest-ink hover:text-ink"
              >
                Companion
              </Link>
              <Link
                href="/profile"
                onClick={(e) => handleExamGuard(e, "/profile")}
                className="flex min-h-[34px] items-center justify-center rounded-[8px] border border-subtle bg-canvas px-2 py-1 text-[11px] font-medium text-ink-secondary no-underline hover:border-accent-border hover:text-ink"
              >
                {locale === "id" ? "Profil" : "Profile"}
              </Link>
            </div>
          </>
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

  return (
    <>
      {/* Desktop persistent vertical sidebar (collapses/expands smoothly) */}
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
        animate={{ width: isExpanded ? 232 : 58 }}
        transition={SPRING_CRISP}
        className="hidden md:flex h-screen self-start sticky top-0 z-40 shrink-0 flex-col border-r border-subtle bg-surface select-none overflow-hidden"
      >
        {renderSidebarBody(isExpanded, false)}
      </motion.aside>

      {/* Mobile slide-out vertical sidebar drawer */}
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
              className="relative z-10 flex h-full w-[256px] max-w-[82vw] flex-col border-r border-subtle bg-surface shadow-raised"
            >
              {renderSidebarBody(true, true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
