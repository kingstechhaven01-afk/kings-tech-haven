"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Building2, CreditCard, Crown, Loader2, Lock, MapPin, ShieldCheck, Store, Truck, Wallet } from "lucide-react";
import { useStore } from "@/components/store/StoreProvider";
import { api, ClientError } from "@/lib/client";
import { formatNaira } from "@/lib/format";
import { NIGERIAN_STATES } from "@/lib/constants";
import { COUPON_KEY, type QuoteResult } from "../cart/CartView";
import { EmptyState } from "@/components/ui/EmptyState";
import { ShoppingBag } from "lucide-react";
import { GiftLines } from "@/components/celebrations/GiftLines";
import { BirthdayPicker, birthdayPayload, emptyBirthday } from "@/components/celebrations/BirthdayPicker";

type Address = { id: string; label: string; fullName: string; phone: string; line1: string; line2: string | null; city: string; state: string };
type Options = {
  payments: { PAYSTACK: { enabled: boolean }; FLUTTERWAVE: { enabled: boolean }; BANK_TRANSFER: { enabled: boolean; ready: boolean; bankName: string; accountName: string; accountNumber: string }; PAY_ON_DELIVERY: { enabled: boolean; states: string[] } };
  simulator: boolean;
  pickupAddress: string;
};
type PM = "PAYSTACK" | "FLUTTERWAVE" | "BANK_TRANSFER" | "PAY_ON_DELIVERY";

export function CheckoutView({ user, addresses, askBirthday = false }: { user: { email: string; firstName: string; lastName: string; phone: string | null } | null; addresses: Address[]; askBirthday?: boolean }) {
  const { cart, ready, clearCart } = useStore();
  const router = useRouter();
  const def = addresses[0];
  const [form, setForm] = useState({
    email: user?.email ?? "",
    fullName: def?.fullName ?? (user ? `${user.firstName} ${user.lastName}` : ""),
    phone: def?.phone ?? user?.phone ?? "",
    addressLine1: def?.line1 ?? "",
    addressLine2: def?.line2 ?? "",
    city: def?.city ?? "",
    state: def?.state ?? "Edo",
    deliveryNote: "",
  });
  const [method, setMethod] = useState<"DELIVERY" | "PICKUP">("DELIVERY");
  const [payment, setPayment] = useState<PM | null>(null);
  const [saveAddress, setSaveAddress] = useState(!!user && !addresses.length);
  const [options, setOptions] = useState<Options | null>(null);
  const [quote, setQuote] = useState<QuoteResult | null>(null);
  const [coupon, setCoupon] = useState<string | null>(null);
  const [usePoints, setUsePoints] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [birthday, setBirthday] = useState(emptyBirthday);
  const [showBirthday, setShowBirthday] = useState(false);

  useEffect(() => { setCoupon(sessionStorage.getItem(COUPON_KEY)); api<Options>("/checkout/options").then(setOptions).catch(() => {}); }, []);

  const items = useMemo(() => cart.map((c) => ({ productId: c.productId, quantity: c.quantity })), [cart]);
  useEffect(() => {
    if (!ready || !items.length) return;
    const t = setTimeout(() => {
      api<QuoteResult>("/checkout/quote", { method: "POST", json: { items, couponCode: coupon, deliveryMethod: method, state: form.state, city: form.city, usePoints } }).then(setQuote).catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [items, coupon, method, form.state, form.city, ready, usePoints]);

  const podAllowed = !!options && (method === "PICKUP" || options.payments.PAY_ON_DELIVERY.states.map((s) => s.toLowerCase()).includes(form.state.toLowerCase()));
  useEffect(() => { if (payment === "PAY_ON_DELIVERY" && !podAllowed) setPayment(null); }, [podAllowed, payment]);

  if (!ready) return <p className="py-16 text-center text-muted">Loading…</p>;
  if (!cart.length) return <div className="py-12"><EmptyState icon={<ShoppingBag size={28} />} title="Your cart is empty" cta={{ href: "/shop", label: "Continue shopping" }} /></div>;

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const err = (k: string) => errors[k] && <p className="mt-1 text-xs text-danger">{errors[k]}</p>;

  const payOptions: { id: PM; title: string; body: string; icon: React.ReactNode; enabled: boolean; test?: boolean }[] = options
    ? [
        { id: "PAYSTACK", title: "Pay with Paystack", body: "Card, bank transfer, USSD or bank app", icon: <CreditCard size={20} />, enabled: options.payments.PAYSTACK.enabled || options.simulator, test: !options.payments.PAYSTACK.enabled },
        { id: "FLUTTERWAVE", title: "Pay with Flutterwave", body: "Card, bank account, USSD or mobile money", icon: <Wallet size={20} />, enabled: options.payments.FLUTTERWAVE.enabled || options.simulator, test: !options.payments.FLUTTERWAVE.enabled },
        { id: "BANK_TRANSFER", title: "Direct bank transfer", body: options.payments.BANK_TRANSFER.ready ? "Transfer to our account; we confirm and dispatch" : "Order now. We confirm your item and send our account details on WhatsApp", icon: <Building2 size={20} />, enabled: true },
        { id: "PAY_ON_DELIVERY", title: method === "PICKUP" ? "Pay at pickup" : "Pay on delivery", body: method === "PICKUP" ? "Pay by POS, transfer or cash when you collect" : `Available in ${options.payments.PAY_ON_DELIVERY.states.join(", ")}`, icon: <Store size={20} />, enabled: podAllowed },
      ].filter((o) => o.enabled || o.id === "PAY_ON_DELIVERY") as { id: PM; title: string; body: string; icon: React.ReactNode; enabled: boolean; test?: boolean }[]
    : [];

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setFormError("");
    if (!payment) return setFormError("Please choose how you'd like to pay.");
    setBusy(true);
    try {
      const res = await api<{ orderNumber: string; receipt: string; paymentUrl: string | null }>("/orders", {
        method: "POST",
        json: { items, couponCode: coupon, ...form, deliveryMethod: method, paymentMethod: payment, saveAddress, birthday: askBirthday ? birthdayPayload(birthday) : null, source: "WEB", usePoints: usePoints && !!quote?.pointsApplied },
      });
      sessionStorage.removeItem(COUPON_KEY);
      clearCart();
      if (res.paymentUrl) window.location.href = res.paymentUrl;
      else router.push(`/checkout/success?order=${res.orderNumber}&t=${res.receipt}`);
    } catch (e2) {
      const ce = e2 as ClientError;
      if (Array.isArray(ce.details)) setErrors(Object.fromEntries((ce.details as { path: string; message: string }[]).map((d) => [d.path, d.message])));
      setFormError(ce.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={placeOrder} className="mt-6 grid gap-6 lg:grid-cols-[1fr_400px]" noValidate>
      <div className="space-y-5">
        {!user && <p className="card px-5 py-3 text-sm">Have an account? <Link href="/login?next=/checkout" className="font-semibold text-blue">Sign in</Link> for faster checkout and order history. Or continue as a guest.</p>}

        <section className="card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-display text-sm font-extrabold uppercase"><span className="grid size-6 place-items-center rounded-full bg-navy text-[11px] text-white">1</span> Contact details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label htmlFor="fullName" className="label">Full name</label><input id="fullName" className="input" value={form.fullName} onChange={set("fullName")} autoComplete="name" required />{err("fullName")}</div>
            <div><label htmlFor="email" className="label">Email (for your receipt)</label><input id="email" type="email" className="input" value={form.email} onChange={set("email")} autoComplete="email" required />{err("email")}</div>
            <div><label htmlFor="phone" className="label">Phone / WhatsApp</label><input id="phone" type="tel" className="input" value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="080…" required />{err("phone")}</div>
            {askBirthday && (
              <div className="sm:col-span-2">
                {showBirthday ? (
                  <>
                    <label className="label" htmlFor="co-bday-day">Your birthday (optional): we&apos;ll send you a birthday treat</label>
                    <BirthdayPicker idPrefix="co-bday" value={birthday} onChange={setBirthday} />
                  </>
                ) : (
                  <button type="button" onClick={() => setShowBirthday(true)} className="text-left text-sm text-muted hover:text-blue">🎂 <span className="font-semibold text-blue">Add your birthday</span> (optional) and we&apos;ll celebrate you with a treat.</button>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-display text-sm font-extrabold uppercase"><span className="grid size-6 place-items-center rounded-full bg-navy text-[11px] text-white">2</span> Delivery</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Delivery method">
            {([["DELIVERY", "Deliver to me", "Nationwide delivery, fee by location", <Truck key="t" size={20} />], ["PICKUP", "Store pickup (free)", "Collect at our Benin City store", <MapPin key="m" size={20} />]] as const).map(([id, t, b, icon]) => (
              <label key={id} className={`flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition ${method === id ? "border-blue bg-blue-50/50" : "border-line hover:border-blue/30"}`}>
                <input type="radio" name="method" className="sr-only" checked={method === id} onChange={() => setMethod(id)} />
                <span className={method === id ? "text-blue" : "text-muted"}>{icon}</span>
                <span><span className="block text-sm font-semibold text-navy">{t}</span><span className="text-xs text-muted">{b}</span></span>
              </label>
            ))}
          </div>

          {method === "DELIVERY" ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {addresses.length > 0 && (
                <div className="sm:col-span-2">
                  <label htmlFor="saved" className="label">Saved addresses</label>
                  <select id="saved" className="input" defaultValue={def?.id} onChange={(e) => { const a = addresses.find((x) => x.id === e.target.value); if (a) setForm((f) => ({ ...f, fullName: a.fullName, phone: a.phone, addressLine1: a.line1, addressLine2: a.line2 ?? "", city: a.city, state: a.state })); }}>
                    {addresses.map((a) => <option key={a.id} value={a.id}>{a.label}: {a.line1}, {a.city}</option>)}
                  </select>
                </div>
              )}
              <div className="sm:col-span-2"><label htmlFor="a1" className="label">Street address</label><input id="a1" className="input" value={form.addressLine1} onChange={set("addressLine1")} autoComplete="address-line1" placeholder="House number and street" />{err("addressLine1")}</div>
              <div className="sm:col-span-2"><label htmlFor="a2" className="label">Landmark / apartment (optional)</label><input id="a2" className="input" value={form.addressLine2} onChange={set("addressLine2")} autoComplete="address-line2" placeholder="e.g. Opposite First Bank" /></div>
              <div><label htmlFor="city" className="label">City / town</label><input id="city" className="input" value={form.city} onChange={set("city")} autoComplete="address-level2" placeholder="e.g. Benin City" />{err("city")}</div>
              <div><label htmlFor="state" className="label">State</label><select id="state" className="input" value={form.state} onChange={set("state")} autoComplete="address-level1">{NIGERIAN_STATES.map((s) => <option key={s}>{s}</option>)}</select>{err("state")}</div>
              {user && <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="size-4 accent-[#152CFF]" /> Save this address to my account</label>}
              {quote?.zone && <p className="flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm text-navy sm:col-span-2"><Truck size={16} className="text-blue" /> <span><b>{quote.zone.name}</b>: {quote.shippingFee ? formatNaira(quote.shippingFee) : "Free"} · {quote.zone.etaText}</span></p>}
              {quote?.deliveryMessage && <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 sm:col-span-2">{quote.deliveryMessage}</p>}
            </div>
          ) : (
            <p className="mt-5 flex gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm text-navy"><MapPin size={16} className="mt-0.5 shrink-0 text-blue" /> Pick up at: {options?.pickupAddress}. We&apos;ll call you when it&apos;s ready.</p>
          )}
          <div className="mt-4"><label htmlFor="note" className="label">Order note (optional)</label><textarea id="note" className="input min-h-20" value={form.deliveryNote} onChange={set("deliveryNote")} placeholder="Anything we should know about your order or delivery?" /></div>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-display text-sm font-extrabold uppercase"><span className="grid size-6 place-items-center rounded-full bg-navy text-[11px] text-white">3</span> Payment</h2>
          {!options ? <p className="mt-4 text-sm text-muted">Loading payment options…</p> : (
            <div className="mt-4 space-y-3" role="radiogroup" aria-label="Payment method">
              {payOptions.map((o) => (
                <label key={o.id} className={`flex gap-3 rounded-2xl border-2 p-4 transition ${!o.enabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"} ${payment === o.id ? "border-blue bg-blue-50/50" : "border-line hover:border-blue/30"}`}>
                  <input type="radio" name="payment" className="sr-only" disabled={!o.enabled} checked={payment === o.id} onChange={() => setPayment(o.id)} />
                  <span className={payment === o.id ? "text-blue" : "text-muted"}>{o.icon}</span>
                  <span className="flex-1">
                    <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-navy">{o.title}{o.test && o.enabled && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 uppercase">Test mode</span>}</span>
                    <span className="text-xs text-muted">{o.enabled ? o.body : o.id === "PAY_ON_DELIVERY" ? "Not available for this location" : "Coming soon"}</span>
                    {o.id === "BANK_TRANSFER" && payment === "BANK_TRANSFER" && (
                      <span className="mt-3 block rounded-xl bg-white p-3 text-xs text-navy">
                        {options.payments.BANK_TRANSFER.ready ? "You'll get our bank details on the next page and by email. Use your order number as the narration. We'll confirm your payment and dispatch your order." : "Place your order first, then tap the WhatsApp button on the next page. You pay only after we confirm your item is ready."}
                      </span>
                    )}
                  </span>
                </label>
              ))}
              {options.simulator && <p className="text-xs text-amber-700">Test mode: Paystack/Flutterwave keys aren&apos;t set, so online payments open a simulated payment page. No money moves.</p>}
            </div>
          )}
        </section>
      </div>

      <aside className="card h-fit p-6 lg:sticky lg:top-36">
        <h2 className="font-display text-base font-extrabold uppercase">Your order</h2>
        <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto">
          {(quote?.lines ?? []).map((l) => (
            <li key={l.productId} className="flex gap-3">
              <span className="relative size-14 shrink-0 rounded-lg bg-cloud">{l.image && <Image src={l.image} alt="" fill sizes="56px" className="object-contain p-1.5" />}<span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-navy text-[10px] font-bold text-white">{l.quantity}</span></span>
              <span className="min-w-0 flex-1"><span className="line-clamp-2 text-sm font-medium">{l.name}</span>{l.problem && <span className="text-xs text-danger">{l.problem}</span>}</span>
              <span className="text-sm font-semibold">{formatNaira(l.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <GiftLines gifts={quote?.gifts} />
        <dl className="mt-5 space-y-2.5 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{quote ? formatNaira(quote.subtotal) : "…"}</dd></div>
          {!!quote?.discount && <div className="flex justify-between text-success"><dt>Discount ({quote.couponCode})</dt><dd>−{formatNaira(quote.discount)}</dd></div>}
          {!!quote?.pointsDiscount && <div className="flex justify-between text-violet"><dt>King Points ({quote.pointsApplied.toLocaleString()} pts)</dt><dd>−{formatNaira(quote.pointsDiscount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{method === "PICKUP" ? "Free pickup" : quote?.zone ? (quote.shippingFee ? formatNaira(quote.shippingFee) : "Free") : "Enter address"}</dd></div>
          <div className="flex justify-between border-t border-line pt-3"><dt className="font-semibold">Total</dt><dd className="font-display text-xl font-extrabold text-navy">{quote ? formatNaira(quote.total) : "…"}</dd></div>
        </dl>
        {quote?.points && quote.points.balance > 0 && (
          <label className={`mt-4 flex gap-3 rounded-2xl border-2 p-3.5 text-sm transition ${quote.points.maxPoints > 0 ? "cursor-pointer" : "opacity-60"} ${usePoints && quote.pointsApplied ? "border-violet bg-violet-50/60" : "border-line"}`}>
            <input type="checkbox" className="mt-0.5 size-4 accent-[#7200FF]" checked={usePoints} disabled={quote.points.maxPoints <= 0} onChange={(e) => setUsePoints(e.target.checked)} />
            <span>
              <span className="flex items-center gap-1.5 font-semibold text-navy"><Crown size={14} className="text-violet" /> Use my King Points</span>
              <span className="block text-xs text-muted">
                {quote.points.maxPoints > 0
                  ? `Save ${formatNaira(quote.points.maxNaira)} with ${quote.points.maxPoints.toLocaleString()} of your ${quote.points.balance.toLocaleString()} points.`
                  : quote.points.balance < quote.points.minRedeemPoints
                    ? `You have ${quote.points.balance.toLocaleString()} points. You can spend them from ${quote.points.minRedeemPoints.toLocaleString()}.`
                    : "Points can't be used on this order."}
              </span>
            </span>
          </label>
        )}
        {!!quote?.pointsToEarn && <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-violet"><Crown size={13} /> {user ? `You'll earn ${quote.pointsToEarn.toLocaleString()} King Points when this order is delivered.` : `Sign in to earn ${quote.pointsToEarn.toLocaleString()} King Points on this order.`}</p>}
        {formError && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-danger">{formError}</p>}
        <button disabled={busy || !quote || quote.hasProblems} className="btn-primary btn-lg mt-5 w-full">
          {busy ? <Loader2 size={17} className="animate-spin" /> : <Lock size={16} />} {payment === "PAYSTACK" || payment === "FLUTTERWAVE" ? `Pay ${quote ? formatNaira(quote.total) : ""}` : "Place order"}
        </button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted"><ShieldCheck size={14} className="text-success" /> Payments are processed securely by our payment partners.</p>
        <p className="mt-2 text-center text-[11px] text-muted">By placing your order you agree to our <Link href="/terms" className="underline">terms</Link> and <Link href="/warranty-returns" className="underline">returns policy</Link>.</p>
      </aside>
    </form>
  );
}
