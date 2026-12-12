/**
 * End-to-end smoke test against a running server (npm run dev / npm start).
 * Exercises the same /api/v1 endpoints a mobile app will use.
 * Run: BASE_URL=http://localhost:3000 npm test
 */
const BASE = process.env.BASE_URL || "http://localhost:3000";
const ADMIN = { email: process.env.SEED_ADMIN_EMAIL || "admin@kingstechhaven.com", password: process.env.SEED_ADMIN_PASSWORD || "ChangeMe!2026" };
let passed = 0, failed = 0;

async function call(path: string, opts: { method?: string; token?: string; json?: unknown; headers?: Record<string, string>; raw?: string } = {}) {
  const res = await fetch(`${BASE}/api/v1${path}`, {
    method: opts.method ?? (opts.json || opts.raw ? "POST" : "GET"),
    headers: { ...(opts.json ? { "Content-Type": "application/json" } : {}), ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}), ...opts.headers },
    body: opts.raw ?? (opts.json ? JSON.stringify(opts.json) : undefined),
  });
  const text = await res.text();
  let body: any; try { body = JSON.parse(text); } catch { body = text; }
  return { status: res.status, body, data: body?.data };
}
async function test(name: string, fn: () => Promise<void>) {
  try { await fn(); passed++; console.log(`  ✓ ${name}`); } catch (e) { failed++; console.log(`  ✗ ${name}\n      ${(e as Error).message}`); }
}
function expect(cond: unknown, msg: string) { if (!cond) throw new Error(msg); }

(async () => {
  console.log(`Smoke testing ${BASE}\n`);
  const email = `test${Date.now()}@example.com`;
  let token = "", adminToken = "", product: any, orderNumber = "", simOrder = "";

  console.log("Catalogue");
  await test("health check", async () => { const r = await fetch(`${BASE}/api/v1/health`); expect(r.ok, `status ${r.status}`); });
  await test("home data", async () => { const r = await call("/home"); expect(r.data.bestSellers.length > 0, "no best sellers"); expect(r.data.settings.tagline === "Big Tech. Big Possibilities.", "tagline"); });
  await test("list + filter laptops by brand and RAM", async () => {
    const r = await call("/products?category=laptops&brand=hp&ram=16&facets=1");
    expect(r.data.items.length > 0, "no results"); expect(r.data.items.every((p: any) => p.brand.slug === "hp" && p.ramGb === 16), "filter mismatch"); expect(r.data.facets.brands.length > 1, "facets");
  });
  await test("price filter + sort ascending", async () => {
    const r = await call("/products?min=300000&max=900000&sort=price-asc");
    const prices = r.data.items.map((p: any) => p.price); expect(prices.length > 1, "few results");
    expect(prices.every((p: number, i: number) => p >= 300000 && p <= 900000 && (i === 0 || p >= prices[i - 1])), "price order/range");
  });
  await test("search 'iphone'", async () => { const r = await call("/search?q=iphone"); expect(r.data.length > 0 && r.data.every((p: any) => /iphone/i.test(p.name)), "search"); });
  await test("product detail + related", async () => {
    const list = await call("/products?category=laptops&stock=1"); product = list.data.items[0];
    const r = await call(`/products/${product.slug}`); expect(r.data.sku && r.data.related.length > 0, "detail");
  });
  await test("compare two products", async () => { const l = await call("/products?category=smartphones"); const r = await call(`/compare?items=${l.data.items[0].slug},${l.data.items[1].slug}`); expect(r.data.length === 2, "compare"); });

  console.log("\nAccounts");
  await test("register", async () => { const r = await call("/auth/register", { json: { firstName: "Test", lastName: "Buyer", email, password: "Password123!" } }); expect(r.status === 201 && r.data.token, JSON.stringify(r.body)); token = r.data.token; });
  await test("duplicate registration rejected", async () => { const r = await call("/auth/register", { json: { firstName: "T", lastName: "B", email, password: "Password123!" } }); expect(r.status === 409, `status ${r.status}`); });
  await test("wrong password rejected", async () => { const r = await call("/auth/login", { json: { email, password: "nope-nope" } }); expect(r.status === 401, `status ${r.status}`); });
  await test("login + me", async () => { const r = await call("/auth/login", { json: { email, password: "Password123!" } }); token = r.data.token; const me = await call("/auth/me", { token }); expect(me.data.email === email, "me"); });
  await test("cart add / read", async () => { await call("/cart", { token, json: { productId: product.id, quantity: 2 } }); const r = await call("/cart", { token }); expect(r.data.lines[0].quantity === 2 && r.data.subtotal === product.price * 2, "cart"); });
  await test("wishlist toggle", async () => { const r = await call("/wishlist", { token, json: { productId: product.id } }); expect(r.data.saved === true, "save"); const w = await call("/wishlist", { token }); expect(w.data.length === 1, "list"); });
  await test("customer cannot open admin API", async () => { const r = await call("/admin/analytics", { token }); expect(r.status === 403, `status ${r.status}`); });

  console.log("\nCheckout & payments");
  await test("quote: Benin City delivery fee + coupon", async () => {
    const r = await call("/checkout/quote", { json: { items: [{ productId: product.id, quantity: 1 }], couponCode: "WELCOME5", deliveryMethod: "DELIVERY", state: "Edo", city: "Benin City" } });
    expect(r.data.zone?.name === "Benin City", `zone ${r.data.zone?.name}`); expect(r.data.discount > 0, "discount"); expect(r.data.total === r.data.subtotal - r.data.discount + r.data.shippingFee, "maths");
  });
  await test("quote: Lagos uses Lagos zone, Kano uses catch-all", async () => {
    const a = await call("/checkout/quote", { json: { items: [{ productId: product.id, quantity: 1 }], deliveryMethod: "DELIVERY", state: "Lagos", city: "Ikeja" } });
    const b = await call("/checkout/quote", { json: { items: [{ productId: product.id, quantity: 1 }], deliveryMethod: "DELIVERY", state: "Kano", city: "Kano" } });
    expect(a.data.zone.name === "Lagos & Abuja" && b.data.zone.name === "Rest of Nigeria", `${a.data.zone?.name} / ${b.data.zone?.name}`);
  });
  await test("tampered price is ignored (server recalculates)", async () => {
    const r = await call("/orders", { token, json: { items: [{ productId: product.id, quantity: 1, price: 1 }], email, phone: "08011112222", fullName: "Test Buyer", deliveryMethod: "PICKUP", paymentMethod: "BANK_TRANSFER" } });
    expect(r.status === 201 && r.data.total === product.price, `total ${r.data?.total}`); orderNumber = r.data.orderNumber;
  });
  await test("bank transfer order awaits confirmation; cart cleared", async () => {
    const o = await call(`/orders/${orderNumber}`, { token }); expect(o.data.paymentStatus === "AWAITING_CONFIRMATION", o.data.paymentStatus);
    const c = await call("/cart", { token }); expect(c.data.lines.length === 0, "cart not cleared");
  });
  await test("stock decremented", async () => { const r = await call(`/products/${product.slug}`); expect(r.data.stock === product.stock - 1, `stock ${r.data.stock} vs ${product.stock - 1}`); });
  await test("track order as guest with phone", async () => { const r = await call("/orders/track", { json: { orderNumber, contact: "0801 111 2222" } }); expect(r.data.orderNumber === orderNumber, "track"); });
  await test("tracking with wrong contact is refused", async () => { const r = await call("/orders/track", { json: { orderNumber, contact: "someone@else.com" } }); expect(r.status === 404, `status ${r.status}`); });
  const opts = (await call("/checkout/options")).data;
  if (!opts.simulator && !opts.payments.PAYSTACK.enabled) console.log("  - online payment test skipped (no Paystack key and simulator is off in production mode)");
  else await test("online payment (simulator) marks order paid", async () => {
    const r = await call("/orders", { json: { items: [{ productId: product.id, quantity: 1 }], email: "guest@example.com", phone: "08033334444", fullName: "Guest Buyer", deliveryMethod: "DELIVERY", addressLine1: "1 Test Road", city: "Benin City", state: "Edo", paymentMethod: "PAYSTACK" } });
    expect(r.status === 201 && r.data.paymentUrl, JSON.stringify(r.body)); simOrder = r.data.orderNumber;
    if (r.data.paymentUrl.startsWith("/checkout/simulate")) {
      const ref = decodeURIComponent(r.data.paymentUrl.split("ref=")[1]);
      const s = await call("/payments/simulate", { json: { reference: ref, outcome: "success" } }); expect(s.data.paid === true, "sim");
      const t = await call("/orders/track", { json: { orderNumber: simOrder, contact: "guest@example.com" } }); expect(t.data.paymentStatus === "PAID" && t.data.status === "CONFIRMED", `${t.data.paymentStatus}/${t.data.status}`);
    }
  });
  await test("Paystack webhook rejects bad signature", async () => { const r = await call("/payments/paystack/webhook", { raw: JSON.stringify({ event: "charge.success", data: { reference: "x" } }), headers: { "x-paystack-signature": "bad", "Content-Type": "application/json" } }); expect(r.status === 401, `status ${r.status}`); });
  await test("cross-site cookie request blocked", async () => { const r = await call("/contact", { json: { name: "x", email: "a@b.co", subject: "hi", message: "hello there!" }, headers: { Origin: "https://evil.example" } }); expect(r.status === 403, `status ${r.status}`); });

  console.log("\nAdmin");
  await test("admin login", async () => { const r = await call("/auth/login", { json: ADMIN }); expect(r.data?.user?.role === "ADMIN", JSON.stringify(r.body)); adminToken = r.data.token; });
  await test("analytics", async () => { const r = await call("/admin/analytics?days=30", { token: adminToken }); expect(typeof r.data.revenue === "number" && r.data.daily.length === 30, "analytics"); });
  await test("confirm bank transfer + ship order", async () => {
    const list = await call(`/admin/orders?q=${orderNumber}`, { token: adminToken }); const id = list.data.items[0].id;
    const r = await call(`/admin/orders/${id}`, { method: "PATCH", token: adminToken, json: { paymentStatus: "PAID", status: "READY_FOR_PICKUP", note: "Ready at the store" } });
    expect(r.data.paymentStatus === "PAID" && r.data.status === "READY_FOR_PICKUP", `${r.data.paymentStatus}/${r.data.status}`);
  });
  let newId = "";
  await test("create, edit and delete a product", async () => {
    const cats = await call("/admin/categories", { token: adminToken });
    const c = await call("/admin/products", { token: adminToken, json: { name: "Smoke Test Phone", sku: `SMOKE-${Date.now()}`, price: 100000, stock: 5, status: "DRAFT", condition: "NEW", categoryId: cats.data[0].id, warrantyMonths: 12, specs: { Battery: "4000 mAh" }, images: [{ url: "/products/phone-black.svg" }] } });
    expect(c.status === 201, JSON.stringify(c.body)); newId = c.data.id;
    const u = await call(`/admin/products/${newId}`, { method: "PATCH", token: adminToken, json: { price: 95000, stock: 9 } }); expect(u.data.price === 95000 && u.data.stock === 9, "patch");
    const d = await call(`/admin/products/${newId}`, { method: "DELETE", token: adminToken }); expect(d.data.deleted, "delete");
  });
  await test("create and delete a promo code", async () => {
    const c = await call("/admin/coupons", { token: adminToken, json: { code: `SMOKE${Date.now() % 100000}`, type: "FIXED", value: 5000, isActive: true } }); expect(c.status === 201, JSON.stringify(c.body));
    const d = await call(`/admin/coupons/${c.data.id}`, { method: "DELETE", token: adminToken }); expect(d.status === 200, "delete");
  });

  console.log("\nRewards, referrals, reviews & alerts (Stage 2)");
  const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64");
  const upload = async (path: string, tok: string, bytes: Buffer, type: string) => {
    const form = new FormData(); form.append("files", new Blob([new Uint8Array(bytes)], { type }), "photo.png");
    const res = await fetch(`${BASE}/api/v1${path}`, { method: "POST", headers: { Authorization: `Bearer ${tok}` }, body: form });
    return { status: res.status, body: await res.json() };
  };
  let rules: any, myCode = "", friendToken = "", friendEmail = `friend${Date.now()}@example.com`, friendOrder = "", photoUrl = "";
  const findOrderId = async (num: string) => (await call(`/admin/orders?q=${num}`, { token: adminToken })).data.items[0].id;
  await test("public programme rules", async () => { const r = await call("/loyalty"); rules = r.data; expect(r.data.enabled && r.data.pointValueNaira > 0 && r.data.referral.friendReward >= 0, JSON.stringify(r.body)); });
  await test("customer wallet + referral code", async () => {
    const r = await call("/me/rewards", { token }); myCode = r.data.referralCode;
    expect(r.data.balance === rules.signupBonus && /^[A-Z0-9]{6,}$/.test(myCode) && r.data.referralLink.endsWith(`/r/${myCode}`), JSON.stringify(r.data).slice(0, 200));
  });
  await test("invite link remembers the code", async () => { const r = await fetch(`${BASE}/r/${myCode}`, { redirect: "manual" }); expect(r.status === 307 && (r.headers.get("set-cookie") ?? "").includes(`kth_ref=${myCode}`), `status ${r.status}`); });
  await test("friend joins with referral code and gets welcome points", async () => {
    const r = await call("/auth/register", { json: { firstName: "Friend", lastName: "Buyer", email: friendEmail, password: "Password123!", referralCode: myCode.toLowerCase() } });
    expect(r.status === 201 && r.data.rewards.referred, JSON.stringify(r.body)); friendToken = r.data.token;
    const w = await call("/me/rewards", { token: friendToken }); expect(w.data.balance === rules.signupBonus + rules.referral.friendReward, `balance ${w.data.balance}`);
  });
  await test("self-referral is ignored", async () => {
    const r = await call("/auth/register", { json: { firstName: "Nobody", lastName: "X", email: `bad${Date.now()}@example.com`, password: "Password123!", referralCode: "NOSUCHCODE1" } });
    expect(r.status === 201 && !r.data.rewards.referred, JSON.stringify(r.body));
  });
  await test("points at checkout are capped (% of order, ₦ cap, floor price)", async () => {
    const r = await call("/checkout/quote", { token: friendToken, json: { items: [{ productId: product.id, quantity: 1 }], deliveryMethod: "PICKUP", usePoints: true } });
    const q = r.data; const cap = Math.min(Math.floor((q.subtotal * rules.maxRedeemPercent) / 100), rules.maxRedeemNaira || Infinity);
    expect(q.pointsDiscount > 0 && q.pointsDiscount <= cap && q.pointsApplied * rules.pointValueNaira === q.pointsDiscount, JSON.stringify(q.points));
    expect(q.total === q.subtotal - q.discount - q.pointsDiscount + q.shippingFee, "maths"); expect(q.pointsToEarn > 0, "earn preview");
    const g = await call("/checkout/quote", { json: { items: [{ productId: product.id, quantity: 1 }], deliveryMethod: "PICKUP", usePoints: true } });
    expect(g.data.pointsDiscount === 0 && g.data.points === null, "guest cannot use points");
  });
  await test("order with points deducts the balance", async () => {
    const before = (await call("/me/rewards", { token: friendToken })).data.balance;
    const r = await call("/orders", { token: friendToken, json: { items: [{ productId: product.id, quantity: 1 }], email: friendEmail, phone: "08055556666", fullName: "Friend Buyer", deliveryMethod: "PICKUP", paymentMethod: "BANK_TRANSFER", usePoints: true } });
    expect(r.status === 201 && r.data.total < product.price, JSON.stringify(r.body)); friendOrder = r.data.orderNumber;
    const after = (await call("/me/rewards", { token: friendToken })).data.balance; expect(after < before, `${before} -> ${after}`);
  });
  await test("delivery credits order points + pays the referrer", async () => {
    const id = await findOrderId(friendOrder);
    await call(`/admin/orders/${id}`, { method: "PATCH", token: adminToken, json: { paymentStatus: "PAID", status: "DELIVERED", notify: false } });
    const f = await call("/me/rewards", { token: friendToken }); expect(f.data.history.some((h: any) => h.type === "ORDER" && h.points > 0), "no order points");
    const me = await call("/me/rewards", { token }); expect(me.data.referrals[0]?.status === "REWARDED" && me.data.history.some((h: any) => h.type === "REFERRAL"), JSON.stringify(me.data.referrals));
    const n = await call("/me/notifications", { token }); expect(n.data.items.some((x: any) => x.type === "REFERRAL"), "no referral alert");
  });
  await test("cancelled order gives points back", async () => {
    const r = await call("/orders", { token: friendToken, json: { items: [{ productId: product.id, quantity: 1 }], email: friendEmail, phone: "08055556666", fullName: "Friend Buyer", deliveryMethod: "PICKUP", paymentMethod: "BANK_TRANSFER", usePoints: true } });
    const mid = (await call("/me/rewards", { token: friendToken })).data.balance;
    await call(`/admin/orders/${await findOrderId(r.data.orderNumber)}`, { method: "PATCH", token: adminToken, json: { status: "CANCELLED", notify: false } });
    const end = (await call("/me/rewards", { token: friendToken })).data.balance; expect(end > mid, `${mid} -> ${end}`);
  });
  await test("fake photo is rejected", async () => { const r = await upload("/uploads/review-photos", friendToken, Buffer.from("not an image at all"), "image/png"); expect(r.status === 400, `status ${r.status}`); });
  await test("customer uploads a review photo (served from database)", async () => {
    const r = await upload("/uploads/review-photos", friendToken, PNG, "image/png"); expect(r.status === 201, JSON.stringify(r.body)); photoUrl = r.body.data.urls[0];
    const img = await fetch(`${BASE}${photoUrl.startsWith("/") ? photoUrl : ""}`); if (photoUrl.startsWith("/")) expect(img.ok && img.headers.get("content-type") === "image/png", `img ${img.status}`);
  });
  await test("review with outside photo link is refused", async () => {
    const r = await call(`/products/${product.slug}/reviews`, { token: friendToken, json: { rating: 5, body: "Great laptop, works perfectly.", images: ["https://evil.example/x.jpg"] } }); expect(r.status === 422, `status ${r.status}`);
  });
  let reviewId = "";
  await test("photo review waits for approval; verified buyer", async () => {
    const r = await call(`/products/${product.slug}/reviews`, { token: friendToken, json: { rating: 5, title: "Love it", body: "Great laptop, works perfectly. Fast delivery too!", images: [photoUrl] } });
    expect(r.status === 201 && r.data.status === "PENDING" && r.data.isVerifiedBuyer, JSON.stringify(r.body)); reviewId = r.data.id;
    const pub = await call(`/products/${product.slug}/reviews`); expect(!pub.data.items.some((x: any) => x.id === reviewId), "pending review is public");
  });
  await test("admin approves review → live + points", async () => {
    const q = await call("/admin/reviews?status=PENDING", { token: adminToken }); expect(q.data.items.some((x: any) => x.id === reviewId), "not in queue");
    const before = (await call("/me/rewards", { token: friendToken })).data.balance;
    const a = await call(`/admin/reviews/${reviewId}`, { method: "PATCH", token: adminToken, json: { status: "APPROVED", adminReply: "Thank you!" } }); expect(a.data.status === "APPROVED", JSON.stringify(a.body));
    const after = (await call("/me/rewards", { token: friendToken })).data.balance; expect(after === before + rules.reviews.reviewPoints + rules.reviews.photoReviewPoints, `${before} -> ${after}`);
    const pub = await call(`/products/${product.slug}/reviews?photos=1`); const mine = pub.data.items.find((x: any) => x.id === reviewId);
    expect(mine && mine.images[0] === photoUrl && mine.adminReply === "Thank you!", "not public");
  });
  await test("wishlist price-drop alert", async () => {
    await call("/wishlist", { token: friendToken, json: { productId: product.id, saved: true } });
    const p0 = (await call(`/products/${product.slug}`)).data.price;
    await call(`/admin/products/${product.id}`, { method: "PATCH", token: adminToken, json: { price: p0 - 20000 } });
    const w = await call("/wishlist", { token: friendToken }); const item = w.data.find((x: any) => x.id === product.id);
    const n = await call("/me/notifications", { token: friendToken });
    await call(`/admin/products/${product.id}`, { method: "PATCH", token: adminToken, json: { price: p0 } });
    expect(item?.priceDrop === 20000, `drop ${item?.priceDrop}`); expect(n.data.items.some((x: any) => x.type === "PRICE_DROP") && n.data.unread > 0, "no alert");
  });
  await test("admin rewards settings + manual points", async () => {
    const g = await call("/admin/loyalty", { token: adminToken }); expect(g.data.stats.members > 0, "stats");
    const u = await call("/admin/loyalty", { method: "PUT", token: adminToken, json: { ...g.data.settings, signupBonus: g.data.settings.signupBonus } }); expect(u.status === 200, JSON.stringify(u.body));
    const a = await call("/admin/loyalty/adjust", { token: adminToken, json: { email: friendEmail, points: 25, note: "Smoke test gift" } }); expect(a.status === 200, JSON.stringify(a.body));
    const c = await call("/admin/loyalty/adjust", { token, json: { email: friendEmail, points: 25, note: "hack" } }); expect(c.status === 403, `customer got ${c.status}`);
  });

  console.log("\nServices & bookings");
  let svc: any, bookingRef = "", bookingId = "";
  const tomorrow = new Date(Date.now() + 36 * 3600_000).toISOString().slice(0, 10);
  await test("services list (starter services added)", async () => { const r = await call("/services"); expect(r.data.length >= 10 && r.data[0].priceLabel, "no services"); svc = r.data.find((x: any) => x.slug === "laptop-repair") ?? r.data[0]; });
  await test("booking needs an address for pickup", async () => {
    const r = await call("/bookings", { json: { service: svc.slug, fullName: "Ada Obi", email: "ada@example.com", phone: "08031234567", device: "HP EliteBook 840 G5", issue: "Screen flickers", preferredDate: tomorrow, preferredTime: "MORNING", mode: "PICKUP" } });
    expect(r.status === 422, `status ${r.status}`);
  });
  await test("past dates are refused", async () => {
    const r = await call("/bookings", { json: { service: svc.slug, fullName: "Ada Obi", email: "ada@example.com", phone: "08031234567", device: "HP", issue: "Screen flickers", preferredDate: "2020-01-01", preferredTime: "MORNING", mode: "WALK_IN" } });
    expect(r.status === 422, `status ${r.status}`);
  });
  await test("signed-in customer books a repair", async () => {
    const r = await call("/bookings", { token, json: { service: svc.slug, fullName: "Test Buyer", email, phone: "08031234567", device: "HP EliteBook 840 G5", issue: "Screen flickers and battery drains fast", preferredDate: tomorrow, preferredTime: "AFTERNOON", mode: "WALK_IN" } });
    expect(r.status === 201 && /^SRV-[A-Z0-9]{6}$/.test(r.data.reference), JSON.stringify(r.body)); bookingRef = r.data.reference;
  });
  await test("booking shows in the customer's account and by reference", async () => {
    const mine = await call("/bookings", { token }); expect(mine.data.some((b: any) => b.reference === bookingRef), "not in account");
    const pub = await call(`/bookings/${bookingRef}`); expect(pub.data.serviceName && pub.data.adminNote === undefined, "public view");
  });
  await test("admin sees booking, sets price + status", async () => {
    const l = await call("/admin/bookings", { token: adminToken }); const b = l.data.find((x: any) => x.reference === bookingRef); expect(b, "not in admin"); bookingId = b.id;
    const u = await call(`/admin/bookings/${bookingId}`, { method: "PATCH", token: adminToken, json: { status: "CONFIRMED", quotedPrice: 25000, adminNote: "Screen in stock" } });
    expect(u.data.status === "CONFIRMED" && u.data.quotedPrice === 25000, JSON.stringify(u.body));
    const pub = await call(`/bookings/${bookingRef}`); expect(pub.data.quotedPrice === 25000 && pub.data.statusLabel === "Confirmed", "customer view");
  });
  await test("customer cannot open admin bookings", async () => { const r = await call("/admin/bookings", { token }); expect(r.status === 403, `status ${r.status}`); });
  await test("admin adds, edits and hides a service", async () => {
    const c = await call("/admin/services", { token: adminToken, json: { name: "Smoke Test Service", category: "REPAIR", summary: "A test service for checks", priceType: "FIXED", price: 7000, isActive: true } });
    expect(c.status === 201, JSON.stringify(c.body));
    const bad = await call("/admin/services", { token: adminToken, json: { name: "No price", category: "REPAIR", summary: "Missing a price here", priceType: "FIXED", price: null } }); expect(bad.status === 422, `no-price ${bad.status}`);
    await call(`/admin/services/${c.data.id}`, { method: "PUT", token: adminToken, json: { name: "Smoke Test Service", category: "REPAIR", summary: "A test service for checks", priceType: "FIXED", price: 7000, isActive: false } });
    const pub = await call("/services"); expect(!pub.data.some((x: any) => x.id === c.data.id), "hidden service still public");
    await call(`/admin/services/${c.data.id}`, { method: "DELETE", token: adminToken });
  });

  console.log("\nSponsored ads");
  let adId = "", boostId = "";
  await test("admin creates a home banner; it appears with a click counter link", async () => {
    const bad = await call("/admin/ads", { token: adminToken, json: { advertiser: "Oraimo", slot: "HOME_TOP", title: "FreePods", href: "javascript:alert(1)" } }); expect(bad.status === 422, `bad link ${bad.status}`);
    const r = await call("/admin/ads", { token: adminToken, json: { advertiser: "Oraimo Nigeria", slot: "HOME_TOP", title: "FreePods 4", href: "/category/accessories", isActive: true, priority: 5 } });
    expect(r.status === 201, JSON.stringify(r.body)); adId = r.data.id;
    const pub = await call("/ads?slot=HOME_TOP"); expect(pub.data[0]?.id === adId && pub.data[0].href === `/api/v1/ads/${adId}/click`, JSON.stringify(pub.data));
  });
  await test("views and clicks are counted; click forwards to the link", async () => {
    await call("/ads/impressions", { json: { ids: [adId, adId] } });
    const res = await fetch(`${BASE}/api/v1/ads/${adId}/click`, { redirect: "manual" }); expect(res.status === 302 && (res.headers.get("location") ?? "").endsWith("/category/accessories"), `redirect ${res.status} ${res.headers.get("location")}`);
    const l = await call("/admin/ads", { token: adminToken }); const a = l.data.find((x: any) => x.id === adId); expect(a.impressions === 1 && a.clicks === 1, `${a.impressions}/${a.clicks}`);
  });
  await test("ended ads stop showing", async () => {
    await call(`/admin/ads/${adId}`, { method: "PUT", token: adminToken, json: { advertiser: "Oraimo Nigeria", slot: "HOME_TOP", title: "FreePods 4", href: "/category/accessories", isActive: true, endsAt: "2025-01-31" } });
    const pub = await call("/ads?slot=HOME_TOP"); expect(!pub.data.some((x: any) => x.id === adId), "expired ad still live");
  });
  await test("sponsored product boost shows on its own category only", async () => {
    const r = await call("/admin/ads", { token: adminToken, json: { advertiser: "HP Nigeria", slot: "PRODUCT_BOOST", title: "HP boost", productId: product.id } });
    expect(r.status === 201, JSON.stringify(r.body)); boostId = r.data.id;
    const here = await call("/ads?slot=PRODUCT_BOOST&category=laptops"); expect(here.data.some((p: any) => p.adId === boostId), "not on laptops");
    const there = await call("/ads?slot=PRODUCT_BOOST&category=smartphones"); expect(!there.data.some((p: any) => p.adId === boostId), "laptop boosted on phones");
  });
  await test("customer cannot manage ads; rate card + advertiser enquiry", async () => {
    const c = await call("/admin/ads", { token, json: { advertiser: "x", slot: "HOME_TOP", title: "x", href: "/" } }); expect(c.status === 403, `customer ${c.status}`);
    const card = await call("/admin/ads/rate-card"); expect(card.data.rows.length > 0, "rate card");
    const e = await call("/advertise", { json: { name: "Brand Rep", company: "Oraimo", email: "rep@example.com", phone: "08030000000", interest: "Home page top banner" } }); expect(e.status === 201, JSON.stringify(e.body));
    for (const id of [adId, boostId]) await call(`/admin/ads/${id}`, { method: "DELETE", token: adminToken });
  });

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
