"use client";

import React from "react";
import { useParams, useSearchParams } from "next/navigation";
import { NotebookStudioView } from "@/components/lab/NotebookStudioView";

export default function NotebookDetailPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const id = typeof params?.id === "string" ? params.id : "notebook-studio";
  const dataset = searchParams.get("dataset");
  return <NotebookStudioView notebookId={id} initialDatasetId={dataset} />;
}
