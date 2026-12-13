import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { CART_COOKIE, WISHLIST_COOKIE } from "@/i18n/config";
import type { StoreSettings } from "@/lib/settings";
import type { Locale } from "@/i18n/config";
import { computeTotals, couponDiscount, validateCoupon, lineTotal } from "@/lib/pricing";
import { toNumber } from "@/lib/utils";

const cartInclude = {
  coupon: true,
  items: {
    orderBy: { createdAt: "asc" },
    include: {
      variant: true,
      product: {
        include: {
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          category: true,
          variants: { where: { active: true }, orderBy: [{ size: "asc" }, { color: "asc" }] },
        },
      },
    },
  },
} satisfies Prisma.CartInclude;

export type CartWithItems = Prisma.CartGetPayload<{ include: typeof cartInclude }>;

const wishlistInclude = {
  items: {
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        include: {
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          category: true,
          variants: { where: { active: true } },
        },
      },
    },
  },
} satisfies Prisma.WishlistInclude;

export type WishlistWithItems = Prisma.WishlistGetPayload<{ include: typeof wishlistInclude }>;

const ONE_YEAR = 60 * 60 * 24 * 365;

function cookieOptions(maxAge = ONE_YEAR) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export async function getCartToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(CART_COOKIE)?.value ?? null;
}

export async function getWishlistToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(WISHLIST_COOKIE)?.value ?? null;
}

export const getRequestCart = cache(async (): Promise<CartWithItems | null> => {
  const token = await getCartToken();
  if (!token) return null;
  return prisma.cart.findUnique({ where: { token }, include: cartInclude });
});

export const getRequestWishlist = cache(async (): Promise<WishlistWithItems | null> => {
  const token = await getWishlistToken();
  if (!token) return null;
  return prisma.wishlist.findUnique({ where: { token }, include: wishlistInclude });
});

export async function getOrCreateCart(): Promise<CartWithItems> {
  const token = await getCartToken();
  if (token) {
    const existing = await prisma.cart.findUnique({ where: { token }, include: cartInclude });
    if (existing) return existing;
  }
  const newToken = randomUUID();
  const created = await prisma.cart.create({ data: { token: newToken }, include: cartInclude });
  const store = await cookies();
  store.set(CART_COOKIE, newToken, cookieOptions());
  return created;
}

export async function getOrCreateWishlist(): Promise<WishlistWithItems> {
  const token = await getWishlistToken();
  if (token) {
    const existing = await prisma.wishlist.findUnique({ where: { token }, include: wishlistInclude });
    if (existing) return existing;
  }
  const newToken = randomUUID();
  const created = await prisma.wishlist.create({ data: { token: newToken }, include: wishlistInclude });
  const store = await cookies();
  store.set(WISHLIST_COOKIE, newToken, cookieOptions());
  return created;
}

export const getCartCount = cache(async (): Promise<number> => {
  const token = await getCartToken();
  if (!token) return 0;
  const result = await prisma.cartItem.aggregate({
    where: { cart: { token } },
    _sum: { quantity: true },
  });
  return result._sum.quantity ?? 0;
});

export const getWishlistCount = cache(async (): Promise<number> => {
  const token = await getWishlistToken();
  if (!token) return 0;
  return prisma.wishlistItem.count({ where: { wishlist: { token } } });
});

export type CartLine = {
  itemId: string;
  productId: string;
  slug: string;
  name: string;
  sku: string;
  image: string | null;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  available: boolean;
  reason: "ok" | "unavailable" | "discontinued" | "stock";
  stock: number | null;
  inventoryMode: "ON_DEMAND" | "STOCKED";
  variants: { id: string; size: string; color: string; available: boolean }[];
};

export type CartSummary = {
  cartId: string;
  token: string;
  lines: CartLine[];
  count: number;
  subtotal: number;
  discountTotal: number;
  deliveryFee: number;
  total: number;
  coupon: { code: string; valid: boolean; discount: number } | null;
  allAvailable: boolean;
};

export function summarizeCart(
  cart: CartWithItems | null,
  locale: Locale,
  settings: StoreSettings,
): CartSummary {
  if (!cart) {
    return {
      cartId: "",
      token: "",
      lines: [],
      count: 0,
      subtotal: 0,
      discountTotal: 0,
      deliveryFee: 0,
      total: 0,
      coupon: null,
      allAvailable: true,
    };
  }

  const lines: CartLine[] = cart.items.map((item) => {
    const product = item.product;
    const variant = item.variant;
    const unitPrice = toNumber(variant.priceOverride ?? product.price);
    let reason: CartLine["reason"] = "ok";
    if (!product.active || product.availability === "DISCONTINUED" || variant.availability === "DISCONTINUED") {
      reason = "discontinued";
    } else if (
      product.availability === "TEMPORARILY_UNAVAILABLE" ||
      variant.availability === "TEMPORARILY_UNAVAILABLE" ||
      !variant.active
    ) {
      reason = "unavailable";
    } else if (product.inventoryMode === "STOCKED" && variant.stock < item.quantity) {
      reason = "stock";
    }
    return {
      itemId: item.id,
      productId: product.id,
      slug: product.slug,
      name: locale === "ar" ? product.nameAr : product.nameFr,
      sku: product.sku,
      image: product.images[0]?.url ?? null,
      size: variant.size,
      color: variant.color,
      quantity: item.quantity,
      unitPrice,
      lineTotal: lineTotal(unitPrice, item.quantity),
      available: reason === "ok",
      reason,
      stock: product.inventoryMode === "STOCKED" ? variant.stock : null,
      inventoryMode: product.inventoryMode,
      variants: product.variants.map((v) => ({
        id: v.id,
        size: v.size,
        color: v.color,
        available:
          v.availability === "AVAILABLE_TO_ORDER" &&
          (product.inventoryMode !== "STOCKED" || v.stock > 0),
      })),
    };
  });

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const couponValidation = cart.coupon ? validateCoupon(subtotal, cart.coupon) : null;
  const couponValid = Boolean(cart.coupon && couponValidation?.valid);
  const discountTotal = couponValid && cart.coupon ? couponDiscount(subtotal, cart.coupon) : 0;
  const totals = computeTotals({
    items: lines.map((line) => ({ unitPrice: line.unitPrice, quantity: line.quantity })),
    coupon: couponValid ? cart.coupon : null,
    governorate: null,
    delivery: settings.delivery,
  });

  return {
    cartId: cart.id,
    token: cart.token,
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotal,
    discountTotal,
    deliveryFee: totals.deliveryFee,
    total: totals.total,
    coupon: cart.coupon
      ? {
          code: cart.coupon.code,
          valid: couponValid,
          discount: discountTotal,
        }
      : null,
    allAvailable: lines.every((line) => line.available),
  };
}

export async function removeExpiredGuestCarts(): Promise<void> {
  const cutoff = new Date(Date.now() - 1000 * 60 * 60 * 24 * 90);
  await prisma.cart.deleteMany({ where: { updatedAt: { lt: cutoff }, customerId: null } });
}
