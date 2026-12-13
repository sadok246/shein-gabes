import "server-only";
import { prisma } from "@/lib/prisma";
import { governorateLabel } from "@/lib/constants";
import type { Locale } from "@/i18n/config";

export const trackingOrderSelect = {
  id: true,
  orderNumber: true,
  status: true,
  paymentStatus: true,
  paymentMethod: true,
  governorate: true,
  city: true,
  total: true,
  subtotal: true,
  deliveryFee: true,
  discountTotal: true,
  createdAt: true,
  confirmedAt: true,
  deliveredAt: true,
  items: {
    select: {
      id: true,
      productName: true,
      productNameAr: true,
      variantLabel: true,
      quantity: true,
      unitPrice: true,
      lineTotal: true,
      imageUrl: true,
      sku: true,
    },
  },
  statusHistory: {
    select: { id: true, status: true, note: true, createdAt: true },
    orderBy: { createdAt: "asc" as const },
  },
  delivery: {
    select: { carrier: true, trackingNumber: true, shippedAt: true, deliveredAt: true },
  },
} satisfies {
  [key: string]: unknown;
};

export async function findOrderForTracking(orderNumber: string, phone: string) {
  return prisma.order.findFirst({
    where: { orderNumber: orderNumber.toUpperCase(), phone },
    select: trackingOrderSelect,
  });
}

export function localizedOrderItemName(
  item: { productName: string; productNameAr: string | null },
  locale: Locale,
): string {
  return locale === "ar" ? item.productNameAr || item.productName : item.productName;
}

export function deliveryAddressLabel(order: { governorate: string; city: string }, locale: Locale): string {
  return `${order.city}, ${governorateLabel(order.governorate, locale)}`;
}

export async function getOrderByIdForAdmin(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      customer: true,
      items: true,
      statusHistory: { include: { changedBy: { select: { name: true } } }, orderBy: { createdAt: "asc" } },
      payments: { orderBy: { createdAt: "desc" } },
      delivery: true,
      notifications: { orderBy: { createdAt: "desc" } },
    },
  });
}

export async function getOrderByNumberForAdmin(orderNumber: string) {
  return prisma.order.findUnique({
    where: { orderNumber },
    include: {
      customer: true,
      items: true,
      statusHistory: { include: { changedBy: { select: { name: true } } }, orderBy: { createdAt: "asc" } },
      payments: true,
      delivery: true,
    },
  });
}
