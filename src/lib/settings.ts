import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { GOVERNORATES } from "@/lib/constants";
import type { Locale } from "@/i18n/config";

export type StoreSettings = {
  store: {
    nameFr: string;
    nameAr: string;
    taglineFr: string;
    taglineAr: string;
    announcementFr: string;
    announcementAr: string;
    logoUrl: string;
    phone: string;
    email: string;
    whatsapp: string;
    addressFr: string;
    addressAr: string;
    instagram: string;
    facebook: string;
    tiktok: string;
  };
  delivery: {
    defaultFee: number;
    freeThreshold: number;
    fees: Record<string, number>;
    estimateFr: string;
    estimateAr: string;
    codEnabled: boolean;
    onlineEnabled: boolean;
    onlineNoteFr: string;
    onlineNoteAr: string;
  };
  legal: {
    returnDays: number;
  };
  seo: {
    titleFr: string;
    titleAr: string;
    descriptionFr: string;
    descriptionAr: string;
  };
};

export const defaultStoreSettings: StoreSettings = {
  store: {
    nameFr: "Gabes Fashion",
    nameAr: "قابس فاشن",
    taglineFr: "Mode indépendante, sélectionnée à Gabès",
    taglineAr: "أزياء مستقلة، مختارة في قابس",
    announcementFr: "Livraison dans les 24 gouvernorats · Paiement à la livraison",
    announcementAr: "توصيل إلى الولايات الـ24 · الدفع عند الاستلام",
    logoUrl: "",
    phone: "+216 20 000 000",
    email: "bonjour@gabesfashion.tn",
    whatsapp: "+21620000000",
    addressFr: "Avenue Habib Bourguiba, Gabès, Tunisie",
    addressAr: "شارع الحبيب بورقيبة، قابس، تونس",
    instagram: "",
    facebook: "",
    tiktok: "",
  },
  delivery: {
    defaultFee: 8,
    freeThreshold: 199,
    fees: Object.fromEntries(GOVERNORATES.map((g) => [g.code, g.defaultFee])),
    estimateFr: "2 à 5 jours ouvrés",
    estimateAr: "2 إلى 5 أيام عمل",
    codEnabled: true,
    onlineEnabled: false,
    onlineNoteFr: "Le paiement en ligne sera bientôt disponible.",
    onlineNoteAr: "الدفع الإلكتروني سيتوفر قريباً.",
  },
  legal: { returnDays: 7 },
  seo: {
    titleFr: "Gabes Fashion — Mode indépendante à Gabès, Tunisie",
    titleAr: "قابس فاشن — أزياء مستقلة في قابس، تونس",
    descriptionFr:
      "Boutique de mode indépendante à Gabès. Une sélection de vêtements, chaussures, sacs et accessoires, livrés dans toute la Tunisie.",
    descriptionAr:
      "متجر أزياء مستقل في قابس. تشكيلة ملابس وأحذية وحقائب وإكسسوارات، توصيل إلى كامل تونس.",
  },
};

type GroupKey = keyof StoreSettings;

const GROUP_DEFAULT: Record<GroupKey, GroupKey> = {
  store: "store",
  delivery: "delivery",
  legal: "legal",
  seo: "seo",
};

function mergeGroup<K extends GroupKey>(key: K, raw: unknown): StoreSettings[K] {
  const base = defaultStoreSettings[key];
  if (!raw || typeof raw !== "object") return base;
  if (Array.isArray(raw)) return base;
  return { ...base, ...(raw as object) } as StoreSettings[K];
}

export const getStoreSettings = cache(async (): Promise<StoreSettings> => {
  try {
    const rows = await prisma.storeSetting.findMany();
    const settings = structuredClone(defaultStoreSettings);
    for (const row of rows) {
      const key = GROUP_DEFAULT[row.key as GroupKey];
      if (!key) continue;
      Object.assign(settings[key], mergeGroup(key, row.value));
    }
    return settings;
  } catch {
    return defaultStoreSettings;
  }
});

export function storeName(settings: StoreSettings, locale: Locale): string {
  return locale === "ar" ? settings.store.nameAr : settings.store.nameFr;
}

export function storeTagline(settings: StoreSettings, locale: Locale): string {
  return locale === "ar" ? settings.store.taglineAr : settings.store.taglineFr;
}

export function storeAddress(settings: StoreSettings, locale: Locale): string {
  return locale === "ar" ? settings.store.addressAr : settings.store.addressFr;
}

export function sanitizeWhatsAppNumber(input: string): string {
  const digits = input.replace(/[^\d]/g, "");
  if (digits.startsWith("00")) return digits.slice(2);
  return digits;
}

export function whatsappLink(settings: StoreSettings, message: string): string {
  const number = sanitizeWhatsAppNumber(settings.store.whatsapp);
  if (!number) return "";
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function deliveryFeeFor(
  settings: StoreSettings,
  governorate: string,
  subtotalAfterDiscount: number,
): number {
  if (settings.delivery.freeThreshold > 0 && subtotalAfterDiscount >= settings.delivery.freeThreshold) {
    return 0;
  }
  return settings.delivery.fees[governorate] ?? settings.delivery.defaultFee;
}
