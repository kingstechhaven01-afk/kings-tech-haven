import { bankInfo } from "./bank";
import { db } from "./db";
import { SITE } from "./site";
import { getSettings } from "./settings";
import { formatNaira } from "./format";
import { ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL } from "./constants";

type Mail = { to: string; subject: string; html: string; replyTo?: string };

/** Sends email through Resend when RESEND_API_KEY is set; otherwise logs it (development). */
export async function sendMail(mail: Mail) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info(`[mail:dev] To: ${mail.to} | ${mail.subject} (set RESEND_API_KEY to send real emails)`);
    return { sent: false };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "King's Tech Haven <onboarding@resend.dev>",
      to: [mail.to],
      subject: mail.subject,
      html: mail.html,
      reply_to: mail.replyTo,
    }),
  });
  if (!res.ok) console.error("[mail] Resend error", res.status, await res.text());
  return { sent: res.ok };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendOrderEmail(orderId: string, kind: "placed" | "paid" | "status") {
  const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) return;
  const s = await getSettings();
  const heading =
    kind === "status"
      ? `Your order is now: ${ORDER_STATUS_LABEL[order.status] ?? order.status}`
      : kind === "paid"
        ? "Payment received. Your order is confirmed!"
        : "Thank you for your order!";
  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #eef0f8">${esc(i.name)} × ${i.quantity}</td><td style="padding:8px 0;border-bottom:1px solid #eef0f8;text-align:right">${formatNaira(i.unitPrice * i.quantity)}</td></tr>`,
    )
    .join("");
  const bank =
    order.paymentMethod === "BANK_TRANSFER" && order.paymentStatus !== "PAID"
      ? bankInfo(s).ready
        ? `<div style="background:#f3f5ff;border-radius:12px;padding:16px;margin:16px 0"><b>Pay by bank transfer</b><br>Bank: ${esc(s.bankName)}<br>Account name: ${esc(s.bankAccountName)}<br>Account number: <b>${esc(s.bankAccountNumber)}</b><br>Amount: <b>${formatNaira(order.total)}</b><br>Use <b>${order.orderNumber}</b> as the transfer narration.</div>`
        : `<div style="background:#f3f5ff;border-radius:12px;padding:16px;margin:16px 0"><b>Pay by bank transfer</b><br>Amount: <b>${formatNaira(order.total)}</b><br>Message us on WhatsApp (${esc(s.phone)}) with order <b>${order.orderNumber}</b> and we will confirm your item and send our account details.</div>`
      : "";
  const html = `<div style="font-family:Poppins,Arial,sans-serif;max-width:560px;margin:auto;color:#00084F">
  <div style="background:#00084F;color:#fff;padding:20px 24px;border-radius:16px 16px 0 0"><b style="font-size:18px;letter-spacing:.5px">KING'S TECH HAVEN</b><br><span style="opacity:.75;font-size:12px">${esc(s.tagline)}</span></div>
  <div style="border:1px solid #e6e9f5;border-top:0;padding:24px;border-radius:0 0 16px 16px">
  <h2 style="margin:0 0 8px">${esc(heading)}</h2>
  <p>Hi ${esc(order.fullName.split(" ")[0])}, order <b>${order.orderNumber}</b> · ${ORDER_STATUS_LABEL[order.status]}</p>
  ${bank}
  <table style="width:100%;border-collapse:collapse;font-size:14px">${rows}
  <tr><td style="padding:6px 0">Subtotal</td><td style="text-align:right">${formatNaira(order.subtotal)}</td></tr>
  ${order.discount ? `<tr><td>Discount</td><td style="text-align:right">−${formatNaira(order.discount)}</td></tr>` : ""}
  ${order.pointsDiscount ? `<tr><td>King Points (${order.pointsRedeemed})</td><td style="text-align:right">−${formatNaira(order.pointsDiscount)}</td></tr>` : ""}
  <tr><td style="padding:6px 0">Delivery</td><td style="text-align:right">${order.deliveryMethod === "PICKUP" ? "Store pickup" : formatNaira(order.shippingFee)}</td></tr>
  <tr><td style="padding:8px 0;font-weight:700">Total</td><td style="text-align:right;font-weight:700">${formatNaira(order.total)}</td></tr></table>
  <p style="font-size:14px">Payment: ${PAYMENT_METHOD_LABEL[order.paymentMethod]}</p>
  <p><a href="${SITE.url}/track-order?order=${order.orderNumber}" style="background:#152CFF;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;display:inline-block">Track your order</a></p>
  <p style="font-size:13px;color:#5b6190">Questions? Call or WhatsApp ${esc(s.phone)} · ${esc(s.email)}<br>${esc(s.address)}</p></div></div>`;

  await sendMail({ to: order.email, subject: `${heading} (${order.orderNumber})`, html, replyTo: s.email });
  if (kind !== "status" && process.env.ADMIN_NOTIFY_EMAIL)
    await sendMail({ to: process.env.ADMIN_NOTIFY_EMAIL, subject: `New order ${order.orderNumber} · ${formatNaira(order.total)}`, html });
}
