"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { FlaskConical } from "lucide-react";
import { api } from "@/lib/client";

/** Development-only stand-in for the Paystack/Flutterwave payment page. Disabled in production. */
function Simulate() {
  const sp = useSearchParams();
  const router = useRouter();
  const ref = sp.get("ref") ?? "";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const go = async (outcome: "success" | "fail") => {
    setBusy(true);
    try {
      const r = await api<{ orderNumber: string; receipt: string }>("/payments/simulate", { method: "POST", json: { reference: ref, outcome } });
      router.replace(`/checkout/success?order=${r.orderNumber}&t=${r.receipt}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <div className="container-x flex min-h-[60vh] items-center justify-center py-12">
      <div className="card w-full max-w-md p-8 text-center">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber-100 text-amber-700"><FlaskConical size={26} /></div>
        <p className="mt-4 text-xs font-bold tracking-widest text-amber-700 uppercase">Test mode, no real money</p>
        <h1 className="mt-1 text-xl font-extrabold">Simulated payment page</h1>
        <p className="mt-2 text-sm text-muted">Real Paystack/Flutterwave keys aren&apos;t configured yet, so this page stands in for the payment provider. Reference: <code className="text-xs">{ref}</code></p>
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        <div className="mt-6 grid gap-2">
          <button disabled={busy} onClick={() => go("success")} className="btn-primary btn-lg">Simulate successful payment</button>
          <button disabled={busy} onClick={() => go("fail")} className="btn-outline">Simulate failed payment</button>
        </div>
      </div>
    </div>
  );
}

export default function SimulatePage() {
  return <Suspense><Simulate /></Suspense>;
}
