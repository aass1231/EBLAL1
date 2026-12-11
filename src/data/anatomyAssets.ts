/**
 * Manifest of the real anatomical GLB assets the experience requires.
 * Nothing here is generated: if a file is missing, the experience reports it.
 *
 * Each layer points at a file in /public/models. If one GLB contains several
 * systems as named nodes, set `node` to the node name and reuse the same `file`.
 */
export type LayerKind = "shell" | "organ";

export interface AnatomyLayer {
  id: string;
  label: { en: string; ar: string };
  file: string;
  node?: string;
  kind: LayerKind;
  /** Order for outward separation (0 = innermost). */
  depth: number;
  /** Where the body zone sits along the figure, 0 = head, 1 = feet. */
  zone: number;
  /** Emissive tint used when selected. */
  tint: string;
}

export const MODEL_BASE = "/models/";

export const ANATOMY_LAYERS: AnatomyLayer[] = [
  { id: "skeleton", label: { en: "Skeleton", ar: "الهيكل العظمي" }, file: "skeleton.glb", kind: "shell", depth: 1, zone: 0.5, tint: "#e8e2d0" },
  { id: "muscles", label: { en: "Muscles", ar: "العضلات" }, file: "muscles.glb", kind: "shell", depth: 2, zone: 0.5, tint: "#d98a7a" },
  { id: "skin", label: { en: "Skin", ar: "الجلد" }, file: "skin.glb", kind: "shell", depth: 3, zone: 0.5, tint: "#c9a58f" },
  { id: "brain", label: { en: "Brain", ar: "الدماغ" }, file: "brain.glb", kind: "organ", depth: 0, zone: 0.06, tint: "#ffb35c" },
  { id: "lungs", label: { en: "Lungs", ar: "الرئتان" }, file: "lungs.glb", kind: "organ", depth: 0, zone: 0.27, tint: "#ffb35c" },
  { id: "heart", label: { en: "Heart", ar: "القلب" }, file: "heart.glb", kind: "organ", depth: 0, zone: 0.3, tint: "#ffb35c" },
  { id: "digestive", label: { en: "Digestive system", ar: "الجهاز الهضمي" }, file: "digestive.glb", kind: "organ", depth: 0, zone: 0.42, tint: "#ffb35c" },
  { id: "nervous", label: { en: "Nervous system", ar: "الجهاز العصبي" }, file: "nervous.glb", kind: "organ", depth: 0, zone: 0.5, tint: "#7fe7ff" },
  { id: "circulatory", label: { en: "Circulatory system", ar: "الجهاز الدوراني" }, file: "circulatory.glb", kind: "organ", depth: 0, zone: 0.5, tint: "#ff6b6b" },
];

/** Body zones for the head-to-feet descent HUD (0 = head, 1 = feet). */
export const BODY_ZONES = [
  { at: 0.0, en: "Head", ar: "الرأس" },
  { at: 0.12, en: "Neck", ar: "الرقبة" },
  { at: 0.25, en: "Chest", ar: "الصدر" },
  { at: 0.42, en: "Abdomen", ar: "البطن" },
  { at: 0.55, en: "Pelvis", ar: "الحوض" },
  { at: 0.75, en: "Legs", ar: "الساقان" },
  { at: 0.95, en: "Feet", ar: "القدمان" },
];
