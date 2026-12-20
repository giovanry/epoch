"use client";

import { useEffect, useRef } from "react";
import { useEpochStore } from "@/store/useEpochStore";
import { pushMergedProgressToCloud, syncCloudBidirectional } from "@/lib/cloudSync";

/** Keeps signed-in user progress automatically synchronized between local store and Neon Postgres. */
export const CloudSyncManager: React.FC = () => {
  const hasHydrated = useEpochStore((s) => s.hasHydrated);
  const cloudAuthenticated = useEpochStore((s) => s.cloudAuthenticated);
  const completedModules = useEpochStore((s) => s.completedModules);
  const inProgressModules = useEpochStore((s) => s.inProgressModules);
  const completedNotebooks = useEpochStore((s) => s.completedNotebooks);
  const solvedProblems = useEpochStore((s) => s.solvedProblems);
  const experimentRuns = useEpochStore((s) => s.experimentRuns);

  const debounceRef = useRef<number | null>(null);
  const lastFingerprintRef = useRef<string>("");

  useEffect(() => {
    if (!hasHydrated) return;
    void syncCloudBidirectional();

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        void syncCloudBidirectional();
      }
    };
    window.addEventListener("focus", onVisibilityOrFocus);
    document.addEventListener("visibilitychange", onVisibilityOrFocus);
    return () => {
      window.removeEventListener("focus", onVisibilityOrFocus);
      document.removeEventListener("visibilitychange", onVisibilityOrFocus);
    };
  }, [hasHydrated]);

  useEffect(() => {
    if (!hasHydrated || !cloudAuthenticated) return;
    const fingerprint = JSON.stringify({
      m: completedModules,
      i: inProgressModules,
      n: completedNotebooks,
      p: Object.keys(solvedProblems).sort(),
      e: experimentRuns.length,
    });
    if (fingerprint === lastFingerprintRef.current) return;
    lastFingerprintRef.current = fingerprint;

    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      void pushMergedProgressToCloud();
    }, 1200);

    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [
    hasHydrated,
    cloudAuthenticated,
    completedModules,
    inProgressModules,
    completedNotebooks,
    solvedProblems,
    experimentRuns.length,
  ]);

  useEffect(() => {
    if (!hasHydrated || !cloudAuthenticated) return;
    const onIoaiChange = () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
      debounceRef.current = window.setTimeout(() => {
        void pushMergedProgressToCloud();
      }, 1200);
    };
    window.addEventListener("epoch-ioai-progress-updated", onIoaiChange);
    window.addEventListener("epoch-ms-dsfb-progress-updated", onIoaiChange);
    return () => {
      window.removeEventListener("epoch-ioai-progress-updated", onIoaiChange);
      window.removeEventListener("epoch-ms-dsfb-progress-updated", onIoaiChange);
    };
  }, [hasHydrated, cloudAuthenticated]);

  return null;
};
