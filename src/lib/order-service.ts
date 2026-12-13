import "server-only";
import { randomUUID } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { computeTotals, validateCoupon, couponDiscount, lineTotal } from "@/lib/pricing";
import { roundMoney, uniqueId } from "@/lib/utils";
import { toNumber } from "@/lib/utils";
import type { CheckoutInput } from "@/lib/validation";
import type { CartWithItems } from "@/lib/cart";
import type { StoreSettings } from "@/lib/settings";

export class OrderError extends Error {
  code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

function orderNumberCandidate(): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `GF-${y}${m}${d}-${uniqueId(4)}`;
}

async function nextOrderNumber(tx: Prisma.TransactionClient): Promise<string> {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const candidate = orderNumberCandidate();
    const existing = await tx.order.findUnique({ where: { orderNumber: candidate }, select: { id: true } });
    if (!existing) return candidate;
  }
  throw new OrderError("checkout.errors.generic");
}

const orderCartInclude = {
  coupon: true,
  items: {
    include: {
      variant: true,
      product: { include: { images: { orderBy: { sortOrder: "asc" as const }, take: 1 } } },
    },
  },
} satisfies Prisma.CartInclude;

export type PlacedOrder = {
  orderId: string;
  orderNumber: string;
  publicToken: string;
  total: number;
  customerEmail: string | null;
  customerName: string;
  phone: string;
};

export async function placeOrder(input: {
  cartToken: string;
  data: CheckoutInput;
  settings: StoreSettings;
}): Promise<PlacedOrder> {
  const { data, settings } = input;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await prisma.$transaction(async (tx) => {
        const cart = await tx.cart.findUnique({
          where: { token: input.cartToken },
          include: orderCartInclude,
        });
        if (!cart || cart.items.length === 0) throw new OrderError("checkout.errors.cartEmpty");

        const pricedItems: {
          item: (typeof cart.items)[number];
          unitPrice: number;
          cost: number;
          quantity: number;
          line: number;
        }[] = [];

        for (const item of cart.items) {
          const product = item.product;
          const variant = item.variant;
          if (!product.active || product.availability === "DISCONTINUED" || variant.availability === "DISCONTINUED") {
            throw new OrderError("checkout.errors.unavailable");
          }
          if (
            product.availability === "TEMPORARILY_UNAVAILABLE" ||
            variant.availability === "TEMPORARILY_UNAVAILABLE" ||
            !variant.active
          ) {
            throw new OrderError("checkout.errors.unavailable");
          }
          const quantity = Math.min(10, Math.max(1, Math.floor(item.quantity)));
          if (product.inventoryMode === "STOCKED") {
            const updated = await tx.productVariant.updateMany({
              where: { id: variant.id, stock: { gte: quantity } },
              data: { stock: { decrement: quantity } },
            });
            if (updated.count === 0) throw new OrderError("checkout.errors.stock");
          }
          const unitPrice = roundMoney(toNumber(variant.priceOverride ?? product.price));
          pricedItems.push({
            item,
            unitPrice,
            cost: roundMoney(toNumber(product.costPrice)),
            quantity,
            line: lineTotal(unitPrice, quantity),
          });
        }

        const subtotal = roundMoney(pricedItems.reduce((sum, item) => sum + item.line, 0));
        if (cart.coupon) {
          const validation = validateCoupon(subtotal, cart.coupon);
          if (!validation.valid) throw new OrderError("checkout.errors.coupon");
        }
        const discountTotal = cart.coupon ? couponDiscount(subtotal, cart.coupon) : 0;
        const totals = computeTotals({
          items: pricedItems.map((item) => ({ unitPrice: item.unitPrice, quantity: item.quantity })),
          coupon: cart.coupon,
          governorate: data.governorate,
          delivery: settings.delivery,
        });

        if (data.paymentMethod === "ONLINE" && !settings.delivery.onlineEnabled) {
          throw new OrderError("checkout.errors.payment");
        }

        const customer = await tx.customer.upsert({
          where: { phone: data.phone },
          create: {
            name: data.fullName,
            phone: data.phone,
            email: data.email ?? null,
          },
          update: {
            name: data.fullName,
            ...(data.email ? { email: data.email } : {}),
          },
        });

        const existingAddress = await tx.customerAddress.findFirst({
          where: { customerId: customer.id, address: data.address, city: data.city },
        });
        if (existingAddress) {
          await tx.customerAddress.update({
            where: { id: existingAddress.id },
            data: { governorate: data.governorate, notes: data.deliveryNotes ?? null },
          });
        } else {
          await tx.customerAddress.create({
            data: {
              customerId: customer.id,
              governorate: data.governorate,
              city: data.city,
              address: data.address,
              notes: data.deliveryNotes ?? null,
              isDefault: true,
            },
          });
        }

        const orderNumber = await nextOrderNumber(tx);
        const publicToken = randomUUID();
        const estimatedCost = roundMoney(pricedItems.reduce((sum, item) => sum + item.cost * item.quantity, 0));

        const order = await tx.order.create({
          data: {
            orderNumber,
            publicToken,
            customerId: customer.id,
            guestName: data.fullName,
            phone: data.phone,
            email: data.email ?? null,
            governorate: data.governorate,
            city: data.city,
            address: data.address,
            deliveryNotes: data.deliveryNotes ?? null,
            customerNotes: data.customerNotes ?? null,
            status: "PENDING",
            paymentStatus: data.paymentMethod === "ONLINE" ? "PENDING" : "UNPAID",
            paymentMethod: data.paymentMethod,
            subtotal,
            discountTotal,
            deliveryFee: totals.deliveryFee,
            total: totals.total,
            estimatedCost,
            couponId: cart.couponId,
            couponCode: cart.coupon?.code ?? null,
            items: {
              create: pricedItems.map(({ item, unitPrice, cost, quantity, line }) => ({
                productId: item.productId,
                variantId: item.variantId,
                productName: item.product.nameFr,
                productNameAr: item.product.nameAr,
                sku: item.product.sku,
                variantLabel: `${item.variant.size} / ${item.variant.color}`,
                size: item.variant.size,
                color: item.variant.color,
                unitPrice,
                originalPrice: item.product.compareAtPrice,
                supplierCost: cost,
                quantity,
                lineTotal: line,
                imageUrl: item.product.images[0]?.url ?? null,
                supplierUrl: item.product.supplierUrl,
              })),
            },
            statusHistory: {
              create: { status: "PENDING", note: "Commande créée depuis le site" },
            },
            delivery: {
              create: {
                governorate: data.governorate,
                city: data.city,
                address: data.address,
                fee: totals.deliveryFee,
                notes: data.deliveryNotes ?? null,
              },
            },
            payments: {
              create: {
                provider: data.paymentMethod,
                status: data.paymentMethod === "ONLINE" ? "PENDING" : "UNPAID",
                amount: totals.total,
              },
            },
          },
        });

        if (cart.couponId) {
          const updated = await tx.coupon.updateMany({
            where: {
              id: cart.couponId,
              active: true,
              OR: [{ usageLimit: null }, { usedCount: { lt: cart.coupon?.usageLimit ?? 0 } }],
            },
            data: { usedCount: { increment: 1 } },
          });
          if (updated.count === 0) throw new OrderError("checkout.errors.coupon");
        }

        for (const priced of pricedItems) {
          await tx.product.update({
            where: { id: priced.item.productId },
            data: { soldCount: { increment: priced.quantity } },
          });
        }

        await tx.cart.delete({ where: { id: cart.id } });

        return {
          orderId: order.id,
          orderNumber: order.orderNumber,
          publicToken: order.publicToken,
          total: totals.total,
          customerEmail: data.email ?? null,
          customerName: data.fullName,
          phone: data.phone,
        };
      });
    } catch (error) {
      if (error instanceof OrderError) throw error;
      const isUniqueCollision =
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code?: string }).code === "P2002";
      if (isUniqueCollision && attempt < 2) continue;
      console.error("Order creation failed", error);
      throw new OrderError("checkout.errors.generic");
    }
  }
  throw new OrderError("checkout.errors.generic");
}
