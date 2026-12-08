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

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
