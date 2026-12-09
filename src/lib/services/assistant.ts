// "King AI" shopping assistant.
// - Finds matching products in the live catalogue (so answers always use real stock and prices).
// - With GEMINI_API_KEY set, Google Gemini writes a friendly answer from those facts (free tier is enough).
// - Without a key (or if Gemini is busy), a built-in rule-based assistant still answers the common questions.
// The same endpoint (/api/v1/assistant) can be used by the future mobile app.
import { db } from "../db";
import { formatNaira } from "../format";
import { getSettings } from "../settings";
import { SITE } from "../site";
import { NIGERIAN_STATES } from "../constants";
import { listProducts, type ProductCard } from "./catalog";
import { findDeliveryZone } from "./pricing";

export type ChatMessage = { role: "user" | "assistant"; content: string };
export type AssistantReply = { reply: string; products: ProductCard[]; suggestions: string[]; mode: "ai" | "basic" };

const CATEGORY_WORDS: [string, RegExp][] = [
  ["gaming", /\b(gaming|games?|gamer|consoles?|ps5|playstation|xbox|nintendo|switch)\b/i],
  ["smartphones", /\b(phones?|smartphones?|iphones?|android|galaxy|tecno|infinix|itel|redmi|pixel)\b/i],
  ["laptops", /\b(laptops?|notebooks?|macbooks?|ultrabooks?|chromebooks?|thinkpad|computer|pc)\b/i],
  ["tablets", /\b(tablets?|ipads?|tab)\b/i],
  ["accessories", /\b(accessor(y|ies)|earbuds?|airpods|headphones?|headsets?|chargers?|power ?banks?|mouse|keyboards?|cables?|smart ?watch(es)?|watch|speakers?|flash|ssd|router|hard ?drive)\b/i],
];

const STOP = new Set(
  "i im i'm me my a an the and or for to of in on at is are be it this that with want need looking look find show give get buy best good cheap cheapest affordable nice what which do you have any some please can could would like recommend suggest under below less than about around budget max maximum within naira ngn price prices cost how much k m new one ones me? hi hello hey".split(" "),
);

/** "under 300k", "₦450,000", "1.2m", "between 200k and 400k" → { min, max } */
export function parseBudget(text: string): { min?: number; max?: number } {
  const t = text.toLowerCase().replace(/₦|naira|ngn/g, " ");
  const nums = [...t.matchAll(/(\d[\d,]*(?:\.\d+)?)\s*(k|m|million|thousand)?\b/g)]
    .map((m) => {
      let n = Number(m[1].replace(/,/g, ""));
      const unit = m[2];
      if (unit === "k" || unit === "thousand") n *= 1_000;
      if (unit === "m" || unit === "million") n *= 1_000_000;
      return n;
    })
    .filter((n) => n >= 5_000 && n <= 50_000_000);
  if (!nums.length) return {};
  if (nums.length >= 2 && /between|from|to|-/.test(t)) return { min: Math.min(nums[0], nums[1]), max: Math.max(nums[0], nums[1]) };
  const n = nums[0];
  if (/(above|over|more than|from|at least|minimum)/.test(t)) return { min: n };
  if (/(around|about|roughly|close to)/.test(t)) return { min: Math.round(n * 0.75), max: Math.round(n * 1.2) };
  return { max: n };
}

function detectCategory(text: string) {
  return CATEGORY_WORDS.find(([, re]) => re.test(text))?.[0];
}

// Generic words only pick the category; brand/model words (iphone, ps5, airpods…) stay as search terms.
const GENERIC = /^(phones?|smartphones?|laptops?|notebooks?|computers?|pc|tablets?|tab|gaming|games?|gamer|consoles?|accessor(y|ies)|gadgets?|devices?)$/;
const SYNONYMS: Record<string, string> = {
  earbuds: "pods", earbud: "pods", earphones: "pods", earpiece: "pods", airpod: "airpods", headphone: "headphones", headset: "headphones",
  powerbank: "power bank", charger: "charger", smartwatch: "watch", ipads: "ipad", iphones: "iphone", macbooks: "macbook", playstation: "ps5",
};

function keywords(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+ ]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP.has(w) && !/^\d/.test(w) && !GENERIC.test(w))
    .map((w) => SYNONYMS[w] ?? w);
}

export type ProductMatch = { items: ProductCard[]; overBudget: boolean };

/** Finds up to 6 products that fit the customer's question. If nothing fits the budget, returns the
 *  closest (cheapest) options and flags it, so the assistant can say so honestly. */
export async function findProductsFor(text: string): Promise<ProductMatch> {
  const category = detectCategory(text);
  const { min, max } = parseBudget(text);
  const words = keywords(text).slice(0, 3);
  if (!category && !words.length && !min && !max) return { items: [], overBudget: false };
  const sort = /(cheap|cheapest|affordable|lowest)/i.test(text) ? "price-asc" : max ? "price-desc" : "popular";
  const base = { category, minPrice: min, maxPrice: max, inStock: true, sort, pageSize: 6 };
  const attempts = [{ ...base, q: words.join(" ") || undefined }, ...words.map((w) => ({ ...base, q: w })), { ...base, q: undefined }];
  for (const a of words.length || category ? attempts : attempts.slice(-1)) {
    const { items } = await listProducts(a);
    if (items.length) return { items, overBudget: false };
  }
  if (max && (category || words.length)) {
    const { items } = await listProducts({ category, q: words[0], inStock: true, minPrice: max, sort: "price-asc", pageSize: 4 });
    if (items.length) return { items, overBudget: true };
  }
  return { items: [], overBudget: false };
}

const CITY_STATE: Record<string, string> = {
  benin: "Edo", auchi: "Edo", ekpoma: "Edo", uromi: "Edo", warri: "Delta", asaba: "Delta", sapele: "Delta", ughelli: "Delta",
  "port harcourt": "Rivers", yenagoa: "Bayelsa", uyo: "Akwa Ibom", calabar: "Cross River", akure: "Ondo", lokoja: "Kogi",
  onitsha: "Anambra", awka: "Anambra", nnewi: "Anambra", ikeja: "Lagos", lekki: "Lagos", abuja: "FCT - Abuja", ibadan: "Oyo",
  enugu: "Enugu", owerri: "Imo", aba: "Abia", kano: "Kano", kaduna: "Kaduna", jos: "Plateau", ilorin: "Kwara", abeokuta: "Ogun",
};

/** "delivery to Warri" → the matching delivery zone (or null if no place is named). */
async function zoneFor(text: string) {
  const t = text.toLowerCase();
  const city = Object.keys(CITY_STATE).find((c) => new RegExp(`\\b${c}\\b`).test(t));
  const state = city ? CITY_STATE[city] : NIGERIAN_STATES.find((st) => new RegExp(`\\b${st.split(" - ")[0].toLowerCase()}\\b`).test(t));
  if (!state) return null;
  const zone = await findDeliveryZone(state, city ?? "");
  return zone ? { place: city ? city.replace(/\b\w/g, (c) => c.toUpperCase()) : state, zone } : null;
}

async function storeFacts() {
  const [s, zones, cats] = await Promise.all([
    getSettings(),
    db.deliveryZone.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    db.category.findMany({ where: { parentId: null }, select: { name: true, slug: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  return { s, zones, cats };
}

const productLine = (p: ProductCard) =>
  [
    `- ${p.name}`,
    `price ${formatNaira(p.price)}${p.compareAtPrice ? ` (was ${formatNaira(p.compareAtPrice)})` : ""}`,
    p.condition !== "NEW" ? p.condition.replace("_", "-").toLowerCase() : "brand new",
    p.processor && `processor ${p.processor}`,
    p.ramGb && `${p.ramGb}GB RAM`,
    p.storageGb && `${p.storageGb >= 1000 ? p.storageGb / 1000 + "TB" : p.storageGb + "GB"} storage`,
    p.screenInches && `${p.screenInches}" screen`,
    p.stock <= 3 ? `only ${p.stock} left` : "in stock",
    p.ratingCount ? `rated ${p.ratingAvg.toFixed(1)}/5` : null,
    `link /product/${p.slug}`,
  ]
    .filter(Boolean)
    .join(", ");

function zoneLine(z: { name: string; fee: number; etaText: string; freeAbove: number | null }) {
  return `${z.name}: ${formatNaira(z.fee)} (${z.etaText})${z.freeAbove ? `, free above ${formatNaira(z.freeAbove)}` : ""}`;
}

// ---------------------------------------------------------------- Gemini (free tier)

const MODELS = (process.env.GEMINI_MODEL || "gemini-2.5-flash,gemini-2.5-flash-lite")
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);

async function askGemini(system: string, history: ChatMessage[]): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const contents = history.slice(-10).map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content.slice(0, 1500) }] }));
  for (const model of MODELS) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents,
          generationConfig: { temperature: 0.5, maxOutputTokens: 700 },
        }),
        signal: AbortSignal.timeout(20_000),
      });
      if (!res.ok) {
        console.warn(`[assistant] ${model} answered ${res.status}`);
        continue;
      }
      const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
      const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
      if (text) return text;
    } catch (e) {
      console.warn(`[assistant] ${model} failed`, (e as Error).message);
    }
  }
  return null;
}

// ---------------------------------------------------------------- main entry

const DEFAULT_SUGGESTIONS = ["Best phone under ₦300k", "Laptop for school", "Delivery fees", "Warranty & returns"];

export async function answer(history: ChatMessage[]): Promise<AssistantReply> {
  const last = [...history].reverse().find((m) => m.role === "user")?.content ?? "";
  // Look at the last two customer messages so "what about Samsung?" keeps the earlier context.
  const recentUser = history.filter((m) => m.role === "user").slice(-2).map((m) => m.content).join(" ");
  const [{ s, zones, cats }, direct, place] = await Promise.all([storeFacts(), findProductsFor(last), zoneFor(last)]);
  const match = direct.items.length ? direct : await findProductsFor(recentUser);
  const products = match.items;

  const system = `You are "King AI", the friendly shopping assistant of ${SITE.name}, a genuine gadget store in Benin City, Nigeria. Tagline: "${s.tagline}".
Speak simple, warm Nigerian English. Keep answers short (2-6 sentences or a short list). Use ₦ for prices.
Only recommend products from the PRODUCTS list below, using their exact names, and never invent products, prices, stock, specs or policies.
If nothing fits, say so honestly and suggest the closest options or chatting with the team on WhatsApp.
When comparing, explain the difference in plain words (battery, camera, speed, storage) for a non-technical buyer.
Encourage the purchase gently (warranty, genuine products, delivery), never pushy. Do not use markdown tables or headings; you may use **bold** and "- " bullets.
For orders already placed, tell them to use the Track order page (/track-order) or WhatsApp.

STORE FACTS
- Address: ${s.address}. Hours: ${s.openingHours}.
- Phone/WhatsApp: ${s.phone}. Email: ${s.email}.
- Categories: ${cats.map((c) => c.name).join(", ")}.
- Payment: card/bank/USSD via Paystack or Flutterwave, bank transfer, and pay on delivery/pickup in ${s.payOnDeliveryStates}.
- Delivery fees by location: ${zones.map(zoneLine).join("; ")}. Free pickup at the store.
- Warranty: brand-new items carry the manufacturer warranty (usually 12 months); UK-used/refurbished carry a ${SITE.shortName} warranty (usually 6 months). Faulty on arrival: report within 7 days for repair, replacement or refund. Sealed unopened new items: exchange or store credit within 3 days. Physical/liquid damage is not covered. Full policy: /warranty-returns.

${place ? `CUSTOMER LOCATION: ${place.place} → delivery zone "${place.zone.name}", fee ${formatNaira(place.zone.fee)}, ${place.zone.etaText}${place.zone.freeAbove ? `, free above ${formatNaira(place.zone.freeAbove)}` : ""}.\n` : ""}${match.overBudget ? "NOTE: nothing in stock fits the customer's budget; these are the closest options ABOVE it. Say that honestly.\n" : ""}
PRODUCTS (live stock that matches the question; may be empty)
${products.map(productLine).join("\n") || "(no matching products found)"}`;

  const ai = await askGemini(system, history);
  if (ai) {
    const mentioned = products.filter((p) => ai.toLowerCase().includes(p.name.toLowerCase()));
    return { reply: ai, products: (mentioned.length ? mentioned : products).slice(0, 4), suggestions: followUps(last), mode: "ai" };
  }
  return { ...basicAnswer(last, match, s, zones, place), mode: "basic" };
}

function followUps(text: string) {
  const cat = detectCategory(text);
  if (cat === "smartphones") return ["Best camera phone", "Long battery life", "Delivery fees", "Can I pay on delivery?"];
  if (cat === "laptops") return ["Laptop for school", "Gaming laptop", "MacBook options", "Warranty & returns"];
  return DEFAULT_SUGGESTIONS;
}

type Zone = { name: string; fee: number; etaText: string; freeAbove: number | null };

function basicAnswer(
  text: string,
  match: ProductMatch,
  s: Awaited<ReturnType<typeof getSettings>>,
  zones: Zone[],
  place: { place: string; zone: Zone } | null,
): Omit<AssistantReply, "mode"> {
  const products = match.items;
  const t = text.toLowerCase();
  const reply = (r: string, p: ProductCard[] = [], suggestions = DEFAULT_SUGGESTIONS) => ({ reply: r, products: p, suggestions });

  if (/^(hi|hello|hey|good (morning|afternoon|evening)|howdy)\b/.test(t) && t.length < 25)
    return reply(`Hello! 👋 I'm King AI. Tell me what you're looking for and your budget, for example "phone under ₦300k with a good camera", and I'll find the best options for you.`);
  if (/(deliver|shipping|ship|dispatch|waybill|how long|arrive|send to)/.test(t) && place)
    return reply(`Delivery to **${place.place}** costs **${formatNaira(place.zone.fee)}** (${place.zone.etaText})${place.zone.freeAbove ? `, and it's free on orders above ${formatNaira(place.zone.freeAbove)}` : ""}. Pickup at our Benin City store is always free. Your exact fee is confirmed at checkout.`);
  if (/(deliver|shipping|ship|dispatch|waybill|how long|arrive)/.test(t))
    return reply(`We deliver across Nigeria. Fees depend on your location:\n${zones.map((z) => `- ${zoneLine(z)}`).join("\n")}\nPickup at our Benin City store is free. Your exact fee is shown at checkout once you enter your address.`);
  if (/(warranty|guarantee|return|refund|faulty|damage|repair)/.test(t))
    return reply(`Brand-new items come with the manufacturer warranty (usually 12 months), and UK-used or refurbished items with our own warranty (usually 6 months). If anything is faulty on arrival, tell us within 7 days and we'll repair, replace or refund it. Full details: /warranty-returns`);
  if (/(pay|payment|transfer|card|ussd|installment|instalment|pay on delivery|cash)/.test(t))
    return reply(`You can pay securely with card, bank or USSD (Paystack/Flutterwave), by bank transfer, or pay on delivery/pickup in ${s.payOnDeliveryStates}. Need a payment plan? Chat with us on WhatsApp (${s.phone}) and we'll see what we can do.`);
  if (/(where|location|address|shop|store|office|visit|open|hours|time)/.test(t) && !products.length)
    return reply(`We're at ${s.address}. Opening hours: ${s.openingHours}. Call or WhatsApp ${s.phone}.`);
  if (/(track|my order|order status|where is my)/.test(t))
    return reply(`You can follow your order on the Track order page (/track-order) with your order number and email or phone. For anything urgent, WhatsApp us on ${s.phone}.`);
  if (/(genuine|original|fake|authentic|legit)/.test(t))
    return reply(`Every gadget we sell is 100% genuine, checked before sale and covered by warranty. You're welcome to inspect it at our Benin City store before paying.`);
  if (products.length) {
    const { max } = parseBudget(text);
    const intro = match.overBudget
      ? `We don't have anything in stock under ${formatNaira(max!)} right now 😔 These are the closest options:`
      : `Here are some great options${max ? ` within ${formatNaira(max)}` : ""}:`;
    return reply(
      `${intro}\n${products
        .slice(0, 4)
        .map((p) => `- **${p.name}**: ${formatNaira(p.price)}${p.stock <= 3 ? ` (only ${p.stock} left)` : ""}`)
        .join("\n")}\nTap any of them to see full details, or ask me to compare them.`,
      products.slice(0, 4),
      followUps(text),
    );
  }
  return reply(
    `I couldn't find an exact match for that. Try telling me the type of gadget and your budget, for example "laptop under ₦500k", or chat with our team on WhatsApp (${s.phone}) and they'll help you right away.`,
  );
}
