import { en, type Dict } from "./en";

/** Locales the product will support. Only English ships in the prototype; HY and RU dictionaries are planned (same Dict shape). */
export const LOCALES = [
  { id: "en", label: "English", intl: "en-GB", ready: true },
  { id: "hy", label: "Հայերեն", intl: "hy-AM", ready: false },
  { id: "ru", label: "Русский", intl: "ru-RU", ready: false },
] as const;

export const LOCALE = LOCALES[0];
export const t: Dict = en;
export type { Dict };
