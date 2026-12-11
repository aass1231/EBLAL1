import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "../lib/i18n";
import { jumpToZone } from "../lib/smooth";
import { BRANDS, CONTACT, DIVISIONS, PRODUCTS, PROJECTS, SERVICES, STATS } from "../data/content";

gsap.registerPlugin(ScrollTrigger);

/** Reveal-on-scroll for any element tagged .reveal inside the section. */
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((n) =>
        gsap.from(n, { opacity: 0, y: 36, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: n, start: "top 88%", once: true } })
      );
    }, el);
    return () => ctx.revert();
  }, []);
  return ref;
}

const Head = ({ n, en, ar, title }: { n: string; en: string; ar: string; title: [string, string] }) => {
  const { t } = useLang();
  return (
    <header className="sec-head reveal">
      <p className="eyebrow">{n} — {t(en, ar)}</p>
      <h2>{t(title[0], title[1])}</h2>
    </header>
  );
};

export function About() {
  const { t } = useLang();
  const ref = useReveal<HTMLElement>();
  return (
    <section id="about" ref={ref} className="sec">
      <Head n="02" en="About EBLAL" ar="عن إبلال" title={["Medical equipment, in context", "المعدات الطبية في سياقها"]} />
      <div className="about-grid">
        <p className="lede reveal">
          {t(
            "Company story, mission and credentials will appear here once supplied by EBLAL. This section is structured and ready for verified copy.",
            "ستظهر هنا قصة الشركة ورسالتها ومؤهلاتها فور تزويدها من إبلال. هذا القسم جاهز لاستقبال نص موثّق."
          )}
        </p>
        <ul className="stats">
          {STATS.map((s, i) => (
            <li key={i} className="reveal"><b>{s.value}</b><span>{t(s.label.en, s.label.ar)}</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Divisions() {
  const { t } = useLang();
  const ref = useReveal<HTMLElement>();
  return (
    <section id="divisions" ref={ref} className="sec">
      <Head n="03" en="Medical divisions" ar="الأقسام الطبية" title={["Divisions", "الأقسام"]} />
      <ul className="div-list">
        {DIVISIONS.map((d, i) => (
          <li key={d.id} className="div-item reveal">
            <span className="mono">0{i + 1}</span>
            <div>
              <h3>{t(d.name.en, d.name.ar)}</h3>
              <p>{t(d.body.en, d.body.ar)}</p>
            </div>
            <button className="btn ghost" onClick={() => jumpToZone(d.zone)}>
              {t("Locate on the body", "حدّد على الجسم")} →
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Equipment() {
  const { t } = useLang();
  const ref = useReveal<HTMLElement>();
  const [i, setI] = useState(0);
  const p = PRODUCTS[i];
  return (
    <section id="equipment" ref={ref} className="sec">
      <Head n="05" en="Equipment showcase" ar="معرض المعدات" title={["Equipment showcase", "معرض المعدات"]} />
      <div className="showcase reveal">
        <div className="show-menu" role="tablist" aria-label={t("Products", "المنتجات")}>
          {PRODUCTS.map((x, k) => (
            <button key={x.id} role="tab" aria-selected={k === i} className={k === i ? "on" : ""} onClick={() => setI(k)}>
              <span className="mono">0{k + 1}</span>{t(x.name.en, x.name.ar)}
            </button>
          ))}
        </div>
        <div className="show-stage" aria-live="polite">
          {p.image ? <img src={p.image} alt={t(p.name.en, p.name.ar)} /> : <div className="img-slot"><span>{t("Product image to be supplied", "صورة المنتج تُزوَّد")}</span></div>}
        </div>
        <article className="show-card">
          <h3>{t(p.name.en, p.name.ar)}</h3>
          <p className="muted">{p.brand}</p>
          {p.purpose && <p>{t(p.purpose.en, p.purpose.ar)}</p>}
          {p.specs.length > 0 ? (
            <dl>{p.specs.map((s) => (<div key={s.k.en}><dt>{t(s.k.en, s.k.ar)}</dt><dd>{s.v}</dd></div>))}</dl>
          ) : (
            <p className="muted">{t("Verified specifications to be supplied by EBLAL.", "المواصفات الموثّقة تُزوَّد من إبلال.")}</p>
          )}
        </article>
      </div>
    </section>
  );
}

export function Brands() {
  const { t } = useLang();
  const ref = useReveal<HTMLElement>();
  const row = [...BRANDS, ...BRANDS];
  return (
    <section id="brands" ref={ref} className="sec">
      <Head n="06" en="Brands & partners" ar="العلامات والشركاء" title={["Brands & partners", "العلامات والشركاء"]} />
      <div className="marquee reveal" aria-label={t("Partner brands", "العلامات الشريكة")}>
        <div className="track">
          {row.map((b, k) => (
            <span key={k} className="brand" aria-hidden={k >= BRANDS.length}>
              {b.logo ? <img src={b.logo} alt={b.name} /> : b.name}
            </span>
          ))}
        </div>
      </div>
      <p className="muted reveal">{t("Partner names and logos to be supplied by EBLAL.", "أسماء الشركاء وشعاراتهم تُزوَّد من إبلال.")}</p>
    </section>
  );
}

export function Services() {
  const { t } = useLang();
  const ref = useReveal<HTMLElement>();
  return (
    <section id="services" ref={ref} className="sec">
      <Head n="07" en="Services & technical support" ar="الخدمات والدعم الفني" title={["Services & technical support", "الخدمات والدعم الفني"]} />
      <ul className="svc-grid">
        {SERVICES.map((s, k) => (
          <li key={s.id} className="svc reveal"><span className="mono">0{k + 1}</span><h3>{t(s.name.en, s.name.ar)}</h3><p>{t(s.body.en, s.body.ar)}</p></li>
        ))}
      </ul>
    </section>
  );
}

export function Projects() {
  const { t } = useLang();
  const ref = useReveal<HTMLElement>();
  return (
    <section id="projects" ref={ref} className="sec">
      <Head n="08" en="Projects & achievements" ar="المشاريع والإنجازات" title={["Projects & achievements", "المشاريع والإنجازات"]} />
      <ul className="proj-list">
        {PROJECTS.map((p, k) => (
          <li key={p.id} className="proj reveal"><span className="mono">0{k + 1}</span><h3>{t(p.name.en, p.name.ar)}</h3><p>{t(p.meta.en, p.meta.ar)}</p></li>
        ))}
      </ul>
    </section>
  );
}

export function Contact() {
  const { t } = useLang();
  const ref = useReveal<HTMLElement>();
  const has = CONTACT.email || CONTACT.phone || CONTACT.address;
  return (
    <section id="contact" ref={ref} className="sec contact">
      <Head n="09" en="Contact" ar="تواصل" title={["Let’s talk equipment", "لنتحدث عن المعدات"]} />
      {has ? (
        <ul className="contact-list reveal">
          {CONTACT.email && <li><span>{t("Email", "البريد")}</span><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>}
          {CONTACT.phone && <li><span>{t("Phone", "الهاتف")}</span><a href={`tel:${CONTACT.phone}`}>{CONTACT.phone}</a></li>}
          {CONTACT.address && <li><span>{t("Address", "العنوان")}</span><b>{t(CONTACT.address.en, CONTACT.address.ar)}</b></li>}
        </ul>
      ) : (
        <p className="lede reveal">{t("Contact details will appear here once supplied by EBLAL (edit src/data/content.ts).", "ستظهر بيانات التواصل هنا فور تزويدها من إبلال (عدّل src/data/content.ts).")}</p>
      )}
      <footer className="foot reveal"><span>© EBLAL</span><span className="mono">Anatomy of Precision</span></footer>
    </section>
  );
}
