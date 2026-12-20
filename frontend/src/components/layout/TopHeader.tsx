"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useEpochStore } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import { KernelHealthBadge } from "@/components/lab/KernelHealthBadge";
import { FocusTimer } from "@/components/layout/FocusTimer";
import { MenuMark, SearchMark, ThemeMark } from "@/lib/icons";
import { SPRING_CRISP } from "@/lib/motion";

function formatCountdown(endsAtIso: string): string {
  const remainingSec = Math.max(0, Math.floor((new Date(endsAtIso).getTime() - Date.now()) / 1000));
  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export const TopHeader: React.FC = () => {
  const pathname = usePathname();
  const { dict, locale } = useTranslation();
  const theme = useEpochStore((s) => s.theme);
  const toggleTheme = useEpochStore((s) => s.toggleTheme);
  const toggleLocale = useEpochStore((s) => s.toggleLocale);
  const isSidebarOpen = useEpochStore((s) => s.isSidebarOpen);
  const setSidebarOpen = useEpochStore((s) => s.setSidebarOpen);
  const setCommandPaletteOpen = useEpochStore((s) => s.setCommandPaletteOpen);
  const activeExamSession = useEpochStore((s) => s.activeExamSession);
  const cloudAuthenticated = useEpochStore((s) => s.cloudAuthenticated);
  const cloudSyncState = useEpochStore((s) => s.cloudSyncState);
  const cloudUser = useEpochStore((s) => s.cloudUser);

  const [countdownText, setCountdownText] = useState<string | null>(null);

  const isStrictExam =
    Boolean(activeExamSession) &&
    activeExamSession?.strictMode === true &&
    !activeExamSession.submitted;

  useEffect(() => {
    if (!activeExamSession || activeExamSession.submitted) {
      setCountdownText(null);
      return;
    }
    setCountdownText(formatCountdown(activeExamSession.endsAt));
    const timer = window.setInterval(() => {
      setCountdownText(formatCountdown(activeExamSession.endsAt));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeExamSession]);

  const routeTitles: { prefix: string; label: string }[] = [
    { prefix: "/dashboard", label: dict.nav.dashboard },
    { prefix: "/kurikulum", label: dict.nav.curriculum },
    { prefix: "/curriculum", label: dict.nav.curriculum },
    { prefix: "/learn", label: dict.nav.curriculum },
    { prefix: "/epoch/", label: dict.nav.curriculum },
    { prefix: "/notebooks", label: dict.nav.notebooks },
    { prefix: "/useful-links", label: dict.nav.usefulLinks },
    { prefix: "/datasets", label: dict.nav.datasets },
    { prefix: "/roadmap", label: dict.nav.roadmap },
    { prefix: "/ioai/silabus", label: "Silabus IOAI 2027" },
    { prefix: "/ioai", label: dict.nav.ioai },
    { prefix: "/arena/ioai", label: "Arsip Soal EKKA & IOAI" },
    { prefix: "/labs", label: dict.nav.labs },
    { prefix: "/lab", label: dict.nav.labs },
    { prefix: "/arena", label: dict.nav.arena },
    { prefix: "/problems", label: dict.nav.problems },
    { prefix: "/exam", label: dict.nav.exam },
    { prefix: "/toolbox", label: dict.nav.toolbox },
    { prefix: "/experiments", label: dict.nav.toolbox },
    { prefix: "/settings", label: dict.nav.settings },
    { prefix: "/companion", label: "Companion App" },
    { prefix: "/profile", label: "Profil & Akun" },
    { prefix: "/u/", label: "Portofolio Publik" },
    { prefix: "/privacy", label: "Privacy Policy" },
    { prefix: "/terms", label: "Terms of Service" },
  ];

  const currentTitle =
    pathname === "/studio"
      ? `${dict.brand.wordmark} studio`
      : routeTitles.find((r) => pathname.startsWith(r.prefix))?.label ?? dict.brand.wordmark;

  const handleExamNavGuard = (e: React.MouseEvent, targetHref: string) => {
    if (isStrictExam && !targetHref.startsWith("/exam") && !targetHref.startsWith("/arena")) {
      const confirmed = window.confirm(dict.exam.leaveWarning);
      if (!confirmed) {
        e.preventDefault();
      }
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-subtle bg-canvas/95">
      <div className="flex h-12 items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Mobile drawer trigger + contextual route title & Studio pill */}
        <div className="flex min-w-0 items-center gap-2.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={SPRING_CRISP}
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            aria-label={dict.nav.menu}
            aria-expanded={isSidebarOpen}
            className="inline-flex md:hidden min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-[10px] border border-subtle bg-surface text-ink hover:border-ink-muted"
          >
            <MenuMark className="h-4 w-4" />
          </motion.button>

          <span className="truncate text-[14px] font-medium text-ink">
            {currentTitle}
          </span>

          {pathname !== "/studio" && (
            <Link
              href="/studio"
              onClick={(e) => handleExamNavGuard(e, "/studio")}
              className="hidden sm:inline-flex whitespace-nowrap rounded-[8px] border border-subtle bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-secondary no-underline hover:border-accent-border hover:text-ink"
            >
              Studio
            </Link>
          )}
        </div>

        {/* Right: Focus timer, Kernel Diagnostics, Search, Theme, Language */}
        <div className="flex shrink-0 items-center gap-2">
          {countdownText && (
            <Link
              href="/exam"
              className="whitespace-nowrap rounded-[10px] border border-accent-border bg-surface px-2.5 py-1 font-serif-num text-[14px] text-accent-ink"
            >
              {countdownText}
            </Link>
          )}

          <FocusTimer />

          <div className="hidden sm:block">
            <KernelHealthBadge />
          </div>

          <Link
            href="/profile"
            onClick={(e) => handleExamNavGuard(e, "/profile")}
            title={
              cloudAuthenticated
                ? `Cloud Sync: ${cloudSyncState} (${cloudUser?.email || "Google"})`
                : "Hubungkan Google SSO untuk sinkronisasi cloud"
            }
            className={`hidden md:inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-[10px] border px-2.5 py-1 text-[11px] font-medium no-underline whitespace-nowrap ${
              cloudAuthenticated
                ? "border-subtle bg-surface text-forest-ink hover:border-accent-border"
                : "border-subtle bg-surface text-ink-secondary hover:border-ink-muted hover:text-ink"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                cloudAuthenticated
                  ? cloudSyncState === "syncing"
                    ? "bg-accent"
                    : "bg-forest"
                  : "bg-ink-muted"
              }`}
              aria-hidden="true"
            />
            <span>
              {cloudAuthenticated
                ? cloudSyncState === "syncing"
                  ? "Syncing..."
                  : "Cloud Synced"
                : "Masuk SSO"}
            </span>
          </Link>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            transition={SPRING_CRISP}
            onClick={() => setCommandPaletteOpen(true)}
            aria-label={dict.nav.searchHint}
            className="hidden md:inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-[10px] border border-subtle bg-surface px-2.5 py-1 text-[12px] text-ink-secondary hover:border-ink-muted hover:text-ink whitespace-nowrap"
          >
            <SearchMark className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden xl:inline">{dict.nav.searchHint}</span>
            <kbd className="rounded-[6px] border border-subtle px-1.5 py-0.5 text-[10px] text-ink-muted">
              Ctrl+K
            </kbd>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            transition={SPRING_CRISP}
            onClick={toggleTheme}
            aria-label={theme === "dark" ? dict.settings.lightMode : dict.settings.darkDefault}
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[10px] border border-subtle bg-surface text-ink-secondary hover:border-ink-muted hover:text-ink"
          >
            <ThemeMark mode={theme} className="h-4 w-4" />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={SPRING_CRISP}
            onClick={toggleLocale}
            aria-label="Switch interface language"
            className="inline-flex min-h-[36px] items-center justify-center rounded-[10px] border border-subtle bg-surface px-2.5 font-mono text-[11px] font-medium uppercase text-ink-secondary hover:border-ink-muted hover:text-ink"
          >
            {locale}
          </motion.button>
        </div>
      </div>
    </header>
  );
};
