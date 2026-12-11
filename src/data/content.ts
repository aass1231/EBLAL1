/**
 * EDITABLE CONTENT.
 * EBLAL has not yet supplied verified product, brand, project or contact data,
 * so every list below is a clearly marked placeholder structure. Replace these
 * entries with real, verified information. No specifications are invented.
 */
export interface Bilingual { en: string; ar: string }

export interface Division { id: string; name: Bilingual; zone: number; body: Bilingual }
export const DIVISIONS: Division[] = [
  { id: "d1", zone: 0.05, name: { en: "Division 01", ar: "القسم 01" }, body: { en: "Division name and scope to be supplied by EBLAL.", ar: "اسم القسم ونطاقه يُزوَّد من إبلال." } },
  { id: "d2", zone: 0.28, name: { en: "Division 02", ar: "القسم 02" }, body: { en: "Division name and scope to be supplied by EBLAL.", ar: "اسم القسم ونطاقه يُزوَّد من إبلال." } },
  { id: "d3", zone: 0.5, name: { en: "Division 03", ar: "القسم 03" }, body: { en: "Division name and scope to be supplied by EBLAL.", ar: "اسم القسم ونطاقه يُزوَّد من إبلال." } },
  { id: "d4", zone: 0.8, name: { en: "Division 04", ar: "القسم 04" }, body: { en: "Division name and scope to be supplied by EBLAL.", ar: "اسم القسم ونطاقه يُزوَّد من إبلال." } },
];

export interface Product {
  id: string;
  name: Bilingual;
  brand: string;
  /** Verified purpose / clinical use. Leave empty until confirmed. */
  purpose?: Bilingual;
  /** Verified specs only. */
  specs: { k: Bilingual; v: string }[];
  image?: string;
}
export const PRODUCTS: Product[] = [
  { id: "p1", name: { en: "Product 01", ar: "المنتج 01" }, brand: "Brand to be supplied", specs: [] },
  { id: "p2", name: { en: "Product 02", ar: "المنتج 02" }, brand: "Brand to be supplied", specs: [] },
  { id: "p3", name: { en: "Product 03", ar: "المنتج 03" }, brand: "Brand to be supplied", specs: [] },
  { id: "p4", name: { en: "Product 04", ar: "المنتج 04" }, brand: "Brand to be supplied", specs: [] },
];

export const BRANDS: { name: string; logo?: string }[] = [
  { name: "Partner 01" }, { name: "Partner 02" }, { name: "Partner 03" },
  { name: "Partner 04" }, { name: "Partner 05" }, { name: "Partner 06" },
];

export const SERVICES: { id: string; name: Bilingual; body: Bilingual }[] = [
  { id: "s1", name: { en: "Service 01", ar: "الخدمة 01" }, body: { en: "Service description to be supplied by EBLAL.", ar: "وصف الخدمة يُزوَّد من إبلال." } },
  { id: "s2", name: { en: "Service 02", ar: "الخدمة 02" }, body: { en: "Service description to be supplied by EBLAL.", ar: "وصف الخدمة يُزوَّد من إبلال." } },
  { id: "s3", name: { en: "Service 03", ar: "الخدمة 03" }, body: { en: "Service description to be supplied by EBLAL.", ar: "وصف الخدمة يُزوَّد من إبلال." } },
];

export const PROJECTS: { id: string; name: Bilingual; meta: Bilingual }[] = [
  { id: "j1", name: { en: "Project 01", ar: "المشروع 01" }, meta: { en: "Client, location and year to be supplied", ar: "العميل والموقع والسنة تُزوَّد" } },
  { id: "j2", name: { en: "Project 02", ar: "المشروع 02" }, meta: { en: "Client, location and year to be supplied", ar: "العميل والموقع والسنة تُزوَّد" } },
  { id: "j3", name: { en: "Project 03", ar: "المشروع 03" }, meta: { en: "Client, location and year to be supplied", ar: "العميل والموقع والسنة تُزوَّد" } },
];

export const STATS: { value: string; label: Bilingual }[] = [
  { value: "—", label: { en: "Years of experience (to be supplied)", ar: "سنوات الخبرة (تُزوَّد)" } },
  { value: "—", label: { en: "Installations (to be supplied)", ar: "التركيبات (تُزوَّد)" } },
  { value: "—", label: { en: "Partner brands (to be supplied)", ar: "العلامات الشريكة (تُزوَّد)" } },
];

/** Contact details: leave undefined until real values exist; the UI hides unset fields. */
export const CONTACT: { email?: string; phone?: string; address?: Bilingual } = {};
