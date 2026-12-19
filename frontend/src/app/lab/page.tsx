"use client";

import React, { Suspense } from "react";
import { LabWorkspace } from "@/components/lab/LabWorkspace";

export default function LabPage() {
  return (
    <Suspense fallback={<div className="p-8 text-[14px] text-ink-muted">Loading lab...</div>}>
      <LabWorkspace defaultTab="notebook" />
    </Suspense>
  );
}
