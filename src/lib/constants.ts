import type { Locale } from "@/i18n/config";

export type Governorate = {
  code: string;
  fr: string;
  ar: string;
  defaultFee: number;
};

export const GOVERNORATES: Governorate[] = [
  { code: "TUNIS", fr: "Tunis", ar: "تونس", defaultFee: 8 },
  { code: "ARIANA", fr: "Ariana", ar: "أريانة", defaultFee: 8 },
  { code: "BEN_AROUS", fr: "Ben Arous", ar: "بن عروس", defaultFee: 8 },
  { code: "MANOUBA", fr: "Manouba", ar: "منوبة", defaultFee: 8 },
  { code: "NABEUL", fr: "Nabeul", ar: "نابل", defaultFee: 8 },
  { code: "ZAGHOUAN", fr: "Zaghouan", ar: "زغوان", defaultFee: 8 },
  { code: "BIZERTE", fr: "Bizerte", ar: "بنزرت", defaultFee: 8 },
  { code: "BEJA", fr: "Béja", ar: "باجة", defaultFee: 8 },
  { code: "JENDOUBA", fr: "Jendouba", ar: "جندوبة", defaultFee: 9 },
  { code: "KEF", fr: "Le Kef", ar: "الكاف", defaultFee: 9 },
  { code: "SILIANA", fr: "Siliana", ar: "سليانة", defaultFee: 9 },
  { code: "SOUSSE", fr: "Sousse", ar: "سوسة", defaultFee: 8 },
  { code: "MONASTIR", fr: "Monastir", ar: "المنستير", defaultFee: 8 },
  { code: "MAHDIA", fr: "Mahdia", ar: "المهدية", defaultFee: 8 },
  { code: "SFAX", fr: "Sfax", ar: "صفاقس", defaultFee: 8 },
  { code: "KAIROUAN", fr: "Kairouan", ar: "القيروان", defaultFee: 8 },
  { code: "KASSERINE", fr: "Kasserine", ar: "القصرين", defaultFee: 9 },
  { code: "SIDI_BOUZID", fr: "Sidi Bouzid", ar: "سيدي بوزيد", defaultFee: 9 },
  { code: "GABES", fr: "Gabès", ar: "قابس", defaultFee: 7 },
  { code: "MEDENINE", fr: "Médenine", ar: "مدنين", defaultFee: 8 },
  { code: "TATAOUINE", fr: "Tataouine", ar: "تطاوين", defaultFee: 9 },
  { code: "GAFSA", fr: "Gafsa", ar: "قفصة", defaultFee: 9 },
  { code: "TOZEUR", fr: "Tozeur", ar: "توزر", defaultFee: 9 },
  { code: "KEBILI", fr: "Kébili", ar: "قبلي", defaultFee: 9 },
];

export const GOVERNORATE_CODES = GOVERNORATES.map((g) => g.code);

export function governorateLabel(code: string, locale: Locale): string {
  const match = GOVERNORATES.find((g) => g.code === code || g.fr === code);
  if (!match) return code;
  return locale === "ar" ? match.ar : match.fr;
}

export function governorateByLabel(label: string): Governorate | undefined {
  return GOVERNORATES.find((g) => g.fr === label || g.ar === label || g.code === label);
}

export const COLOR_SWATCHES: Record<string, string> = {
  Noir: "#111111",
  Blanc: "#fafafa",
  Beige: "#d8cbb8",
  Camel: "#b08a5a",
  Rouge: "#a52a2a",
  Bleu: "#2d4a6b",
  Vert: "#4a6b4a",
  Rose: "#d8a7a7",
  Gris: "#8a8a8a",
  Doré: "#c8a959",
  Argent: "#c0c0c0",
  Marron: "#6b4c3a",
  Marine: "#1f2a44",
  Crème: "#f1e8d7",
  Ocre: "#b7793f",
  Terracotta: "#a4563f",
};

export const DEFAULT_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
export const SHOE_SIZES = ["36", "37", "38", "39", "40", "41", "42", "43", "44"];

export const PRODUCT_SIZES = Array.from(new Set([...DEFAULT_SIZES, ...SHOE_SIZES, "Unique"]));
export const PRODUCT_COLORS = Object.keys(COLOR_SWATCHES);

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SUPPLIER_ORDER_PLACED",
  "SUPPLIER_PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
] as const;

export const PAYMENT_STATUSES = ["UNPAID", "PENDING", "PAID", "REFUNDED"] as const;

export const PAGE_SIZE = 12;
export const ADMIN_PAGE_SIZE = 20;

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export const SITE_NAME_FALLBACK = "Gabes Fashion";
