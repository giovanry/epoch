"use client";

import React from "react";
import Link from "next/link";
import { MsDsfbRoadmap } from "@/components/ms-dsfb/MsDsfbRoadmap";

export default function MsDsfbRoadmapPage() {
  return (
    <div className="mx-auto max-w-[1380px] px-4 py-6 sm:px-6 space-y-5">
      <header className="flex flex-col gap-4 border-b border-subtle pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="epoch-meta-tag text-forest-ink">Microsoft Data Science For Beginners</p>
          <h1 className="mt-1 font-serif text-[34px] font-normal text-ink">
            Roadmap MS-DSFB
          </h1>
          <p className="mt-1 text-[14px] text-ink-secondary">
            Peta cabang 20 pelajaran dari pengantar hingga deployment cloud dan proyek dunia nyata.
          </p>
        </div>

        <nav aria-label="Pilih Roadmap Track" className="flex flex-wrap gap-1.5 rounded-[12px] border border-subtle bg-surface p-1">
          <Link href="/roadmap" className="rounded-[8px] px-3 py-1.5 text-[12px] text-ink-secondary no-underline hover:text-ink">
            Epoch Core
          </Link>
          <Link href="/ioai/silabus" className="rounded-[8px] px-3 py-1.5 text-[12px] text-ink-secondary no-underline hover:text-ink">
            IOAI 2027
          </Link>
          <Link
            href="/ms-dsfb/roadmap"
            className="rounded-[8px] px-3 py-1.5 text-[12px] font-medium no-underline"
            style={{ backgroundColor: "rgba(192, 81, 47, 0.08)", color: "#C0512F" }}
          >
            Microsoft DS for Beginners
          </Link>
        </nav>
      </header>

      <MsDsfbRoadmap />
    </div>
  );
}
