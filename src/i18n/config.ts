export const LOCALE_COOKIE = "gfs_locale";
export const CART_COOKIE = "gfs_cart";
export const WISHLIST_COOKIE = "gfs_wishlist";
export const SESSION_COOKIE = "gfs_admin_session";

export const locales = ["fr", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

export function dirFor(locale: Locale): "ltr" | "rtl" {
  return locale === "ar" ? "rtl" : "ltr";
}

export const localeNames: Record<Locale, string> = {
  fr: "Français",
  ar: "العربية",
};

export const localeShort: Record<Locale, string> = {
  fr: "FR",
  ar: "AR",
};
