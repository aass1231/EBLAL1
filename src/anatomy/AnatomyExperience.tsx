import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import { ANATOMY_LAYERS, BODY_ZONES, MODEL_BASE } from "../data/anatomyAssets";
import { detectWebGL, probeGlb, type ProbeResult } from "../lib/probeAsset";
import { anatomyScroll } from "../lib/scrollState";
import { useLang } from "../lib/i18n";
import { ErrorBoundary } from "./ErrorBoundary";
import AssetPanel from "./AssetPanel";
import type { SceneApi } from "./BodyScene";
import type { VisualState } from "./LayerModel";

gsap.registerPlugin(ScrollTrigger);
const BodyScene = lazy(() => import("./BodyScene"));

function LoadingBar() {
  const { active, progress } = useProgress();
  const { t } = useLang();
  if (!active) return null;
  return (
    <div className="load-pill" role="status" aria-live="polite">
      <span>{t("Loading anatomy", "تحميل التشريح")}</span>
      <b>{Math.round(progress)}%</b>
      <i style={{ transform: `scaleX(${progress / 100})` }} />
    </div>
  );
}

export default function AnatomyExperience() {
  const { t, lang } = useLang();
  const section = useRef<HTMLElement>(null);
  const [webgl] = useState(() => detectWebGL());
  const [contextLost, setContextLost] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);
  const [inView, setInView] = useState(false);
  const [zoneIdx, setZoneIdx] = useState(0);
  const [progress, setProgress] = useState(0);

  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [probes, setProbes] = useState<Record<string, ProbeResult>>({});
  const [checking, setChecking] = useState(true);
  const [nonce, setNonce] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showAssets, setShowAssets] = useState(false);

  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [manualSep, setManualSep] = useState(false);
  const [sepValue, setSepValue] = useState(60);

  const visual = useRef<VisualState>({ sep: 0, selected: null, hidden: {} });
  const pointer = useRef({ x: 0, inside: false, manual: null as number | null });
  const zoom = useRef(1);
  const focusTarget = useRef<{ target: THREE.Vector3; dist: number } | null>(null);
  const apiRef = useRef<SceneApi | null>(null);
  const reducedMotion = useMemo(() => matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  const files = useMemo(() => Array.from(new Set(ANATOMY_LAYERS.map((l) => l.file))), []);
  const urlFor = useCallback((f: string) => overrides[f] ?? MODEL_BASE + f, [overrides]);

  // ---- real asset detection -------------------------------------------------
  useEffect(() => {
    const ctrl = new AbortController();
    setChecking(true);
    Promise.all(
      files.map(async (f) => {
        if (overrides[f]) return [f, { state: "found" } as ProbeResult] as const;
        return [f, await probeGlb(MODEL_BASE + f, ctrl.signal)] as const;
      })
    ).then((entries) => {
      if (ctrl.signal.aborted) return;
      setProbes(Object.fromEntries(entries));
      setChecking(false);
    });
    return () => ctrl.abort();
  }, [files, overrides, nonce]);

  const found = useMemo(
    () => ANATOMY_LAYERS.filter((l) => probes[l.file]?.state === "found" && !errors[l.id]).map((layer) => ({ layer, url: urlFor(layer.file) })),
    [probes, errors, urlFor]
  );
  const foundIds = useMemo(() => new Set(found.map((f) => f.layer.id)), [found]);
  const organs = ANATOMY_LAYERS.filter((l) => l.kind === "organ" && foundIds.has(l.id));
  const shells = ANATOMY_LAYERS.filter((l) => l.kind === "shell" && foundIds.has(l.id));
  const hasAny = found.length > 0;
  const missingCount = files.filter((f) => probes[f]?.state !== "found").length + Object.keys(errors).length;

  const onPickFiles = (list: FileList) => {
    const next: Record<string, string> = { ...overrides };
    Array.from(list).forEach((file) => {
      const name = file.name.toLowerCase();
      const match = files.find((f) => f === name);
      if (match) next[match] = URL.createObjectURL(file);
    });
    setErrors({});
    setOverrides(next);
  };
  const recheck = () => { setErrors({}); setNonce((n) => n + 1); };

  // ---- scroll linkage -----------------------------------------------------------
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        anatomyScroll.progress = self.progress;
        const z = BODY_ZONES.reduce((acc, zone, i) => (self.progress >= zone.at ? i : acc), 0);
        setZoneIdx((p) => (p === z ? p : z));
        setProgress(self.progress);
      },
    });
    const io = new IntersectionObserver(([e]) => {
      setInView(e.isIntersecting);
      anatomyScroll.active = e.isIntersecting;
      if (!e.isIntersecting) selectOrgan(null);
    }, { rootMargin: "100px" });
    io.observe(el);
    return () => { st.kill(); io.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // allow other sections to jump to a body zone
  useEffect(() => {
    const onZone = (e: Event) => {
      const zone = (e as CustomEvent<number>).detail;
      const el = section.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const range = el.offsetHeight - window.innerHeight;
      window.dispatchEvent(new CustomEvent("eblal:scrollto", { detail: top + range * zone }));
    };
    window.addEventListener("eblal:zone", onZone);
    return () => window.removeEventListener("eblal:zone", onZone);
  }, []);

  // ---- selection / controls -----------------------------------------------------
  const selectOrgan = useCallback((id: string | null) => {
    setSelected(id);
    visual.current.selected = id;
    apiRef.current?.focus(id);
  }, []);

  useEffect(() => { visual.current.hidden = hidden; }, [hidden]);
  useEffect(() => { pointer.current.manual = manualSep ? sepValue / 100 : null; }, [manualSep, sepValue]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") selectOrgan(null); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [selectOrgan]);

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    pointer.current.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.current.inside = true;
  };
  const onPointerLeave = () => { pointer.current.inside = false; };

  const zoneLabel = BODY_ZONES[zoneIdx][lang];
  const selectedLayer = ANATOMY_LAYERS.find((l) => l.id === selected);

  return (
    <section id="anatomy" ref={section} className="anatomy" aria-label={t("Interactive human anatomy", "التشريح البشري التفاعلي")}>
      <div className={`anatomy-stage ${hasAny ? "" : "no-assets"}`} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
        <div className="anatomy-bg" aria-hidden />

        <header className="anatomy-title">
          <p className="eyebrow">04 — {t("Anatomy of Precision", "تشريح الدقة")}</p>
          <h2>{t("Descend through the body", "انزل عبر الجسم")}</h2>
        </header>

        {/* vertical anatomical rail */}
        <nav className="zone-rail" aria-label={t("Body zones", "مناطق الجسم")}>
          <div className="rail-line"><i style={{ height: `${progress * 100}%` }} /></div>
          <ol>
            {BODY_ZONES.map((z, i) => (
              <li key={z.en} className={i === zoneIdx ? "on" : ""} style={{ top: `${z.at * 100}%` }}>
                <span>{z[lang]}</span>
              </li>
            ))}
          </ol>
        </nav>

        <div className="zone-readout" aria-live="polite">
          <span className="mono">{String(Math.round(progress * 100)).padStart(2, "0")}%</span>
          <b>{zoneLabel}</b>
        </div>

        {/* canvas */}
        <div className="canvas-wrap">
          {!webgl ? (
            <div className="fallback" role="alert">
              <h3>{t("WebGL is not available", "WebGL غير متاح")}</h3>
              <p>{t("This device or browser cannot render the 3D anatomy. Enable hardware acceleration or try another browser.", "لا يمكن لهذا الجهاز أو المتصفح عرض التشريح ثلاثي الأبعاد. فعّل تسريع العتاد أو جرّب متصفحًا آخر.")}</p>
            </div>
          ) : contextLost ? (
            <div className="fallback" role="alert">
              <h3>{t("The 3D context was lost", "فُقد سياق العرض ثلاثي الأبعاد")}</h3>
              <button className="btn primary" onClick={() => { setContextLost(false); setCanvasKey((k) => k + 1); }}>
                {t("Restart 3D view", "إعادة تشغيل العرض")}
              </button>
            </div>
          ) : hasAny ? (
            <ErrorBoundary
              fallback={<div className="fallback" role="alert"><h3>{t("The 3D scene failed to start", "تعذّر تشغيل المشهد ثلاثي الأبعاد")}</h3></div>}
            >
              <Suspense fallback={<div className="fallback"><p>{t("Preparing 3D engine…", "تجهيز محرك العرض…")}</p></div>}>
                <BodyScene
                  key={canvasKey}
                  active={inView}
                  layers={found}
                  visual={visual}
                  pointer={pointer}
                  zoom={zoom}
                  focusTarget={focusTarget}
                  apiRef={apiRef}
                  reducedMotion={reducedMotion}
                  onSelect={selectOrgan}
                  onHover={setHovered}
                  onLayerError={(id, e) => setErrors((p) => ({ ...p, [id]: e.message }))}
                  onLayerReady={() => undefined}
                  onContextLost={() => setContextLost(true)}
                />
              </Suspense>
            </ErrorBoundary>
          ) : (
            <AssetPanel mode="full" probes={probes} checking={checking} errors={errors} onRecheck={recheck} onPickFiles={onPickFiles} />
          )}
          {hasAny && <LoadingBar />}
          {hovered && <div className="hover-tag">{ANATOMY_LAYERS.find((l) => l.id === hovered)?.label[lang]}</div>}
        </div>

        {/* right-hand layer panel */}
        {hasAny && (
          <aside className="layer-panel" aria-label={t("Anatomical layers", "الطبقات التشريحية")}>
            <p className="eyebrow">{t("Layers", "الطبقات")}</p>
            <ul>
              {[...shells, ...organs].map((l) => (
                <li key={l.id}>
                  <button
                    className={`toggle ${hidden[l.id] ? "off" : ""}`}
                    aria-pressed={!hidden[l.id]}
                    onClick={() => setHidden((h) => ({ ...h, [l.id]: !h[l.id] }))}
                    aria-label={`${hidden[l.id] ? t("Show", "إظهار") : t("Hide", "إخفاء")} ${l.label[lang]}`}
                  />
                  {l.kind === "organ" ? (
                    <button className={`name ${selected === l.id ? "sel" : ""}`} onClick={() => selectOrgan(selected === l.id ? null : l.id)} aria-pressed={selected === l.id}>
                      {l.label[lang]}
                    </button>
                  ) : (
                    <span className="name plain">{l.label[lang]}</span>
                  )}
                </li>
              ))}
            </ul>
            {missingCount > 0 && (
              <button className="chip warn" onClick={() => setShowAssets(true)}>
                {t(`${missingCount} asset issue(s)`, `${missingCount} مشكلة في الملفات`)}
              </button>
            )}
          </aside>
        )}

        {/* bottom controls */}
        {hasAny && (
          <div className="controls" role="group" aria-label={t("View controls", "التحكم بالعرض")}>
            {selectedLayer ? (
              <button className="btn primary" onClick={() => selectOrgan(null)}>
                ← {t("Back to full body", "العودة للجسم كاملًا")} · {selectedLayer.label[lang]}
              </button>
            ) : (
              <>
                <div className="sep">
                  <label htmlFor="sep">{t("Layer separation", "فصل الطبقات")}</label>
                  <input id="sep" type="range" min={0} max={100} value={sepValue} disabled={!manualSep} onChange={(e) => setSepValue(Number(e.target.value))} />
                  <button className="chip" aria-pressed={manualSep} onClick={() => setManualSep((m) => !m)}>
                    {manualSep ? t("Manual", "يدوي") : t("Cursor", "المؤشر")}
                  </button>
                </div>
                <div className="zoom">
                  <button className="icon" aria-label={t("Zoom out", "تصغير")} onClick={() => apiRef.current?.setZoom(zoom.current + 0.15)}>−</button>
                  <button className="icon" aria-label={t("Zoom in", "تكبير")} onClick={() => apiRef.current?.setZoom(zoom.current - 0.15)}>+</button>
                  <button className="icon wide" onClick={() => apiRef.current?.resetView()}>{t("Reset", "إعادة")}</button>
                </div>
              </>
            )}
            <p className="hint">{t("Drag to rotate 360° · move the cursor over the body to separate layers · select an organ to focus", "اسحب للتدوير 360° · حرّك المؤشر فوق الجسم لفصل الطبقات · اختر عضوًا للتركيز")}</p>
          </div>
        )}

        {showAssets && (
          <div className="modal">
            <AssetPanel mode="drawer" probes={probes} checking={checking} errors={errors} onRecheck={recheck} onPickFiles={onPickFiles} onClose={() => setShowAssets(false)} />
          </div>
        )}
      </div>
    </section>
  );
}
