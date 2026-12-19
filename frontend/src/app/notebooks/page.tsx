"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { NotebooksHub } from "@/components/notebooks/NotebooksHub";

function NotebooksInner() {
  const searchParams = useSearchParams();
  const openId = searchParams.get("open");
  return <NotebooksHub initialOpenNotebookId={openId} />;
}

export default function NotebooksPage() {
  return (
    <Suspense fallback={<div className="p-8 text-[14px] text-ink-muted">Loading...</div>}>
      <NotebooksInner />
    </Suspense>
  );
}
