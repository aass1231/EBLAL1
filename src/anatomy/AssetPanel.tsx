import { useRef } from "react";
import { ANATOMY_LAYERS } from "../data/anatomyAssets";
import type { ProbeResult } from "../lib/probeAsset";
import { useLang } from "../lib/i18n";

interface Props {
  probes: Record<string, ProbeResult>;
  checking: boolean;
  errors: Record<string, string>;
  onRecheck: () => void;
  onPickFiles: (files: FileList) => void;
  onClose?: () => void;
  /** full = nothing loaded yet (centerpiece state); drawer = partial assets */
  mode: "full" | "drawer";
}

const stateLabel = (s: ProbeResult["state"], t: (a: string, b: string) => string) =>
  s === "found" ? t("Found", "موجود") : s === "checking" ? t("Checking…", "جارٍ الفحص…") : s === "invalid" ? t("Invalid file", "ملف غير صالح") : t("Missing", "مفقود");

export default function AssetPanel({ probes, checking, errors, onRecheck, onPickFiles, onClose, mode }: Props) {
  const { t, lang } = useLang();
  const input = useRef<HTMLInputElement>(null);
  const files = Array.from(new Set(ANATOMY_LAYERS.map((l) => l.file)));
  const missing = files.filter((f) => probes[f]?.state !== "found");

  return (
    <div className={`asset-panel ${mode}`} role={mode === "drawer" ? "dialog" : "region"} aria-label={t("Anatomy assets", "ملفات التشريح")}>
      <div className="asset-head">
        <p className="eyebrow">{t("Anatomy assets", "ملفات التشريح")}</p>
        <h3>
          {mode === "full"
            ? t("The real anatomical models are required", "النماذج التشريحية الحقيقية مطلوبة")
            : t(`${missing.length} asset file(s) not loaded`, `${missing.length} ملف غير محمّل`)}
        </h3>
        <p className="muted">
          {t(
            "This experience never substitutes placeholder geometry for anatomy. Add the GLB files below and re-check.",
            "لا تستبدل هذه التجربة التشريح بأشكال وهمية. أضف ملفات GLB أدناه ثم أعد الفحص."
          )}
        </p>
      </div>

      <ul className="asset-list">
        {files.map((f) => {
          const layers = ANATOMY_LAYERS.filter((l) => l.file === f);
          const p = probes[f] ?? { state: "checking" as const };
          const err = layers.map((l) => errors[l.id]).find(Boolean);
          const state = err ? "invalid" : p.state;
          return (
            <li key={f} className={`asset-row ${state}`}>
              <span className="dot" aria-hidden />
              <span className="asset-file">/models/{f}</span>
              <span className="asset-layer">{layers.map((l) => l.label[lang]).join(" · ")}</span>
              <span className="asset-state">{stateLabel(state, t)}</span>
              {(err || (p.detail && p.detail !== "Not found")) && state !== "found" && <span className="asset-detail">{err ?? p.detail}</span>}
            </li>
          );
        })}
      </ul>

      <div className="asset-actions">
        <button className="btn primary" onClick={onRecheck} disabled={checking}>
          {checking ? t("Checking…", "جارٍ الفحص…") : t("Re-check assets", "إعادة فحص الملفات")}
        </button>
        <button className="btn" onClick={() => input.current?.click()}>
          {t("Load GLB files from this computer", "تحميل ملفات GLB من هذا الجهاز")}
        </button>
        <input
          ref={input}
          type="file"
          accept=".glb,model/gltf-binary"
          multiple
          hidden
          onChange={(e) => e.target.files && onPickFiles(e.target.files)}
        />
        {onClose && <button className="btn ghost" onClick={onClose}>{t("Close", "إغلاق")}</button>}
      </div>
      <p className="asset-foot">
        {t("Files are matched by name. Put permanent copies in", "تُطابق الملفات بالاسم. ضع النسخ الدائمة في")} <code>public/models/</code>
      </p>
    </div>
  );
}
