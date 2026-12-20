"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createStudioNotebook } from "@/lib/notebooksStore";

export default function NewNotebookPage() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    void createStudioNotebook({
      title: "Notebook Eksperimen Baru",
      category: "eksplorasi",
      tags: ["python", "numpy"],
    }).then((nb) => {
      if (!cancelled) {
        router.replace(`/notebooks/${encodeURIComponent(nb.id)}`);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="flex h-[60vh] items-center justify-center font-mono text-[13px] text-ink-muted">
      Menyiapkan editor notebook baru...
    </div>
  );
}
