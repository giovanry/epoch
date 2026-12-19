"use client";

import React, { Suspense } from "react";
import { LabWorkspace } from "@/components/lab/LabWorkspace";

export default function LabsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-[14px] text-ink-muted">Loading simulators...</div>}>
      <LabWorkspace defaultTab="simulators" />
    </Suspense>
  );
}
