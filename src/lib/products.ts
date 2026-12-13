import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { PAGE_SIZE } from "@/lib/constants";
import type { Locale } from "@/i18n/config";

export const productCardInclude = {
  images: { orderBy: { sortOrder: "asc" as const } },
  variants: { where: { active: true }, orderBy: { size: "asc" as const } },
  category: true,
} satisfies Prisma.ProductInclude;

export type ProductCard = Prisma.ProductGetPayload<{ include: typeof productCardInclude }>;

export function localizedProductName(
  product: { nameFr: string; nameAr: string },
  locale: Locale,
): string {
  return locale === "ar" ? product.nameAr : product.nameFr;
}

export function productMinPrice(product: { price: Prisma.Decimal | number; variants?: { priceOverride: Prisma.Decimal | number | null }[] }): number {
  const base = Number(product.price);
  if (!product.variants?.length) return base;
  const overrides = product.variants
    .map((variant) => variant.priceOverride)
    .filter((value): value is NonNullable<typeof value> => value !== null && value !== undefined)
    .map(Number);
  return Math.min(base, ...overrides);
}

export function isProductAvailable(product: ProductCard): boolean {
  if (!product.active || product.availability !== "AVAILABLE_TO_ORDER") return false;
  return product.variants.some(
    (variant) =>
      variant.active &&
      variant.availability === "AVAILABLE_TO_ORDER" &&
      (product.inventoryMode !== "STOCKED" || variant.stock > 0),
  );
}

export type SortValue = "newest" | "oldest" | "price-asc" | "price-desc" | "discount" | "popular";

export type ShopFilters = {
  q: string;
  category: string;
  subcategory: string;
  min: number | null;
  max: number | null;
  sizes: string[];
  colors: string[];
  availability: string;
  discountOnly: boolean;
  sort: SortValue;
  page: number;
};

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function arrayValue(value: string | string[] | undefined): string[] {
  if (Array.isArray(value)) return value.filter(Boolean);
  return value ? [value] : [];
}

export function parseShopFilters(params: Record<string, string | string[] | undefined>): ShopFilters {
  const pageNumber = Number(first(params.page));
  const min = Number(first(params.min));
  const max = Number(first(params.max));
  const sort = first(params.sort) as SortValue;
  const allowedSort: SortValue[] = ["newest", "oldest", "price-asc", "price-desc", "discount", "popular"];
  return {
    q: first(params.q).trim().slice(0, 100),
    category: first(params.category).trim(),
    subcategory: first(params.subcategory).trim(),
    min: Number.isFinite(min) && min > 0 ? min : null,
    max: Number.isFinite(max) && max > 0 ? max : null,
    sizes: arrayValue(params.size).slice(0, 12),
    colors: arrayValue(params.color).slice(0, 12),
    availability: first(params.availability),
    discountOnly: first(params.discount) === "1",
    sort: allowedSort.includes(sort) ? sort : "newest",
    page: Number.isFinite(pageNumber) && pageNumber > 0 ? Math.floor(pageNumber) : 1,
  };
}

function sortOrder(sort: SortValue): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "oldest":
      return [{ createdAt: "asc" }];
    case "price-asc":
      return [{ price: "asc" }, { createdAt: "desc" }];
    case "price-desc":
      return [{ price: "desc" }, { createdAt: "desc" }];
    case "discount":
      return [{ discountPercent: "desc" }, { createdAt: "desc" }];
    case "popular":
      return [{ soldCount: "desc" }, { createdAt: "desc" }];
    default:
      return [{ createdAt: "desc" }];
  }
}

export function buildProductWhere(filters: ShopFilters): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = { active: true };
  if (filters.category) {
    where.category = filters.subcategory
      ? { slug: filters.subcategory }
      : { OR: [{ slug: filters.category }, { parent: { slug: filters.category } }] };
  }
  if (filters.q) {
    where.OR = [
      { nameFr: { contains: filters.q, mode: "insensitive" } },
      { nameAr: { contains: filters.q, mode: "insensitive" } },
      { sku: { contains: filters.q, mode: "insensitive" } },
      { shortDescriptionFr: { contains: filters.q, mode: "insensitive" } },
      { shortDescriptionAr: { contains: filters.q, mode: "insensitive" } },
    ];
  }
  if (filters.min !== null || filters.max !== null) {
    where.price = {};
    if (filters.min !== null) where.price.gte = filters.min;
    if (filters.max !== null) where.price.lte = filters.max;
  }
  if (filters.sizes.length) {
    where.variants = {
      some: { active: true, size: { in: filters.sizes }, availability: "AVAILABLE_TO_ORDER" },
    };
  }
  if (filters.colors.length) {
    where.AND = [
      {
        variants: {
          some: { active: true, color: { in: filters.colors }, availability: "AVAILABLE_TO_ORDER" },
        },
      },
    ];
  }
  if (filters.availability && ["AVAILABLE_TO_ORDER", "TEMPORARILY_UNAVAILABLE", "DISCONTINUED"].includes(filters.availability)) {
    where.availability = filters.availability as "AVAILABLE_TO_ORDER" | "TEMPORARILY_UNAVAILABLE" | "DISCONTINUED";
  } else {
    where.availability = { not: "DISCONTINUED" };
  }
  if (filters.discountOnly) {
    where.OR = [
      ...(where.OR ?? []),
      { discountPercent: { gt: 0 } },
      { compareAtPrice: { not: null } },
    ];
  }
  return where;
}

export async function getShopProducts(filters: ShopFilters) {
  const where = buildProductWhere(filters);
  const take = PAGE_SIZE;
  const skip = (filters.page - 1) * take;
  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      include: productCardInclude,
      orderBy: sortOrder(filters.sort),
      skip,
      take,
    }),
    prisma.product.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / take));
  return { products, total, pages, page: Math.min(filters.page, pages), pageSize: take };
}

export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findFirst({
    where: { slug, active: true },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      variants: { where: { active: true }, orderBy: [{ size: "asc" }, { color: "asc" }] },
      category: { include: { parent: true } },
      suppliers: { include: { supplier: true } },
      reviews: { where: { approved: true }, orderBy: { createdAt: "desc" }, take: 10 },
    },
  });
  if (!product) return null;
  await prisma.product.update({ where: { id: product.id }, data: { views: { increment: 1 } } }).catch(() => undefined);
  return product;
}

export async function getRelatedProducts(productId: string, categoryId: string) {
  return prisma.product.findMany({
    where: {
      id: { not: productId },
      categoryId,
      active: true,
      availability: { not: "DISCONTINUED" },
    },
    include: productCardInclude,
    orderBy: { soldCount: "desc" },
    take: 4,
  });
}

export async function getActiveCategories() {
  return prisma.category.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { nameFr: "asc" }],
    include: { children: { where: { active: true }, orderBy: { sortOrder: "asc" } } },
  });
}

export async function getCategoryBySlug(slug: string) {
  return prisma.category.findFirst({
    where: { slug, active: true },
    include: { children: { where: { active: true }, orderBy: { sortOrder: "asc" } }, parent: true },
  });
}

export async function getNewArrivals(limit = 8) {
  return prisma.product.findMany({
    where: { active: true, isNew: true, availability: "AVAILABLE_TO_ORDER" },
    include: productCardInclude,
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getBestSellers(limit = 8) {
  return prisma.product.findMany({
    where: { active: true, availability: "AVAILABLE_TO_ORDER" },
    include: productCardInclude,
    orderBy: [{ soldCount: "desc" }, { createdAt: "desc" }],
    take: limit,
  });
}

export async function getFeaturedProducts(limit = 8) {
  return prisma.product.findMany({
    where: { active: true, featured: true, availability: "AVAILABLE_TO_ORDER" },
    include: productCardInclude,
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getActiveBanners(position: "HERO" | "PROMO" | "CATEGORY") {
  const now = new Date();
  return prisma.banner.findMany({
    where: {
      position,
      active: true,
      AND: [
        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
      ],
    },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getHomepageSections() {
  return prisma.homepageSection.findMany({ orderBy: { sortOrder: "asc" } });
}

export async function getProductsForSitemap() {
  return prisma.product.findMany({
    where: { active: true },
    select: { slug: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
    take: 5000,
  });
}

export async function getCategoriesForSitemap() {
  return prisma.category.findMany({
    where: { active: true },
    select: { slug: true, updatedAt: true },
  });
}
