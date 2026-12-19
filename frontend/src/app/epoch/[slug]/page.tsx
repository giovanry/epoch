"use client";

import React from "react";
import { useParams } from "next/navigation";
import { KurikulumWorkspace } from "@/components/reading/KurikulumWorkspace";

export default function EpochModulePage() {
  const params = useParams<{ slug: string }>();
  const rawSlug = typeof params?.slug === "string" ? params.slug : "";
  return <KurikulumWorkspace initialModuleSlug={rawSlug} />;
}
