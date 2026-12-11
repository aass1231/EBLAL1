import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useLang } from "../lib/i18n";
import { scrollToTarget } from "../lib/smooth";

export default function Hero() {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (!reduced) {
        gsap.from(".hero-line > span", { yPercent: 110, duration: 1.2, ease: "expo.out", stagger: 0.12, delay: 0.25 });
        gsap.from(".hero-fade", { opacity: 0, y: 18, duration: 1, ease: "power3.out", stagger: 0.1, delay: 0.9 });
        gsap.to(".rings", { rotate: 360, duration: 120, ease: "none", repeat: -1 });
        const qx = gsap.quickTo(".hero-parallax", "x", { duration: 1.2, ease: "power3" });
        const qy = gsap.quickTo(".hero-parallax", "y", { duration: 1.2, ease: "power3" });
        const move = (e: PointerEvent) => {
          qx((e.clientX / innerWidth - 0.5) * -30);
          qy((e.clientY / innerHeight - 0.5) * -20);
        };
        window.addEventListener("pointermove", move);
        return () => window.removeEventListener("pointermove", move);
      }
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="top" ref={root} className="hero">
      <div className="hero-parallax" aria-hidden>
        <div className="rings" />
        <div className="scan" />
      </div>
      <div className="hero-inner">
        <p className="eyebrow hero-fade">{t("Medical technology · Immersive", "التقنية الطبية · تجربة غامرة")}</p>
        <h1>
          <span className="hero-line"><span>{t("Anatomy", "تشريح")}</span></span>
          <span className="hero-line outline"><span>{t("of Precision", "الدقة")}</span></span>
        </h1>
        <p className="lede hero-fade">
          {t(
            "EBLAL brings medical equipment into context. Descend through the human body, layer by layer, from head to feet.",
            "تضع إبلال المعدات الطبية في سياقها. انزل عبر الجسم البشري طبقةً بعد طبقة، من الرأس إلى القدمين."
          )}
        </p>
        <div className="hero-actions hero-fade">
          <button className="btn primary" onClick={() => scrollToTarget("#anatomy")}>{t("Begin the descent", "ابدأ الرحلة")}</button>
          <button className="btn" onClick={() => scrollToTarget("#contact")}>{t("Contact EBLAL", "تواصل مع إبلال")}</button>
        </div>
      </div>
      <div className="scroll-cue hero-fade" aria-hidden><span>{t("Scroll", "مرّر")}</span><i /></div>
    </section>
  );
}
