// Fixed brand facts. Editable store details (phone, bank, tagline…) live in the database Settings
// table and are managed from Admin → Settings; these are only the defaults used on first setup.
export const SITE = {
  name: "King's Tech Haven",
  shortName: "KTH",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  description:
    "Genuine laptops, smartphones, tablets, gaming PCs and accessories in Benin City, with warranty, secure payment and delivery across Nigeria.",
};

export const DEFAULT_SETTINGS = {
  tagline: "Better Tech. Bigger Possibilities.",
  phone: "08073066957",
  whatsapp: "2348073066957",
  email: "kingstechhaven01@gmail.com",
  address: "Mission Road, beside Sam Standard Furnitures, Benin City, Edo State, Nigeria",
  openingHours: "Mon – Sat, 9:00am – 7:00pm",
  announcement: "Genuine gadgets with warranty · Delivery across Nigeria · Pay on pickup in Benin City",
  bankName: "Your Bank Name",
  bankAccountName: "King's Tech Haven",
  bankAccountNumber: "0000000000",
  payOnDeliveryStates: "Edo",
  instagram: "",
  facebook: "",
  tiktok: "",
  x: "",
  youtube: "",
};

export type StoreSettings = typeof DEFAULT_SETTINGS;
