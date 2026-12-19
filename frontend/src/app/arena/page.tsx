"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ArenaWorkspace } from "@/components/arena/ArenaWorkspace";

function ArenaInner() {
  const searchParams = useSearchParams();
  const rawTab = searchParams.get("tab");
  const problemId = searchParams.get("id");
  const initialTab =
    rawTab === "queue" ? "queue" : rawTab === "exam" ? "exam" : "bank";
  return <ArenaWorkspace initialTab={initialTab} initialProblemId={problemId} />;
}

export default function ArenaPage() {
  return (
    <Suspense fallback={<div className="p-8 text-[14px] text-ink-muted">Loading arena...</div>}>
      <ArenaInner />
    </Suspense>
  );
}
