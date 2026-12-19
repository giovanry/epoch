"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { KurikulumWorkspace } from "@/components/reading/KurikulumWorkspace";

function KurikulumInner() {
  const searchParams = useSearchParams();
  const initialModuleSlug = searchParams.get("module");
  return <KurikulumWorkspace initialModuleSlug={initialModuleSlug} />;
}

export default function KurikulumPage() {
  return (
    <Suspense fallback={<div className="p-8 text-[14px] text-ink-muted">Loading...</div>}>
      <KurikulumInner />
    </Suspense>
  );
}
