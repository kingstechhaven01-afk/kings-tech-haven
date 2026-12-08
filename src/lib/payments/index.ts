import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { SITE } from "../site";

export type PaymentProvider = "PAYSTACK" | "FLUTTERWAVE";

export const paymentConfig = () => ({
  paystack: !!process.env.PAYSTACK_SECRET_KEY,
  flutterwave: !!process.env.FLUTTERWAVE_SECRET_KEY,
  simulator: process.env.NODE_ENV !== "production" && process.env.PAYMENT_SIMULATOR === "true",
});

export const newPaymentReference = (orderNumber: string) => `${orderNumber}-${randomBytes(3).toString("hex").toUpperCase()}`;

type InitArgs = { reference: string; amount: number; email: string; name: string; phone: string; orderNumber: string };

/** Starts a hosted payment and returns the URL to send the customer to. Amount is whole Naira. */
export async function initializePayment(provider: PaymentProvider, a: InitArgs): Promise<string> {
  const callback = `${SITE.url}/checkout/verify?provider=${provider.toLowerCase()}`;
  if (provider === "PAYSTACK") {
    const key = process.env.PAYSTACK_SECRET_KEY;
    if (!key) throw new Error("Paystack is not configured yet (PAYSTACK_SECRET_KEY missing).");
    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: a.email,
        amount: a.amount * 100, // Paystack uses kobo
        currency: "NGN",
        reference: a.reference,
        callback_url: callback,
        metadata: { order_number: a.orderNumber, custom_fields: [{ display_name: "Order", variable_name: "order", value: a.orderNumber }] },
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.status) throw new Error(json.message ?? "Could not start Paystack payment");
    return json.data.authorization_url as string;
  }
  const key = process.env.FLUTTERWAVE_SECRET_KEY;
  if (!key) throw new Error("Flutterwave is not configured yet (FLUTTERWAVE_SECRET_KEY missing).");
  const res = await fetch("https://api.flutterwave.com/v3/payments", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      tx_ref: a.reference,
      amount: a.amount,
      currency: "NGN",
      redirect_url: callback,
      customer: { email: a.email, name: a.name, phonenumber: a.phone },
      customizations: { title: "King's Tech Haven", description: `Order ${a.orderNumber}`, logo: `${SITE.url}/brand/icon-192.png` },
      meta: { order_number: a.orderNumber },
    }),
  });
  const json = await res.json();
  if (!res.ok || json.status !== "success") throw new Error(json.message ?? "Could not start Flutterwave payment");
  return json.data.link as string;
}

export type Verification = { paid: boolean; amount: number; providerRef?: string; raw?: unknown };

/** Asks the provider (server to server) whether a payment really succeeded. Amount returned in whole Naira. */
export async function verifyPayment(provider: PaymentProvider, reference: string): Promise<Verification> {
  if (provider === "PAYSTACK") {
    const key = process.env.PAYSTACK_SECRET_KEY;
    if (!key) throw new Error("Paystack is not configured");
    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    const json = await res.json();
    const d = json?.data;
    return { paid: !!json.status && d?.status === "success" && d?.currency === "NGN", amount: Math.floor((d?.amount ?? 0) / 100), providerRef: String(d?.id ?? "") };
  }
  const key = process.env.FLUTTERWAVE_SECRET_KEY;
  if (!key) throw new Error("Flutterwave is not configured");
  const res = await fetch(`https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${key}` },
    cache: "no-store",
  });
  const json = await res.json();
  const d = json?.data;
  return { paid: json.status === "success" && d?.status === "successful" && d?.currency === "NGN", amount: Math.floor(d?.amount ?? 0), providerRef: String(d?.id ?? "") };
}

export function validPaystackSignature(rawBody: string, signature: string | null) {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key || !signature) return false;
  const expected = createHmac("sha512", key).update(rawBody).digest("hex");
  return expected.length === signature.length && timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export function validFlutterwaveHash(hash: string | null) {
  const secret = process.env.FLUTTERWAVE_WEBHOOK_HASH;
  if (!secret || !hash) return false;
  return secret.length === hash.length && timingSafeEqual(Buffer.from(secret), Buffer.from(hash));
}
