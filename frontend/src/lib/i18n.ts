"use client";

import { useEpochStore } from "@/store/useEpochStore";
import { en, type TranslationDictionary } from "@/data/i18n/en";
import { id } from "@/data/i18n/id";

const DICTIONARIES: Record<"en" | "id", TranslationDictionary> = {
  en,
  id,
};

export function useTranslation() {
  const locale = useEpochStore((s) => s.locale);
  const dict = DICTIONARIES[locale] ?? en;
  return { dict, locale };
}
