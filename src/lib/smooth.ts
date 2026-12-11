import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

export function initSmoothScroll(): () => void {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    const jump = (e: Event) => window.scrollTo({ top: (e as CustomEvent<number>).detail });
    window.addEventListener("eblal:scrollto", jump);
    return () => window.removeEventListener("eblal:scrollto", jump);
  }
  lenis = new Lenis({ duration: 1.15, smoothWheel: true, touchMultiplier: 1.4 });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  const onTo = (e: Event) => lenis?.scrollTo((e as CustomEvent<number>).detail, { duration: 1.6 });
  window.addEventListener("eblal:scrollto", onTo);
  return () => {
    window.removeEventListener("eblal:scrollto", onTo);
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToTarget(target: string | number) {
  if (lenis) lenis.scrollTo(target as never, { duration: 1.4 });
  else if (typeof target === "number") window.scrollTo({ top: target });
  else document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
}
export const jumpToZone = (zone: number) => window.dispatchEvent(new CustomEvent("eblal:zone", { detail: zone }));
