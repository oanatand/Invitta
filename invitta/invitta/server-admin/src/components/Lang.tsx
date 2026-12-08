"use client";

import { useEffect, useState, type ReactNode } from "react";
import { getStoredLang, LANG_EVENT, type Lang as LangCode } from "@/lib/i18n";

/** The language the visitor picked (Romanian until the browser tells us otherwise). */
export function useLang(): LangCode {
  const [lang, setLang] = useState<LangCode>("ro");
  useEffect(() => {
    const sync = () => setLang(getStoredLang());
    sync();
    window.addEventListener(LANG_EVENT, sync);
    return () => window.removeEventListener(LANG_EVENT, sync);
  }, []);
  return lang;
}

/** Shows `en` when English is selected, `ro` otherwise. For long texts that a word-for-word swap can't handle. */
export function Lang({ ro, en }: { ro: ReactNode; en: ReactNode }) {
  return <>{useLang() === "en" ? en : ro}</>;
}
