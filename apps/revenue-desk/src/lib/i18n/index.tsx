"use client";
/* i18n: Armenian is the default; the choice is saved in localStorage. Components read strings via useI18n(). */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { makeFormat, type Fmt } from "../format";
import type { Lang, Text } from "../types";
import { en, type Dict } from "./en";
import { hy } from "./hy";
import { ru } from "./ru";

export const DICTS: Record<Lang, Dict> = { hy, ru, en };
export const DEFAULT_LANG: Lang = "hy";
const KEY = "riseup-revenue-desk:lang";

export function readLang(): Lang {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "hy" || v === "ru" || v === "en" ? v : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

type Ctx = { lang: Lang; t: Dict; f: Fmt; tx: (v: Text | undefined) => string; setLang: (l: Lang) => void };
const I18nCtx = createContext<Ctx | null>(null);

export function textIn(v: Text | undefined, lang: Lang) {
  if (v === undefined) return "";
  return typeof v === "string" ? v : v[lang] ?? v.en;
}

export function I18nProvider({ initial, children }: { initial: Lang; children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initial);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { window.localStorage.setItem(KEY, l); } catch { /* storage unavailable: keep in memory */ }
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const value = useMemo<Ctx>(() => {
    const t = DICTS[lang];
    return { lang, t, f: makeFormat(t), tx: (v) => textIn(v, lang), setLang };
  }, [lang, setLang]);
  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}

export function useI18n() {
  const c = useContext(I18nCtx);
  if (!c) throw new Error("useI18n outside I18nProvider");
  return c;
}
