"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/client";

function Verify() {
  const sp = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState("");
  const once = useRef(false);
  useEffect(() => {
    if (once.current) return;
    once.current = true;
    const provider = (sp.get("provider") ?? "").toUpperCase();
    const reference = sp.get("reference") ?? sp.get("trxref") ?? sp.get("tx_ref") ?? "";
    if (!reference || !["PAYSTACK", "FLUTTERWAVE"].includes(provider)) return setError("Missing payment reference.");
    if (reference.startsWith("SRV-")) {
      // Service booking deposit (see /services)
      api<{ reference: string; paid: boolean }>("/bookings/verify", { method: "POST", json: { provider, reference } })
        .then((r) => router.replace(`/services/booked/${r.reference}${r.paid ? "?paid=1" : ""}`))
        .catch((e) => setError(e.message));
      return;
    }
    api<{ orderNumber: string; receipt: string; paid: boolean }>("/payments/verify", { method: "POST", json: { provider, reference } })
      .then((r) => router.replace(`/checkout/success?order=${r.orderNumber}&t=${r.receipt}`))
      .catch((e) => setError(e.message));
  }, [sp, router]);
  return (
    <div className="container-x flex min-h-[50vh] flex-col items-center justify-center py-16 text-center">
      {error ? (
        <><h1 className="text-2xl font-extrabold">We couldn&apos;t confirm your payment</h1><p className="mt-2 text-muted">{error}</p><Link href="/track-order" className="btn-primary mt-6">Check order status</Link></>
      ) : (
        <><Loader2 className="animate-spin text-blue" size={36} /><h1 className="mt-4 text-xl font-extrabold">Confirming your payment…</h1><p className="mt-1 text-sm text-muted">Please don&apos;t close this page.</p></>
      )}
    </div>
  );
}

export default function VerifyPage() {
  return <Suspense><Verify /></Suspense>;
}
