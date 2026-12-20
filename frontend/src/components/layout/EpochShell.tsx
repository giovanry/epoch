"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MotionConfig, motion } from "framer-motion";
import { useEpochStore } from "@/store/useEpochStore";
import { SideNavbar } from "@/components/layout/SideNavbar";
import { TopHeader } from "@/components/layout/TopHeader";
import { CloudSyncManager } from "@/components/layout/CloudSyncManager";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { GlossaryDrawer } from "@/components/tools/GlossaryDrawer";
import { LabNotesDrawer } from "@/components/tools/LabNotesDrawer";
import { SmartDropzoneModal } from "@/components/tools/SmartDropzone";
import { SocraticAssistant } from "@/components/tools/SocraticAssistant";
import { EPOCH_MODULES } from "@/data/curriculum";
import { PAGE_TRANSITION } from "@/lib/motion";

interface EpochShellProps {
  children: React.ReactNode;
}

export const EpochShell: React.FC<EpochShellProps> = ({ children }) => {
  const pathname = usePathname();
  const runStartupMigration = useEpochStore((s) => s.runStartupMigration);
  const setCommandPaletteOpen = useEpochStore((s) => s.setCommandPaletteOpen);
  const isCommandPaletteOpen = useEpochStore((s) => s.isCommandPaletteOpen);
  const isLabNotesOpen = useEpochStore((s) => s.isLabNotesOpen);
  const openLabNotes = useEpochStore((s) => s.openLabNotes);
  const closeLabNotes = useEpochStore((s) => s.closeLabNotes);
  const isAssistantOpen = useEpochStore((s) => s.isAssistantOpen);
  const setAssistantOpen = useEpochStore((s) => s.setAssistantOpen);
  const activeExamSession = useEpochStore((s) => s.activeExamSession);

  useEffect(() => {
    runStartupMigration();
  }, [runStartupMigration]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen(!isCommandPaletteOpen);
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key === ".") {
        e.preventDefault();
        if (isLabNotesOpen) {
          closeLabNotes();
        } else {
          const slug = pathname.startsWith("/epoch/")
            ? pathname.split("/epoch/")[1]?.split("/")[0] || EPOCH_MODULES[0].slug
            : EPOCH_MODULES[0].slug;
          openLabNotes(slug);
        }
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key === "/") {
        const isStrict =
          Boolean(activeExamSession) &&
          activeExamSession?.strictMode === true &&
          !activeExamSession.submitted;
        if (isStrict) return;
        e.preventDefault();
        setAssistantOpen(!isAssistantOpen);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    pathname,
    isCommandPaletteOpen,
    isLabNotesOpen,
    isAssistantOpen,
    activeExamSession,
    setCommandPaletteOpen,
    openLabNotes,
    closeLabNotes,
    setAssistantOpen,
  ]);

  const isLandingPage = pathname === "/";
  const isNotebookEditorPage = pathname.startsWith("/notebooks/") && pathname !== "/notebooks";
  const isFullscreenViewport = isLandingPage || isNotebookEditorPage;

  return (
    <MotionConfig reducedMotion="user">
      <CloudSyncManager />
      {isFullscreenViewport ? (
        <div className="min-h-screen w-full overflow-x-clip bg-canvas text-ink">
          <motion.div
            key={pathname}
            initial={PAGE_TRANSITION.initial}
            animate={PAGE_TRANSITION.animate}
            transition={PAGE_TRANSITION.transition}
            className="w-full min-w-0"
          >
            {children}
          </motion.div>
          <CommandPalette />
        </div>
      ) : (
        <div className="flex min-h-screen w-full overflow-x-clip flex-row bg-canvas text-ink">
          <SideNavbar />

          <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
            <TopHeader />
            <main className="flex-1 min-w-0 pb-24">
              <motion.div
                key={pathname}
                initial={PAGE_TRANSITION.initial}
                animate={PAGE_TRANSITION.animate}
                transition={PAGE_TRANSITION.transition}
                className="w-full min-w-0"
              >
                {children}
              </motion.div>
              <footer className="mt-12 border-t border-subtle px-6 py-4 text-[12px] text-ink-muted">
                <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3">
                  <span>Epoch BYOC AI &amp; Data Science Lab</span>
                  <nav aria-label="Footer links" className="flex flex-wrap items-center gap-4">
                    <Link href="/" className="text-ink-secondary no-underline hover:text-ink">
                      Landing
                    </Link>
                    <Link href="/companion" className="text-ink-secondary no-underline hover:text-ink">
                      Companion App
                    </Link>
                    <Link href="/profile" className="text-ink-secondary no-underline hover:text-ink">
                      Profil
                    </Link>
                    <Link href="/privacy" className="text-ink-secondary no-underline hover:text-ink">
                      Privacy Policy
                    </Link>
                    <Link href="/terms" className="text-ink-secondary no-underline hover:text-ink">
                      Terms of Service
                    </Link>
                  </nav>
                </div>
              </footer>
            </main>
          </div>

          <CommandPalette />
          <GlossaryDrawer />
          <LabNotesDrawer />
          <SmartDropzoneModal />
          <SocraticAssistant />
        </div>
      )}
    </MotionConfig>
  );
};
