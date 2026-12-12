import { randomBytes } from "node:crypto";
import { db } from "./db";
import { SITE } from "./site";
import { formatNaira } from "./format";
import { PAYMENT_METHOD_LABEL } from "./constants";
import { pushToStaff } from "./push";

/**
 * Instant new-order alerts for the shop owner, all free:
 *  1. ntfy phone app (no account needed). The private alert channel name is created automatically and
 *     shown in Admin → Settings → "Order alerts on your phone". Install the free "ntfy" app, subscribe.
 *  2. Telegram (optional): set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID on the server.
 *  3. Email (optional): ADMIN_NOTIFY_EMAIL + RESEND_API_KEY (sent by mailer.ts).
 *  4. Push to the KTH app on the owner's/staff phones (turn on notifications while signed in as admin).
 * Alerts never block or break checkout: every failure is only logged.
 */
const TOPIC_KEY = "orderAlertTopic";

export async function getOrderAlertTopic(): Promise<string> {
  const row = await db.setting.findUnique({ where: { key: TOPIC_KEY } });
  if (row?.value) return row.value;
  const topic = `kth-orders-${randomBytes(9).toString("hex")}`;
  await db.setting.upsert({ where: { key: TOPIC_KEY }, create: { key: TOPIC_KEY, value: topic }, update: {} });
  return (await db.setting.findUnique({ where: { key: TOPIC_KEY } }))!.value;
}

const waLink = (phone: string) => `https://wa.me/234${phone.replace(/\D/g, "").replace(/^234/, "").replace(/^0/, "")}`;

export async function notifyOwnerOfOrder(orderId: string, kind: "placed" | "paid") {
  const o = await db.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!o) return;
  const title = kind === "paid" ? `PAID: order ${o.orderNumber} · ${formatNaira(o.total)}` : `New order ${o.orderNumber} · ${formatNaira(o.total)}`;
  const lines = [
    ...o.items.map((i) => `• ${i.name} × ${i.quantity} = ${formatNaira(i.unitPrice * i.quantity)}`),
    "",
    `Customer: ${o.fullName}`,
    `Phone: ${o.phone}`,
    `Email: ${o.email}`,
    o.deliveryMethod === "PICKUP" ? "Delivery: store pickup" : `Deliver to: ${[o.addressLine1, o.addressLine2, o.city, o.state].filter(Boolean).join(", ")}`,
    `Payment: ${PAYMENT_METHOD_LABEL[o.paymentMethod] ?? o.paymentMethod} (${o.paymentStatus})`,
  ];
  const body = lines.join("\n");
  const adminUrl = `${SITE.url}/admin/orders/${o.id}`;
  const tasks: Promise<unknown>[] = [];

  const topic = await getOrderAlertTopic();
  tasks.push(
    fetch(`https://ntfy.sh/${topic}`, {
      method: "POST",
      body,
      headers: {
        Title: title.replace(/[^\x20-\x7E]/g, "N"),
        Priority: "high",
        Tags: kind === "paid" ? "moneybag" : "shopping_cart",
        Click: adminUrl,
        Actions: `view, WhatsApp customer, ${waLink(o.phone)}; view, Open order, ${adminUrl}`,
      },
      signal: AbortSignal.timeout(10_000),
    }),
  );

  const tg = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
  if (tg && chat)
    tasks.push(
      fetch(`https://api.telegram.org/bot${tg}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chat, text: `${title}\n\n${body}\n\nWhatsApp customer: ${waLink(o.phone)}\nOpen order: ${adminUrl}`, disable_web_page_preview: true }),
        signal: AbortSignal.timeout(10_000),
      }),
    );

  // 4. The KTH app itself: owner/staff phones that turned on notifications while signed in as admin.
  tasks.push(pushToStaff({ title, body: `${o.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")} · ${o.fullName}`, url: `/admin/orders/${o.id}`, tag: `admin-order-${o.id}` }));

  const results = await Promise.allSettled(tasks);
  for (const r of results) if (r.status === "rejected") console.error("[order-alert]", r.reason);
}

/**
 * General owner alert (service bookings, advertiser enquiries…) through the same free ntfy channel
 * and optional Telegram bot as order alerts. Never throws.
 */
export async function notifyOwner(a: { title: string; body: string; click?: string; whatsapp?: string; tags?: string }) {
  try {
    const tasks: Promise<unknown>[] = [];
    const topic = await getOrderAlertTopic();
    const actions = [a.whatsapp && `view, WhatsApp customer, ${waLink(a.whatsapp)}`, a.click && `view, Open, ${a.click}`].filter(Boolean).join("; ");
    tasks.push(
      fetch(`https://ntfy.sh/${topic}`, {
        method: "POST",
        body: a.body,
        headers: {
          Title: a.title.replace(/[^\x20-\x7E]/g, "N"),
          Priority: "high",
          Tags: a.tags ?? "bell",
          ...(a.click ? { Click: a.click } : {}),
          ...(actions ? { Actions: actions } : {}),
        },
        signal: AbortSignal.timeout(10_000),
      }),
    );
    const tg = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
    if (tg && chat)
      tasks.push(
        fetch(`https://api.telegram.org/bot${tg}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chat, text: [a.title, "", a.body, a.whatsapp && `WhatsApp customer: ${waLink(a.whatsapp)}`, a.click && `Open: ${a.click}`].filter(Boolean).join("\n"), disable_web_page_preview: true }),
          signal: AbortSignal.timeout(10_000),
        }),
      );
    const results = await Promise.allSettled(tasks);
    for (const r of results) if (r.status === "rejected") console.error("[owner-alert]", r.reason);
  } catch (e) {
    console.error("[owner-alert]", e);
  }
}

export { waLink };
