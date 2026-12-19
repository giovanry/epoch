"use client";

import React from "react";
import Link from "next/link";
import { EPOCH_TRACKS, EPOCH_MODULES } from "@/data/curriculum";
import { useTranslation } from "@/lib/i18n";

export default function OnboardingPage() {
  const { dict, locale } = useTranslation();
  const isId = locale === "id";

  return (
    <div className="mx-auto max-w-[900px] px-4 py-10 sm:px-6 space-y-8">
      <header className="border-b border-subtle pb-6 space-y-2">
        <p className="epoch-meta-tag text-forest-ink">{dict.brand.tagline}</p>
        <h1 className="text-[36px] font-normal">
          {isId ? "Pilih Jalur Belajar AI Anda" : "Choose Your Starting Track"}
        </h1>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {EPOCH_TRACKS.map((track) => {
          const firstMod = EPOCH_MODULES.find((m) => m.track === track.id);
          return (
            <div key={track.id} className="epoch-card flex flex-col justify-between gap-4">
              <div>
                <p className="epoch-meta-tag text-forest-ink">TRACK {track.code}</p>
                <h2 className="mt-1 text-[22px] font-normal text-ink">{track.labelEn}</h2>
                <p className="mt-2 text-[14px] text-ink-secondary">
                  {isId ? track.focusId : track.focusEn}
                </p>
              </div>
              <Link
                href={firstMod ? `/epoch/${firstMod.slug}` : "/kurikulum"}
                className="epoch-btn-primary text-center no-underline"
              >
                {isId ? "Mulai Jalur" : "Start Track"}
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
