"use client";

import React from "react";
import { useParams } from "next/navigation";
import { KaggleEditorWorkspace } from "@/components/notebook-editor/KaggleEditorWorkspace";

export default function NotebookDetailPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === "string" ? decodeURIComponent(params.id) : "notebook-studio";
  return <KaggleEditorWorkspace notebookId={id} />;
}
