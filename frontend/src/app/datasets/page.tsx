"use client";

import React from "react";
import { useTranslation } from "@/lib/i18n";
import { DatasetInspector } from "@/components/lab/DatasetInspector";
import { HyperparamSandbox } from "@/components/lab/HyperparamSandbox";
import { SmartDropzonePanel } from "@/components/tools/SmartDropzone";

export default function DatasetsPage() {
  const { dict, locale } = useTranslation();
  const isId = locale === "id";

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 space-y-8">
      <header className="border-b border-subtle pb-6 space-y-2">
        <p className="epoch-meta-tag text-forest-ink">Exploratory Data Analysis</p>
        <h1 className="text-[36px] font-normal">{dict.nav.datasets}</h1>
        <p className="max-w-2xl text-[15px] text-ink-secondary">
          {isId
            ? "Periksa distribusi kolom CSV, persentase data hilang, dan uji stabilitas pembelajaran."
            : "Inspect tabular schema, missing value counts, feature distributions, and simulated convergence."}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <DatasetInspector defaultDatasetId="linear_housing" />
        </div>
        <div className="space-y-6 lg:col-span-5">
          <HyperparamSandbox />
          <div className="epoch-card">
            <SmartDropzonePanel />
          </div>
        </div>
      </div>
    </div>
  );
}
