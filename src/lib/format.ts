import type { Locale } from "@/i18n/config";

const CURRENCY_LABEL: Record<Locale, string> = {
  fr: "DT",
  ar: "د.ت",
};

export function formatMoney(value: number | string, locale: Locale = "fr", decimals = 3): string {
  const numeric = typeof value === "string" ? Number(value) : value;
  const safe = Number.isFinite(numeric) ? numeric : 0;
  const formatter = new Intl.NumberFormat(locale === "ar" ? "ar-TN" : "fr-TN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${formatter.format(safe)} ${CURRENCY_LABEL[locale]}`;
}

export function formatMoneyShort(value: number | string, locale: Locale = "fr"): string {
  const numeric = typeof value === "string" ? Number(value) : value;
  const decimals = Number.isInteger(numeric) ? 0 : 3;
  return formatMoney(numeric, locale, decimals);
}

export function formatNumber(value: number, locale: Locale = "fr"): string {
  return new Intl.NumberFormat(locale === "ar" ? "ar-TN" : "fr-TN").format(value);
}

export function formatDate(
  value: Date | string,
  locale: Locale = "fr",
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-TN" : "fr-TN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...options,
  }).format(date);
}

export function formatDateTime(value: Date | string, locale: Locale = "fr"): string {
  return formatDate(value, locale, { hour: "2-digit", minute: "2-digit" });
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

export function discountLabel(price: number, compareAt?: number | null): number {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}
