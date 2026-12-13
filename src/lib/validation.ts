import { z } from "zod";
import { GOVERNORATE_CODES } from "@/lib/constants";

const governorateEnum = z.enum(GOVERNORATE_CODES as [string, ...string[]]);

export function normalizePhone(input: string): string | null {
  if (!input) return null;
  let digits = input.replace(/[\s\-().]/g, "");
  if (digits.startsWith("+216")) digits = digits.slice(4);
  else if (digits.startsWith("00216")) digits = digits.slice(5);
  else if (digits.startsWith("216") && digits.length === 11) digits = digits.slice(3);
  else if (digits.startsWith("+")) return null;
  if (!/^[2459]\d{7}$/.test(digits)) return null;
  return `+216${digits}`;
}

export const phoneSchema = z
  .string({ required_error: "validation.required" })
  .trim()
  .min(1, "validation.required")
  .refine((value) => normalizePhone(value) !== null, "validation.phone")
  .transform((value) => normalizePhone(value) as string);

export const emailSchema = z
  .string()
  .trim()
  .email("validation.email")
  .max(160, "validation.max")
  .transform((value) => value.toLowerCase());

const optionalEmailSchema = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  emailSchema.optional(),
);

const optionalText = (max: number) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().trim().max(max, "validation.max").optional(),
  );

const boolFromForm = z.preprocess(
  (value) => value === true || value === "true" || value === "on" || value === "1",
  z.boolean(),
);

const numberFromInput = (options?: { min?: number; max?: number; int?: boolean }) =>
  z.preprocess((value) => {
    if (value === "" || value === null || value === undefined) return undefined;
    const normalized = typeof value === "string" ? value.replace(",", ".") : value;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : value;
  }, z.number({ invalid_type_error: "validation.invalid" })
    .min(options?.min ?? 0, "validation.min")
    .max(options?.max ?? 9_999_999, "validation.max")
    .refine((n) => !options?.int || Number.isInteger(n), "validation.invalid"));

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "validation.required").max(200),
});

const strongPassword = z
  .string()
  .min(12, "validation.password")
  .max(200)
  .regex(/[a-z]/, "validation.password")
  .regex(/[A-Z]/, "validation.password")
  .regex(/\d/, "validation.password");

export const setupSchema = z
  .object({
    name: z.string().trim().min(2, "validation.required").max(80),
    email: emailSchema,
    password: strongPassword,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "validation.passwordMatch",
    path: ["confirmPassword"],
  });

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(3, "validation.required").max(90),
  phone: phoneSchema,
  email: optionalEmailSchema,
  governorate: governorateEnum,
  city: z.string().trim().min(2, "validation.required").max(80),
  address: z.string().trim().min(8, "validation.required").max(300),
  deliveryNotes: optionalText(300),
  customerNotes: optionalText(500),
  paymentMethod: z.enum(["CASH_ON_DELIVERY", "ONLINE"], {
    errorMap: () => ({ message: "validation.invalid" }),
  }),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "validation.required" }),
  }),
});

export const trackingSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^GF-\d{6}-[A-Z0-9]{4,8}$/, "validation.invalid"),
  phone: phoneSchema,
});

export const newsletterSchema = z.object({
  email: emailSchema,
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "validation.required").max(80),
  email: optionalEmailSchema,
  phone: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().trim().max(30).optional(),
  ),
  subject: z.string().trim().min(1, "validation.required").max(120),
  message: z.string().trim().min(10, "validation.required").max(2000),
});

export const reviewSchema = z.object({
  productId: z.string().uuid(),
  customerName: z.string().trim().min(2, "validation.required").max(60),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(5, "validation.required").max(1000),
  phone: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().trim().max(30).optional(),
  ),
});

export const productSchema = z.object({
  nameFr: z.string().trim().min(2, "validation.required").max(140),
  nameAr: z.string().trim().min(2, "validation.required").max(140),
  slug: z
    .string()
    .trim()
    .max(90)
    .regex(/^[a-z0-9-]*$/, "validation.invalid")
    .optional()
    .or(z.literal("")),
  sku: z.string().trim().min(2, "validation.required").max(60),
  shortDescriptionFr: optionalText(300),
  shortDescriptionAr: optionalText(300),
  descriptionFr: z.string().trim().min(10, "validation.required").max(8000),
  descriptionAr: z.string().trim().min(10, "validation.required").max(8000),
  categoryId: z.string().uuid("validation.required"),
  price: numberFromInput({ min: 0.001 }),
  compareAtPrice: z.preprocess((value) => {
    if (value === "" || value === null || value === undefined) return undefined;
    const parsed = Number(String(value).replace(",", "."));
    return Number.isFinite(parsed) ? parsed : value;
  }, z.number().min(0, "validation.min").optional()),
  costPrice: z.preprocess((value) => {
    if (value === "" || value === null || value === undefined) return 0;
    const parsed = Number(String(value).replace(",", "."));
    return Number.isFinite(parsed) ? parsed : value;
  }, z.number().min(0, "validation.min")),
  discountPercent: z.preprocess((value) => {
    if (value === "" || value === null || value === undefined) return undefined;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : value;
  }, z.number().int().min(0).max(100).optional()),
  supplierUrl: optionalText(500),
  inventoryMode: z.enum(["ON_DEMAND", "STOCKED"]),
  availability: z.enum(["AVAILABLE_TO_ORDER", "TEMPORARILY_UNAVAILABLE", "DISCONTINUED"]),
  active: boolFromForm,
  featured: boolFromForm,
  isNew: boolFromForm,
  sizeGuide: optionalText(4000),
  deliveryInfoFr: optionalText(800),
  deliveryInfoAr: optionalText(800),
  internalNotes: optionalText(2000),
});

export const categorySchema = z.object({
  nameFr: z.string().trim().min(2, "validation.required").max(80),
  nameAr: z.string().trim().min(2, "validation.required").max(80),
  slug: z
    .string()
    .trim()
    .max(90)
    .regex(/^[a-z0-9-]*$/, "validation.invalid")
    .optional()
    .or(z.literal("")),
  parentId: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().uuid().optional(),
  ),
  descriptionFr: optionalText(1000),
  descriptionAr: optionalText(1000),
  imageUrl: optionalText(500),
  sortOrder: numberFromInput({ int: true }),
  active: boolFromForm,
});

export const supplierSchema = z.object({
  name: z.string().trim().min(2, "validation.required").max(120),
  contactName: optionalText(120),
  phone: optionalText(30),
  email: optionalEmailSchema,
  website: optionalText(300),
  notes: optionalText(2000),
  active: boolFromForm,
});

export const bannerSchema = z.object({
  titleFr: z.string().trim().min(2, "validation.required").max(140),
  titleAr: z.string().trim().min(2, "validation.required").max(140),
  subtitleFr: optionalText(240),
  subtitleAr: optionalText(240),
  imageUrl: z.string().trim().min(1, "validation.required").max(500),
  link: optionalText(300),
  position: z.enum(["HERO", "PROMO", "CATEGORY"]),
  active: boolFromForm,
  sortOrder: numberFromInput({ int: true }),
});

export const couponSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .min(3, "validation.required")
      .max(30)
      .regex(/^[A-Z0-9_-]+$/, "validation.invalid"),
    type: z.enum(["PERCENTAGE", "FIXED"]),
    value: numberFromInput({ min: 0.001 }),
    minOrder: z.preprocess(
      (value) => (value === "" || value == null ? undefined : Number(String(value).replace(",", "."))),
      z.number().min(0).optional(),
    ),
    startsAt: optionalText(40),
    expiresAt: optionalText(40),
    usageLimit: z.preprocess(
      (value) => (value === "" || value == null ? undefined : Number(value)),
      z.number().int().min(1).optional(),
    ),
    active: boolFromForm,
  })
  .refine((data) => data.type !== "PERCENTAGE" || data.value <= 100, {
    message: "validation.max",
    path: ["value"],
  });

export const expenseSchema = z.object({
  type: z.enum(["PURCHASE", "DELIVERY", "OTHER", "REFUND"]),
  amount: numberFromInput({ min: 0.001 }),
  description: z.string().trim().min(2, "validation.required").max(300),
  date: optionalText(40),
  orderId: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().uuid().optional(),
  ),
});

export const orderStatusSchema = z.object({
  orderId: z.string().uuid(),
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "SUPPLIER_ORDER_PLACED",
    "SUPPLIER_PROCESSING",
    "SHIPPED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
    "RETURNED",
  ]),
  note: optionalText(500),
});

export const paymentStatusSchema = z.object({
  orderId: z.string().uuid(),
  status: z.enum(["UNPAID", "PENDING", "PAID", "REFUNDED"]),
  reference: optionalText(120),
});

export const userSchema = z.object({
  name: z.string().trim().min(2, "validation.required").max(80),
  email: emailSchema,
  password: strongPassword,
  role: z.enum(["ADMIN", "STAFF"]),
});

export const userUpdateSchema = z.object({
  userId: z.string().uuid(),
  name: z.string().trim().min(2, "validation.required").max(80),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "STAFF"]),
  active: boolFromForm,
});

export const passwordResetSchema = z.object({
  userId: z.string().uuid(),
  password: strongPassword,
});

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const flat = error.flatten().fieldErrors;
  const result: Record<string, string> = {};
  for (const [key, messages] of Object.entries(flat)) {
    if (messages && messages[0]) result[key] = messages[0];
  }
  if (Object.keys(result).length === 0) result._form = "validation.invalid";
  return result;
}

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ProductInput = z.infer<typeof productSchema>;
