import React from "react";
import { IoaiHubWorkspace } from "@/components/ioai/IoaiHubWorkspace";
import { getAllIoaiChapterParams } from "@/data/ioai";

export function generateStaticParams() {
  return getAllIoaiChapterParams();
}

export default function IoaiChapterPage({
  params,
}: {
  params: { moduleId: string; chapterSlug: string };
}) {
  return (
    <IoaiHubWorkspace
      initialModuleId={params.moduleId}
      initialChapterSlug={params.chapterSlug}
    />
  );
}
