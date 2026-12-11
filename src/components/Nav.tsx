import { useState } from "react";
import { useLang } from "../lib/i18n";
import { scrollToTarget } from "../lib/smooth";

const LINKS = [
  { id: "about", en: "About", ar: "من نحن" },
  { id: "divisions", en: "Divisions", ar: "الأقسام" },
  { id: "anatomy", en: "Anatomy", ar: "التشريح" },
  { id: "equipment", en: "Equipment", ar: "المعدات" },
  { id: "brands", en: "Brands", ar: "العلامات" },
  { id: "services", en: "Services", ar: "الخدمات" },
  { id: "projects", en: "Projects", ar: "المشاريع" },
  { id: "contact", en: "Contact", ar: "تواصل" },
];

export default function Nav() {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const go = (id: string) => { setOpen(false); scrollToTarget("#" + id); };
  return (
    <header className="nav-wrap">
      <nav className="nav" aria-label={t("Main", "الرئيسية")}>
        <a className="logo" href="#top" onClick={(e) => { e.preventDefault(); scrollToTarget(0); }} aria-label="EBLAL">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.3" /><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.3" /></svg>
          <span>EBLAL</span>
        </a>
        <ul className={`links ${open ? "open" : ""}`}>
          {LINKS.map((l) => (
            <li key={l.id}><a href={"#" + l.id} onClick={(e) => { e.preventDefault(); go(l.id); }}>{t(l.en, l.ar)}</a></li>
          ))}
        </ul>
        <button className="lang" onClick={() => setLang(lang === "en" ? "ar" : "en")} aria-label={t("Switch to Arabic", "التبديل إلى الإنجليزية")}>
          {lang === "en" ? "العربية" : "EN"}
        </button>
        <button className="burger" aria-expanded={open} aria-label={t("Menu", "القائمة")} onClick={() => setOpen((o) => !o)}>
          <i /><i />
        </button>
      </nav>
    </header>
  );
}
