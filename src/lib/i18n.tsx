import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "en" | "ar";
interface Ctx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (en: string, ar: string) => string;
}
const LangCtx = createContext<Ctx>({ lang: "en", setLang: () => {}, t: (en) => en });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem("eblal-lang") as Lang) || "en");
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    try { localStorage.setItem("eblal-lang", lang); } catch { /* storage unavailable */ }
  }, [lang]);
  const value = useMemo<Ctx>(() => ({ lang, setLang, t: (en, ar) => (lang === "ar" ? ar : en) }), [lang]);
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}
export const useLang = () => useContext(LangCtx);
