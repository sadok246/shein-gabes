import { roundMoney } from "@/lib/utils";

export type PricingItem = {
  unitPrice: number;
  quantity: number;
};

export type CouponLike = {
  type: "PERCENTAGE" | "FIXED";
  value: number;
  minOrder?: number | null;
  active?: boolean;
  startsAt?: Date | string | null;
  expiresAt?: Date | string | null;
  usageLimit?: number | null;
  usedCount?: number | null;
};

export type DeliveryRules = {
  defaultFee: number;
  freeThreshold: number;
  fees: Record<string, number>;
};

export type CouponValidation =
  | { valid: true }
  | { valid: false; reason: "inactive" | "not_started" | "expired" | "limit" | "min_order" };

function toDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function lineTotal(unitPrice: number, quantity: number): number {
  return roundMoney(Math.max(0, unitPrice) * Math.max(0, Math.floor(quantity)));
}

export function computeSubtotal(items: PricingItem[]): number {
  return roundMoney(
    items.reduce((sum, item) => sum + Math.max(0, item.unitPrice) * Math.max(0, Math.floor(item.quantity)), 0),
  );
}

export function validateCoupon(
  subtotal: number,
  coupon: CouponLike,
  now: Date = new Date(),
): CouponValidation {
  if (coupon.active === false) return { valid: false, reason: "inactive" };
  const startsAt = toDate(coupon.startsAt);
  if (startsAt && startsAt.getTime() > now.getTime()) return { valid: false, reason: "not_started" };
  const expiresAt = toDate(coupon.expiresAt);
  if (expiresAt && expiresAt.getTime() < now.getTime()) return { valid: false, reason: "expired" };
  if (coupon.usageLimit != null && (coupon.usedCount ?? 0) >= coupon.usageLimit) {
    return { valid: false, reason: "limit" };
  }
  if (coupon.minOrder != null && subtotal < coupon.minOrder) {
    return { valid: false, reason: "min_order" };
  }
  return { valid: true };
}

export function couponDiscount(
  subtotal: number,
  coupon: CouponLike | null | undefined,
  now: Date = new Date(),
): number {
  if (!coupon) return 0;
  const validation = validateCoupon(subtotal, coupon, now);
  if (!validation.valid) return 0;
  const base = Math.max(0, subtotal);
  if (coupon.type === "PERCENTAGE") {
    const percentage = Math.min(100, Math.max(0, coupon.value));
    return roundMoney(Math.min(base, (base * percentage) / 100));
  }
  return roundMoney(Math.min(base, Math.max(0, coupon.value)));
}

export function deliveryFee(
  subtotalAfterDiscount: number,
  governorate: string | null | undefined,
  rules: DeliveryRules,
): number {
  if (rules.freeThreshold > 0 && subtotalAfterDiscount >= rules.freeThreshold) return 0;
  if (!governorate) return roundMoney(Math.max(0, rules.defaultFee));
  return roundMoney(Math.max(0, rules.fees[governorate] ?? rules.defaultFee));
}

export type OrderTotals = {
  subtotal: number;
  discountTotal: number;
  deliveryFee: number;
  total: number;
};

export function computeTotals(input: {
  items: PricingItem[];
  coupon?: CouponLike | null;
  governorate?: string | null;
  delivery: DeliveryRules;
  now?: Date;
}): OrderTotals {
  const subtotal = computeSubtotal(input.items);
  const discountTotal = couponDiscount(subtotal, input.coupon, input.now);
  const afterDiscount = roundMoney(Math.max(0, subtotal - discountTotal));
  const fee = deliveryFee(afterDiscount, input.governorate, input.delivery);
  return {
    subtotal,
    discountTotal,
    deliveryFee: fee,
    total: roundMoney(afterDiscount + fee),
  };
}

export function computeCost(items: { supplierCost: number; quantity: number }[]): number {
  return roundMoney(
    items.reduce((sum, item) => sum + Math.max(0, item.supplierCost) * Math.max(0, item.quantity), 0),
  );
}

export function computeProfit(input: {
  revenue: number;
  productCost: number;
  deliveryRevenue?: number;
  deliveryExpense?: number;
  otherExpenses?: number;
  refunds?: number;
}): { grossProfit: number; netProfit: number } {
  const grossProfit = roundMoney(input.revenue - input.productCost);
  const netProfit = roundMoney(
    grossProfit +
      (input.deliveryRevenue ?? 0) -
      (input.deliveryExpense ?? 0) -
      (input.otherExpenses ?? 0) -
      (input.refunds ?? 0),
  );
  return { grossProfit, netProfit };
}

export function marginPercent(profit: number, revenue: number): number {
  if (revenue <= 0) return 0;
  return Math.round((profit / revenue) * 1000) / 10;
}
