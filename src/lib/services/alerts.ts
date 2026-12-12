import { db } from "../db";
import { sendMail } from "../mailer";
import { formatNaira } from "../format";
import { SITE } from "../site";
import { getLoyaltySettings } from "./loyalty";
import { pushToPerson } from "../push";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/**
 * Wishlist price-drop alerts. Looks for saved items whose price is now lower than when the customer
 * saved them (or than the last price we told them about), then sends one in-app alert + one email
 * per customer. Runs after a product price is changed in Admin and after each catalogue sync.
 * Safe to run any time: each drop is only announced once.
 */
export async function checkPriceDrops(productIds?: string[]) {
  const s = await getLoyaltySettings();
  // First save of an old wishlist row: remember today's price (no alert).
  const missing = await db.wishlistItem.findMany({ where: { priceWhenSaved: null, ...(productIds ? { productId: { in: productIds } } : {}) }, select: { id: true, product: { select: { price: true } } }, take: 2000 });
  for (const m of missing) await db.wishlistItem.update({ where: { id: m.id }, data: { priceWhenSaved: m.product.price } });
  if (!s.priceDropAlerts) return { alerted: 0 };

  const rows = await db.wishlistItem.findMany({
    where: { priceWhenSaved: { not: null }, product: { status: "ACTIVE", stock: { gt: 0 } }, ...(productIds ? { productId: { in: productIds } } : {}) },
    select: { id: true, userId: true, priceWhenSaved: true, lastAlertPrice: true, user: { select: { email: true, firstName: true, isActive: true } }, product: { select: { name: true, slug: true, price: true } } },
    take: 5000,
  });
  const drops = rows.filter((r) => {
    const ref = Math.min(r.priceWhenSaved!, r.lastAlertPrice ?? Infinity);
    return r.product.price < ref && r.user.isActive;
  });
  const byUser = new Map<string, typeof drops>();
  for (const d of drops) byUser.set(d.userId, [...(byUser.get(d.userId) ?? []), d]);

  for (const [userId, items] of byUser) {
    await db.$transaction([
      ...items.map((i) => db.wishlistItem.update({ where: { id: i.id }, data: { lastAlertPrice: i.product.price } })),
      ...items.map((i) =>
        db.notification.create({
          data: { userId, type: "PRICE_DROP", title: `Price drop: ${i.product.name}`, body: `Now ${formatNaira(i.product.price)} (was ${formatNaira(i.priceWhenSaved!)}).`, href: `/product/${i.product.slug}` },
        }),
      ),
    ]);
    const one = items[0];
    pushToPerson(
      { userId },
      items.length === 1
        ? { title: `Price drop: ${one.product.name}`, body: `Now ${formatNaira(one.product.price)} (was ${formatNaira(one.priceWhenSaved!)}). Tap to grab it.`, url: `/product/${one.product.slug}`, tag: "price-drop" }
        : { title: `${items.length} wishlist items just got cheaper`, body: items.map((i) => i.product.name).slice(0, 3).join(", "), url: "/wishlist", tag: "price-drop" },
    ).catch((e) => console.error("[price-drop push]", e));
    const u = items[0].user;
    const list = items
      .map((i) => `<li style="margin:8px 0"><a href="${SITE.url}/product/${i.product.slug}" style="color:#152CFF;font-weight:600">${esc(i.product.name)}</a><br>Now <b>${formatNaira(i.product.price)}</b> <s style="color:#8a8fb5">${formatNaira(i.priceWhenSaved!)}</s></li>`)
      .join("");
    sendMail({
      to: u.email,
      subject: items.length === 1 ? `Price drop on ${items[0].product.name}` : `${items.length} items on your wishlist just dropped in price`,
      html: `<div style="font-family:Poppins,Arial,sans-serif;max-width:560px;margin:auto;color:#00084F"><div style="background:#00084F;color:#fff;padding:20px 24px;border-radius:16px 16px 0 0"><b>KING'S TECH HAVEN</b></div><div style="border:1px solid #e6e9f5;border-top:0;padding:24px;border-radius:0 0 16px 16px"><h2 style="margin:0 0 8px">Good news, ${esc(u.firstName)}!</h2><p>Something on your wishlist is cheaper now:</p><ul style="padding-left:18px">${list}</ul><p><a href="${SITE.url}/wishlist" style="background:#152CFF;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;display:inline-block">Open my wishlist</a></p><p style="font-size:12px;color:#5b6190">Prices and stock can change quickly.</p></div></div>`,
    }).catch((e) => console.error("[price-drop mail]", e));
  }
  return { alerted: drops.length };
}
