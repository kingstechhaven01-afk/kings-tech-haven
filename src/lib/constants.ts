export const ROLES = ["CUSTOMER", "STAFF", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const PRODUCT_STATUSES = ["ACTIVE", "DRAFT", "ARCHIVED"] as const;
export const PRODUCT_CONDITIONS = ["NEW", "UK_USED", "REFURBISHED"] as const;
export const CONDITION_LABEL: Record<string, string> = {
  NEW: "Brand new",
  UK_USED: "UK used",
  REFURBISHED: "Certified refurbished",
};

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "READY_FOR_PICKUP",
  "DELIVERED",
  "CANCELLED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABEL: Record<string, string> = {
  PENDING: "Order placed",
  CONFIRMED: "Confirmed",
  PROCESSING: "Being prepared",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for delivery",
  READY_FOR_PICKUP: "Ready for pickup",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const PAYMENT_METHODS = ["PAYSTACK", "FLUTTERWAVE", "BANK_TRANSFER", "PAY_ON_DELIVERY"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export const PAYMENT_METHOD_LABEL: Record<string, string> = {
  PAYSTACK: "Card, bank or USSD (Paystack)",
  FLUTTERWAVE: "Card, bank or USSD (Flutterwave)",
  BANK_TRANSFER: "Direct bank transfer",
  PAY_ON_DELIVERY: "Pay on delivery / pickup",
};

export const PAYMENT_STATUSES = ["PENDING", "AWAITING_CONFIRMATION", "PAID", "FAILED", "REFUNDED"] as const;
export const PAYMENT_STATUS_LABEL: Record<string, string> = {
  PENDING: "Awaiting payment",
  AWAITING_CONFIRMATION: "Confirming transfer",
  PAID: "Paid",
  FAILED: "Payment failed",
  REFUNDED: "Refunded",
};

export const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River",
  "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT - Abuja", "Gombe", "Imo", "Jigawa", "Kaduna",
  "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun",
  "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
];

export const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "popular", label: "Best selling" },
] as const;

/** Cookie set by an invite link (/r/CODE) so the referral survives browsing before sign-up. Not secret. */
export const REF_COOKIE = "kth_ref";

export const POINTS_TYPE_LABEL: Record<string, string> = {
  SIGNUP: "Welcome bonus",
  ORDER: "Purchase",
  REDEEM: "Used at checkout",
  REDEEM_REFUND: "Points returned",
  REVERSAL: "Points reversed",
  REFERRAL: "Friend referral",
  REFERRAL_WELCOME: "Invite gift",
  REVIEW: "Review reward",
  ADJUST: "Adjustment by store",
};

// ---- Services booking ----
export const SERVICE_CATEGORIES = ["REPAIR", "SETUP", "SOFTWARE", "INSTALLATION", "PROTECTION", "BUSINESS"] as const;
export const SERVICE_CATEGORY_LABEL: Record<string, string> = {
  REPAIR: "Repairs",
  SETUP: "Setup & data transfer",
  SOFTWARE: "Software",
  INSTALLATION: "CCTV, solar & networks",
  PROTECTION: "Protection plans",
  BUSINESS: "Business IT",
};
export const SERVICE_PRICE_TYPES = ["FIXED", "FROM", "QUOTE"] as const;
export const BOOKING_STATUSES = ["NEW", "CONFIRMED", "IN_PROGRESS", "READY", "COMPLETED", "CANCELLED"] as const;
export const BOOKING_STATUS_LABEL: Record<string, string> = {
  NEW: "Received",
  CONFIRMED: "Confirmed",
  IN_PROGRESS: "Being worked on",
  READY: "Ready for collection",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};
export const BOOKING_MODES = ["WALK_IN", "PICKUP", "ON_SITE"] as const;
export const BOOKING_MODE_LABEL: Record<string, string> = {
  WALK_IN: "I'll bring it to the shop",
  PICKUP: "Pick it up from me (Benin City)",
  ON_SITE: "Come to my home / office",
};
export const BOOKING_TIMES = ["MORNING", "AFTERNOON", "EVENING"] as const;
export const BOOKING_TIME_LABEL: Record<string, string> = { MORNING: "Morning (9am – 12pm)", AFTERNOON: "Afternoon (12pm – 4pm)", EVENING: "Evening (4pm – 7pm)" };

// ---- Sponsored placements ----
export const AD_SLOTS = ["HOME_TOP", "HOME_MIDDLE", "CATEGORY_BANNER", "PRODUCT_BOOST"] as const;
export type AdSlot = (typeof AD_SLOTS)[number];
export const AD_SLOT_LABEL: Record<string, string> = {
  HOME_TOP: "Home page: top banner",
  HOME_MIDDLE: "Home page: middle banners",
  CATEGORY_BANNER: "Category page banner",
  PRODUCT_BOOST: "Sponsored product (top of listings)",
};
