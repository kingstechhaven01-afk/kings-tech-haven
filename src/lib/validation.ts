import { z } from "zod";
import { AD_SLOTS, BOOKING_MODES, BOOKING_STATUSES, BOOKING_TIMES, NIGERIAN_STATES, ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES, PRODUCT_CONDITIONS, PRODUCT_STATUSES, SERVICE_CATEGORIES, SERVICE_PRICE_TYPES } from "./constants";

const phone = z
  .string()
  .trim()
  .min(7, "Enter a valid phone number")
  .max(20)
  .regex(/^[+\d][\d\s-]{6,}$/, "Enter a valid phone number");
/** Birthday: day + month, year optional. Used at signup, in the profile and (optionally) at checkout. */
export const birthdaySchema = z.object({
  day: z.coerce.number().int().min(1, "Choose a day").max(31),
  month: z.coerce.number().int().min(1, "Choose a month").max(12),
  year: z.preprocess((v) => (v === "" || v === null || v === undefined ? null : Number(v)), z.number().int().min(1900).max(2100).nullable()).optional(),
});
const password = z.string().min(8, "Password must be at least 8 characters").max(100);

export const registerSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(60),
  lastName: z.string().trim().min(1, "Last name is required").max(60),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  phone: phone.optional().or(z.literal("")),
  password,
  birthday: birthdaySchema.optional().nullable(),
  referralCode: z.string().trim().max(20).optional().or(z.literal("")),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

export const profileSchema = z.object({
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  phone: phone.optional().or(z.literal("")),
  currentPassword: z.string().optional(),
  newPassword: password.optional().or(z.literal("")),
});

export const addressSchema = z.object({
  label: z.string().trim().max(30).default("Home"),
  fullName: z.string().trim().min(2).max(100),
  phone,
  line1: z.string().trim().min(3, "Enter your street address").max(200),
  line2: z.string().trim().max(200).optional().nullable(),
  city: z.string().trim().min(2, "Enter your city").max(80),
  state: z.enum(NIGERIAN_STATES as [string, ...string[]], { message: "Choose a state" }),
  isDefault: z.boolean().optional(),
});

export const cartItemsSchema = z.array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(20) })).max(50);

export const quoteSchema = z.object({
  items: cartItemsSchema,
  couponCode: z.string().trim().max(40).optional().nullable(),
  deliveryMethod: z.enum(["DELIVERY", "PICKUP"]).default("DELIVERY"),
  state: z.string().max(40).optional().nullable(),
  city: z.string().max(80).optional().nullable(),
  usePoints: z.boolean().optional(),
});

export const checkoutSchema = z
  .object({
    items: cartItemsSchema.min(1, "Your cart is empty"),
    couponCode: z.string().trim().max(40).optional().nullable(),
    email: z.string().trim().toLowerCase().email("Enter a valid email address"),
    phone,
    fullName: z.string().trim().min(2, "Enter your full name").max(100),
    deliveryMethod: z.enum(["DELIVERY", "PICKUP"]),
    addressLine1: z.string().trim().max(200).default(""),
    addressLine2: z.string().trim().max(200).optional().nullable(),
    city: z.string().trim().max(80).default(""),
    state: z.string().trim().max(40).default(""),
    deliveryNote: z.string().trim().max(500).optional().nullable(),
    paymentMethod: z.enum(PAYMENT_METHODS),
    saveAddress: z.boolean().optional(),
    birthday: birthdaySchema.optional().nullable(),
    source: z.enum(["WEB", "ANDROID", "IOS"]).optional(),
    usePoints: z.boolean().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.deliveryMethod === "DELIVERY") {
      if (v.addressLine1.length < 3) ctx.addIssue({ code: "custom", path: ["addressLine1"], message: "Enter your delivery address" });
      if (v.city.length < 2) ctx.addIssue({ code: "custom", path: ["city"], message: "Enter your city" });
      if (!NIGERIAN_STATES.includes(v.state)) ctx.addIssue({ code: "custom", path: ["state"], message: "Choose your state" });
    }
  });

// Review photos must be ones uploaded through our own upload endpoint (database store or our Cloudinary).
const reviewPhotoUrl = z
  .string()
  .max(500)
  .refine((u) => u.startsWith("/api/v1/images/") || /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/.+\/kings-tech-haven\/reviews\//.test(u) || u.startsWith("/uploads/reviews/"), "Please upload photos with the photo button.");

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(100).optional(),
  body: z.string().trim().min(10, "Please write at least a short sentence").max(2000),
  images: z.array(reviewPhotoUrl).max(3, "Up to 3 photos").optional(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  phone: z.string().trim().max(20).optional(),
  subject: z.string().trim().min(2).max(150),
  message: z.string().trim().min(10, "Message is too short").max(5000),
});

export const trackSchema = z.object({
  orderNumber: z.string().trim().min(5).max(40),
  contact: z.string().trim().min(5, "Enter the email or phone used for the order").max(100),
});

// ── Admin ──
const optionalInt = z.preprocess((v) => (v === "" || v === null || v === undefined ? null : Number(v)), z.number().int().min(0).nullable());
const optionalNum = z.preprocess((v) => (v === "" || v === null || v === undefined ? null : Number(v)), z.number().min(0).nullable());
const optionalStr = z.preprocess((v) => (v === "" || v === undefined ? null : v), z.string().trim().max(200).nullable());

export const productSchema = z.object({
  name: z.string().trim().min(2).max(200),
  slug: z.string().trim().max(200).optional(),
  sku: z.string().trim().min(2).max(60),
  shortDescription: optionalStr,
  description: z.string().trim().max(10000).optional().nullable(),
  price: z.coerce.number().int().min(0),
  compareAtPrice: optionalInt,
  stock: z.coerce.number().int().min(0),
  lowStockAlert: z.coerce.number().int().min(0).default(3),
  status: z.enum(PRODUCT_STATUSES),
  condition: z.enum(PRODUCT_CONDITIONS),
  categoryId: z.string().min(1, "Choose a category"),
  brandId: optionalStr,
  processor: optionalStr,
  ramGb: optionalInt,
  storageGb: optionalInt,
  screenInches: optionalNum,
  gpu: optionalStr,
  os: optionalStr,
  color: optionalStr,
  specs: z.record(z.string(), z.string()).default({}),
  warrantyMonths: z.coerce.number().int().min(0).max(120),
  warrantyNote: optionalStr,
  isFeatured: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  images: z.array(z.object({ url: z.string().min(1).max(500), alt: z.string().max(200).optional().nullable() })).max(12).default([]),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().max(80).optional(),
  description: optionalStr,
  image: optionalStr,
  parentId: optionalStr,
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const brandSchema = z.object({ name: z.string().trim().min(1).max(80), logo: optionalStr });

export const couponSchema = z.object({
  code: z.string().trim().toUpperCase().min(3).max(40).regex(/^[A-Z0-9_-]+$/, "Use letters, numbers, - or _ only"),
  description: optionalStr,
  type: z.enum(["PERCENT", "FIXED"]),
  value: z.coerce.number().int().min(1),
  minSubtotal: z.coerce.number().int().min(0).default(0),
  maxDiscount: optionalInt,
  usageLimit: optionalInt,
  startsAt: z.preprocess((v) => (v ? new Date(String(v)) : null), z.date().nullable()),
  endsAt: z.preprocess((v) => (v ? new Date(String(v)) : null), z.date().nullable()),
  isActive: z.boolean().default(true),
});

export const zoneSchema = z.object({
  name: z.string().trim().min(2).max(80),
  states: z.string().trim().min(1).max(500),
  cityMatch: optionalStr,
  fee: z.coerce.number().int().min(0),
  etaText: z.string().trim().min(2).max(80),
  freeAbove: optionalInt,
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const orderUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  note: z.string().trim().max(500).optional(),
  notify: z.boolean().default(true),
});

export const customerUpdateSchema = z.object({
  isActive: z.boolean().optional(),
  role: z.enum(["CUSTOMER", "STAFF", "ADMIN"]).optional(),
});

// ---- Services booking ----

const optText = (max: number) => z.preprocess((v) => (v === "" || v === undefined ? null : v), z.string().trim().max(max).nullable());
const optInt = z.preprocess((v) => (v === "" || v === undefined || v === null ? null : Number(v)), z.number().int().min(0).max(1_000_000_000).nullable());
/** Links: a page on this site ("/shop") or a full https:// address. */
const link = z.preprocess(
  (v) => (v === "" || v === undefined ? null : v),
  z.string().trim().max(500).refine((s) => s.startsWith("/") && !s.startsWith("//") || /^https?:\/\/[^\s]+$/i.test(s), "Use a page like /shop or a full https:// link").nullable(),
);
const dayString = z.preprocess((v) => (v === "" || v === undefined ? null : typeof v === "string" ? v.slice(0, 10) : v), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date").nullable());

export const serviceSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  category: z.enum(SERVICE_CATEGORIES),
  summary: z.string().trim().min(5, "Add a one-line summary").max(200),
  description: optText(3000),
  priceType: z.enum(SERVICE_PRICE_TYPES),
  price: optInt,
  duration: optText(60),
  icon: optText(40),
  image: optText(500),
  depositAmount: optInt.transform((v) => v ?? 0),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  sortOrder: optInt.transform((v) => v ?? 0),
}).refine((s) => s.priceType === "QUOTE" || (s.price ?? 0) > 0, { message: "Enter a price, or choose 'Ask for a quote'", path: ["price"] });

export const bookingSchema = z.object({
  service: z.string().trim().min(1, "Choose a service").max(120), // slug
  fullName: z.string().trim().min(2, "Enter your name").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  phone,
  device: z.string().trim().min(2, "Tell us the device (brand and model)").max(150),
  issue: z.string().trim().min(5, "Tell us a little about what you need").max(2000),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
  preferredTime: z.enum(BOOKING_TIMES),
  mode: z.enum(BOOKING_MODES),
  address: optText(300),
  source: z.enum(["WEB", "ANDROID", "IOS"]).default("WEB"),
}).refine((b) => b.mode === "WALK_IN" || (b.address?.length ?? 0) >= 5, { message: "Enter the address for pickup / visit", path: ["address"] });

export const bookingUpdateSchema = z.object({
  status: z.enum(BOOKING_STATUSES).optional(),
  quotedPrice: optInt.optional(),
  adminNote: optText(2000).optional(),
  depositStatus: z.enum(["NONE", "PENDING", "PAID"]).optional(),
});

// ---- Sponsored placements ----
export const adSchema = z.object({
  advertiser: z.string().trim().min(2, "Who is the advertiser?").max(100),
  slot: z.enum(AD_SLOTS),
  title: z.string().trim().min(2, "Add a headline").max(120),
  subtitle: optText(240),
  cta: optText(40),
  image: optText(500),
  href: link,
  categorySlug: optText(80),
  productId: optText(40),
  startsAt: dayString,
  endsAt: dayString,
  isActive: z.boolean().default(true),
  priority: optInt.transform((v) => v ?? 0),
  amountPaid: optInt,
  notes: optText(1000),
}).refine((a) => a.slot !== "PRODUCT_BOOST" || !!a.productId, { message: "Choose the product to boost", path: ["productId"] })
  .refine((a) => a.slot === "PRODUCT_BOOST" || !!a.href, { message: "Add the link people go to when they tap the ad", path: ["href"] });

export const rateCardSchema = z.object({
  intro: z.string().trim().max(1000),
  rows: z.array(z.object({ slot: z.string().trim().min(1).max(80), price: z.string().trim().max(60), period: z.string().trim().max(60), note: z.string().trim().max(200) })).max(12),
});
