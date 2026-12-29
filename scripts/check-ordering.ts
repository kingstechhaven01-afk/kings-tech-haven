/** Used by GitHub checks: acts like a customer on a running test shop, from the home page to the payment instructions. */
const BASE = process.env.BASE_URL || "http://localhost:3000";
const must = (ok: unknown, msg: string) => { if (!ok) throw new Error(msg); console.log("  ✓", msg); };
const page = async (path: string) => { const r = await fetch(BASE + path); return { status: r.status, html: await r.text() }; };
const post = async (path: string, json: unknown) => {
  const r = await fetch(`${BASE}/api/v1${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(json) });
  return { status: r.status, data: (await r.json())?.data };
};

(async () => {
  for (const p of ["/", "/shop", "/shop?sort=price-asc", "/category/laptops", "/cart", "/checkout", "/track-order", "/sitemap.xml", "/feeds/products.csv"]) {
    must((await page(p)).status === 200, `${p} opens`);
  }
  const home = (await page("/")).html;
  must(home.includes("Ready to order"), "home page shows products that are ready to order");
  must(home.includes("SUID-7120-8736-2918-6579"), "SMEDAN number is in the footer");

  const list = (await (await fetch(`${BASE}/api/v1/products?pageSize=60`)).json()).data.items as { id: string; slug: string; name: string; price: number; stock: number }[];
  const ready = list.filter((p) => p.price > 0 && p.stock > 0);
  must(ready.length >= 3, "products can be ordered");
  const cheap = (await (await fetch(`${BASE}/api/v1/products?sort=price-asc&pageSize=5`)).json()).data.items as { price: number }[];
  must(cheap.every((p) => p.price > 0), "cheapest-first starts with real prices");

  const buyer = { email: "check@example.com", phone: "08011112222", fullName: "Order Check" };
  const a = await post("/orders", { ...buyer, items: [{ productId: ready[0].id, quantity: 1 }], deliveryMethod: "DELIVERY", addressLine1: "1 Test Street", city: "Ikeja", state: "Lagos", paymentMethod: "BANK_TRANSFER" });
  must(a.status === 201, "a Lagos customer can order by bank transfer");
  const done = (await page(`/checkout/success?order=${a.data.orderNumber}&t=${a.data.receipt}`)).html;
  must(done.includes("Get account details on WhatsApp"), "without real bank details, the customer is sent to WhatsApp");
  must(!done.includes("0000000000") && !done.includes("Your Bank Name"), "the placeholder bank account is never shown");
  const b = await post("/orders", { ...buyer, items: [{ productId: ready[1].id, quantity: 1 }], deliveryMethod: "PICKUP", city: "Benin City", state: "Edo", paymentMethod: "PAY_ON_DELIVERY" });
  must(b.status === 201, "a customer can choose pay at pickup");
  console.log("Ordering works.");
})().catch((e) => { console.error("  ✗", e.message); process.exit(1); });
export {};
