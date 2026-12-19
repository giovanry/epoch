"use client";

import React from "react";
import { SmartDropzonePanel } from "@/components/tools/SmartDropzone";
import { useTranslation } from "@/lib/i18n";

export default function ImportPage() {
  const { dict } = useTranslation();

  return (
    <div className="mx-auto max-w-[820px] px-4 py-10 sm:px-6 space-y-6">
      <header className="border-b border-subtle pb-5 space-y-2">
        <p className="epoch-meta-tag text-forest-ink">Portable Archives</p>
        <h1 className="text-[34px] font-normal">{dict.tools.dropzoneTitle}</h1>
        <p className="text-[15px] text-ink-secondary">{dict.tools.dropzoneHint}</p>
      </header>
      <div className="epoch-card">
        <SmartDropzonePanel />
      </div>
    </div>
  );
}
