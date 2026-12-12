import { db } from "@/lib/db";
import { validFlutterwaveHash, verifyPayment } from "@/lib/payments";
import { markOrderPaid } from "@/lib/services/orders";
import { confirmDeposit } from "@/lib/services/bookings";

/** Set this URL in Flutterwave → Settings → Webhooks: https://YOUR-DOMAIN/api/v1/payments/flutterwave/webhook */
export async function POST(req: Request) {
  if (!validFlutterwaveHash(req.headers.get("verif-hash"))) return new Response("invalid signature", { status: 401 });
  try {
    const event = await req.json();
    const reference = String(event?.data?.tx_ref ?? "");
    if (reference && event?.data?.status === "successful") {
      const order = await db.order.findUnique({ where: { paymentReference: reference } });
      if (!order && reference.startsWith("SRV-")) await confirmDeposit("FLUTTERWAVE", reference); // service booking deposit
      if (order && order.paymentStatus !== "PAID") {
        const v = await verifyPayment("FLUTTERWAVE", reference);
        if (v.paid) await markOrderPaid(order.id, v.amount, "Flutterwave", v.providerRef);
      }
    }
  } catch (e) {
    console.error("[flutterwave:webhook]", e);
  }
  return new Response("ok");
}
