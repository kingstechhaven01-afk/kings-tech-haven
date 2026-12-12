import { randomInt } from "node:crypto";
import { db } from "../db";
import { ApiError } from "../api";
import { SITE } from "../site";
import { formatNaira, slugify } from "../format";
import { notifyOwner } from "../notify";
import { sendMail } from "../mailer";
import { getSettings } from "../settings";
import { initializePayment, newPaymentReference, paymentConfig, verifyPayment, type PaymentProvider } from "../payments";
import { BOOKING_MODE_LABEL, BOOKING_STATUS_LABEL, BOOKING_TIME_LABEL } from "../constants";
import type { z } from "zod";
import type { bookingSchema } from "../validation";

/**
 * Services (repairs, setup, installations, protection plans) and customer bookings.
 * Same rules for the website and the future apps: /api/v1/services and /api/v1/bookings call these.
 * Prices are whole Naira. Starter prices below are Benin City estimates: change them in Admin → Services.
 */
export const DEFAULT_SERVICES = [
  { slug: "laptop-repair", name: "Laptop repair & diagnosis", category: "REPAIR", icon: "laptop", priceType: "FROM", price: 5000, duration: "Diagnosis same day", isFeatured: true,
    summary: "Not powering on, overheating, broken hinge, keyboard or charging port? Our technicians find the fault and fix it.",
    description: "Bring any laptop brand. We diagnose the fault first and tell you the exact price before any work starts. The diagnosis fee is removed from your bill if you go ahead with the repair. Genuine or high-grade parts only, with a 30-day repair warranty." },
  { slug: "phone-screen-replacement", name: "Phone screen & battery replacement", category: "REPAIR", icon: "smartphone", priceType: "FROM", price: 15000, duration: "Same day for most models", isFeatured: true,
    summary: "Cracked screen, dead pixels or a battery that dies too fast. iPhone, Samsung, Tecno, Infinix, Redmi and more.",
    description: "Price depends on your phone model and the quality of screen you choose (original or high-grade). We confirm the exact price on WhatsApp before you come in. 30-day warranty on parts we fit." },
  { slug: "laptop-screen-battery", name: "Laptop screen, battery & keyboard", category: "REPAIR", icon: "battery", priceType: "FROM", price: 25000, duration: "1–3 days",
    summary: "Replacement screens, batteries, keyboards and chargers for HP, Dell, Lenovo, Apple and more.",
    description: "Tell us your laptop model and we'll confirm part availability and the exact price. Most parts are in stock in Benin City; rare parts are sourced in 2–5 days." },
  { slug: "setup-data-transfer", name: "New device setup & data transfer", category: "SETUP", icon: "arrow-right-left", priceType: "FROM", price: 5000, duration: "Under 1 hour", isFeatured: true,
    summary: "We move your contacts, WhatsApp chats, photos and files to your new phone or laptop, and set everything up.",
    description: "Free for devices bought from King's Tech Haven. For other devices: email and accounts set up, WhatsApp backup restored, photos and documents copied, apps installed and your old device wiped safely if you want to sell it." },
  { slug: "software-installation", name: "Windows, macOS & software installation", category: "SOFTWARE", icon: "monitor-cog", priceType: "FROM", price: 8000, duration: "Same day",
    summary: "Fresh Windows or macOS install, Microsoft Office, antivirus, drivers and design/engineering software.",
    description: "We back up your files first, then reinstall the system, update drivers and install the programs you need. Licensed software can be supplied at extra cost." },
  { slug: "virus-removal-speed-up", name: "Virus removal & speed-up", category: "SOFTWARE", icon: "shield-check", priceType: "FIXED", price: 8000, duration: "Same day",
    summary: "Slow, freezing or full of pop-ups? We clean it, remove viruses and make it fast again.",
    description: "Includes a full virus scan and clean-up, removal of junk programs, startup tuning and a health check of your battery and storage. We advise if an SSD or RAM upgrade will help." },
  { slug: "cctv-installation", name: "CCTV camera installation", category: "INSTALLATION", icon: "cctv", priceType: "QUOTE", price: null, duration: "1–2 days",
    summary: "Watch your home, shop or office from your phone. Cameras, recorder and phone viewing set up for you.",
    description: "We visit, recommend the right number of cameras, supply and install them, and set up live viewing on your phone. Site visits in Benin City are free; we send a written quote after the visit." },
  { slug: "solar-inverter-installation", name: "Solar & inverter installation", category: "INSTALLATION", icon: "sun", priceType: "QUOTE", price: null, duration: "1–3 days",
    summary: "Cut your fuel bills. Inverters, batteries and solar panels sized for your home or business.",
    description: "Tell us what you want to power (fans, TV, laptops, freezer…) and we size and quote a system. Installation, cabling and a walkthrough of how to use it are included." },
  { slug: "network-wifi-setup", name: "Wi-Fi & network setup", category: "INSTALLATION", icon: "wifi", priceType: "FROM", price: 20000, duration: "Same day",
    summary: "Strong Wi-Fi in every room, routers and Starlink set up, and office networks done neatly.",
    description: "Router and mesh Wi-Fi installation, Starlink setup, cabling and network printers for homes and offices." },
  { slug: "device-protection-plan", name: "Device protection plan (1 year)", category: "PROTECTION", icon: "shield-plus", priceType: "FROM", price: 15000, duration: "12 months cover",
    summary: "Covers accidental damage like cracked screens and liquid spills for 12 months. Peace of mind for your new gadget.",
    description: "Price depends on the value of your device (about 8–10% of its price). Covers accidental damage repairs at King's Tech Haven for 12 months, up to two claims. Add it within 7 days of buying your device. Full terms are given with your plan." },
  { slug: "extended-warranty", name: "Extended warranty (+12 months)", category: "PROTECTION", icon: "badge-check", priceType: "FROM", price: 10000, duration: "Extra 12 months",
    summary: "Add another full year of warranty after your standard warranty ends.",
    description: "Covers the same manufacturing faults as your standard warranty, for 12 more months. Available for devices bought from King's Tech Haven." },
  { slug: "business-it-support", name: "Business IT support plan", category: "BUSINESS", icon: "building-2", priceType: "QUOTE", price: null, duration: "Monthly plan",
    summary: "One monthly fee for your office: computer maintenance, network, printers, backups and priority repairs.",
    description: "Ideal for schools, offices, hotels and shops in Benin City. Monthly visits, priority repairs, staff device setup and bulk device supply at business prices." },
] as const;

const SEEDED_KEY = "services.seeded";

/** Adds the starter services once (on first use). After that, admin changes and deletions are kept. */
export async function ensureDefaultServices() {
  const flag = await db.setting.findUnique({ where: { key: SEEDED_KEY } });
  if (flag) return;
  if ((await db.service.count()) === 0)
    await db.service.createMany({ data: DEFAULT_SERVICES.map((s, i) => ({ ...s, price: s.price ?? null, sortOrder: i })) });
  await db.setting.upsert({ where: { key: SEEDED_KEY }, create: { key: SEEDED_KEY, value: new Date().toISOString() }, update: {} });
}

export function servicePriceLabel(s: { priceType: string; price: number | null }) {
  if (s.priceType === "QUOTE" || !s.price) return "Free quote";
  return s.priceType === "FROM" ? `From ${formatNaira(s.price)}` : formatNaira(s.price);
}

export async function listServices(opts: { includeInactive?: boolean } = {}) {
  await ensureDefaultServices();
  return db.service.findMany({ where: opts.includeInactive ? {} : { isActive: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
}

export async function getService(slug: string) {
  await ensureDefaultServices();
  return db.service.findFirst({ where: { slug, isActive: true } });
}

export async function uniqueServiceSlug(name: string, exceptId?: string) {
  const base = slugify(name) || "service";
  let slug = base;
  for (let i = 2; await db.service.findFirst({ where: { slug, ...(exceptId ? { NOT: { id: exceptId } } : {}) } }); i++) slug = `${base}-${i}`;
  return slug;
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
async function newBookingReference() {
  for (;;) {
    const ref = "SRV-" + Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
    if (!(await db.serviceBooking.findUnique({ where: { reference: ref } }))) return ref;
  }
}

/** Today in Lagos as YYYY-MM-DD. */
const lagosIso = (d = new Date()) => new Date(d.getTime() + 60 * 60_000).toISOString().slice(0, 10);

export type BookingInput = z.infer<typeof bookingSchema>;

export async function createBooking(input: BookingInput, userId: string | null) {
  const service = await getService(input.service);
  if (!service) throw new ApiError(404, "That service is not available. Please choose another.");
  const today = lagosIso();
  const max = lagosIso(new Date(Date.now() + 120 * 86_400_000));
  if (input.preferredDate < today) throw new ApiError(422, "Please choose today or a later date.");
  if (input.preferredDate > max) throw new ApiError(422, "Please choose a date within the next 4 months.");
  const booking = await db.serviceBooking.create({
    data: {
      reference: await newBookingReference(),
      serviceId: service.id,
      serviceName: service.name,
      userId,
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      device: input.device,
      issue: input.issue,
      preferredDate: input.preferredDate,
      preferredTime: input.preferredTime,
      mode: input.mode,
      address: input.mode === "WALK_IN" ? null : input.address,
      depositAmount: service.depositAmount,
      depositStatus: service.depositAmount > 0 ? "PENDING" : "NONE",
      quotedPrice: service.priceType === "FIXED" ? service.price : null,
      source: input.source,
    },
  });

  // Owner alert (free ntfy app) + emails. None of these can block the booking.
  const when = `${prettyDay(booking.preferredDate)}, ${BOOKING_TIME_LABEL[booking.preferredTime]}`;
  notifyOwner({
    title: `New booking ${booking.reference}: ${service.name}`,
    body: [`Customer: ${booking.fullName}`, `Phone: ${booking.phone}`, `Device: ${booking.device}`, `When: ${when}`, `How: ${BOOKING_MODE_LABEL[booking.mode]}${booking.address ? ` (${booking.address})` : ""}`, "", booking.issue].join("\n"),
    click: `${SITE.url}/admin/bookings?open=${booking.reference}`,
    whatsapp: booking.phone,
    tags: "wrench",
  }).catch(() => {});
  sendBookingEmails(booking.id).catch((e) => console.error("[booking-email]", e));
  return booking;
}

export function prettyDay(iso: string) {
  const d = new Date(`${iso}T12:00:00+01:00`);
  return d.toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });
}

async function sendBookingEmails(id: string) {
  const b = await db.serviceBooking.findUnique({ where: { id } });
  if (!b) return;
  const s = await getSettings();
  const esc = (t: string) => t.replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c]!);
  const html = `<h2>Your booking is received</h2><p>Hi ${esc(b.fullName.split(" ")[0])}, thank you for booking <b>${esc(b.serviceName)}</b> with King's Tech Haven.</p>
<p><b>Reference:</b> ${b.reference}<br><b>Device:</b> ${esc(b.device)}<br><b>When:</b> ${prettyDay(b.preferredDate)}, ${BOOKING_TIME_LABEL[b.preferredTime]}<br><b>How:</b> ${BOOKING_MODE_LABEL[b.mode]}</p>
<p>We'll call or WhatsApp you on ${esc(b.phone)} to confirm. Questions? WhatsApp us: https://wa.me/${s.whatsapp}</p><p>${esc(s.address)}</p>`;
  await sendMail({ to: b.email, subject: `Booking received (${b.reference}) · ${b.serviceName}`, html, replyTo: s.email });
  if (process.env.ADMIN_NOTIFY_EMAIL) await sendMail({ to: process.env.ADMIN_NOTIFY_EMAIL, subject: `New service booking ${b.reference}`, html, replyTo: b.email });
}

/** Public view of a booking (by its reference). Leaves out private notes. */
export async function getBookingByReference(reference: string) {
  const b = await db.serviceBooking.findUnique({ where: { reference: reference.toUpperCase() }, include: { service: { select: { slug: true, icon: true, priceType: true, price: true } } } });
  if (!b) return null;
  const { adminNote: _n, paymentReference: _p, ...pub } = b;
  return { ...pub, statusLabel: BOOKING_STATUS_LABEL[b.status] ?? b.status };
}

// ---- Optional online deposit (only when Paystack or Flutterwave keys are set) ----

export function depositProviders(): PaymentProvider[] {
  const c = paymentConfig();
  return [...(c.paystack ? (["PAYSTACK"] as const) : []), ...(c.flutterwave ? (["FLUTTERWAVE"] as const) : [])];
}

export async function startDepositPayment(reference: string, provider?: PaymentProvider) {
  const b = await db.serviceBooking.findUnique({ where: { reference } });
  if (!b) throw new ApiError(404, "Booking not found");
  if (b.depositAmount <= 0 || b.depositStatus === "PAID") throw new ApiError(409, "No deposit is due for this booking.");
  if (b.status === "CANCELLED") throw new ApiError(409, "This booking was cancelled.");
  const providers = depositProviders();
  const use = provider && providers.includes(provider) ? provider : providers[0];
  if (!use) throw new ApiError(503, "Online payment is not switched on yet. You can pay when you arrive.");
  // Order-style references are checked by the payment verify page; the SRV- prefix routes them to bookings.
  const payRef = newPaymentReference(b.reference);
  await db.serviceBooking.update({ where: { id: b.id }, data: { paymentReference: payRef, depositStatus: "PENDING" } });
  const url = await initializePayment(use, { reference: payRef, amount: b.depositAmount, email: b.email, name: b.fullName, phone: b.phone, orderNumber: b.reference });
  return { paymentUrl: url, provider: use };
}

/** Confirms a deposit with the payment provider (server to server). Safe to call more than once. */
export async function confirmDeposit(provider: PaymentProvider, paymentReference: string) {
  const b = await db.serviceBooking.findUnique({ where: { paymentReference } });
  if (!b) return null;
  if (b.depositStatus === "PAID") return b;
  const v = await verifyPayment(provider, paymentReference);
  if (!v.paid || v.amount < b.depositAmount) return b;
  const paid = await db.serviceBooking.update({ where: { id: b.id }, data: { depositStatus: "PAID", paidAt: new Date(), status: b.status === "NEW" ? "CONFIRMED" : b.status } });
  notifyOwner({ title: `Deposit PAID: ${b.reference} · ${formatNaira(v.amount)}`, body: `${b.serviceName}\n${b.fullName} · ${b.phone}`, click: `${SITE.url}/admin/bookings?open=${b.reference}`, whatsapp: b.phone, tags: "moneybag" }).catch(() => {});
  return paid;
}
