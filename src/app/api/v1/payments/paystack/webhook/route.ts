import { db } from "@/lib/db";
import { validPaystackSignature, verifyPayment } from "@/lib/payments";
import { markOrderPaid } from "@/lib/services/orders";
import { confirmDeposit } from "@/lib/services/bookings";

/** Set this URL in Paystack → Settings → API Keys & Webhooks: https://YOUR-DOMAIN/api/v1/payments/paystack/webhook */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!validPaystackSignature(raw, req.headers.get("x-paystack-signature"))) return new Response("invalid signature", { status: 401 });
  try {
    const event = JSON.parse(raw);
    if (event.event === "charge.success") {
      const reference = String(event.data?.reference ?? "");
      const order = await db.order.findUnique({ where: { paymentReference: reference } });
      if (!order && reference.startsWith("SRV-")) await confirmDeposit("PAYSTACK", reference); // service booking deposit
      if (order && order.paymentStatus !== "PAID") {
        const v = await verifyPayment("PAYSTACK", reference); // double-check with the API
        if (v.paid) await markOrderPaid(order.id, v.amount, "Paystack", v.providerRef);
      }
    }
  } catch (e) {
    console.error("[paystack:webhook]", e);
  }
  return new Response("ok");
}
