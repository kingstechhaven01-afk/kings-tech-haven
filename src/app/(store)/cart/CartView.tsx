"use client";
import Image from "next/image";
import { GiftLines } from "@/components/celebrations/GiftLines";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertTriangle, Lock, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { Crown } from "lucide-react";
import { useStore } from "@/components/store/StoreProvider";
import { api } from "@/lib/client";
import { formatNaira } from "@/lib/format";
import { EmptyState } from "@/components/ui/EmptyState";

export type QuoteResult = {
  lines: { productId: string; slug: string; name: string; image: string | null; unitPrice: number; quantity: number; lineTotal: number; stock: number; problem?: string }[];
  subtotal: number; discount: number; couponCode: string | null; couponMessage?: string; shippingFee: number; total: number; hasProblems: boolean;
  zone: { name: string; etaText: string; fee: number; freeAbove: number | null } | null; deliveryMessage?: string;
  gifts?: { name: string; quantity: number; promo: string; image?: string }[];
  points: null | { balance: number; maxPoints: number; maxNaira: number; applied: number; discount: number; minRedeemPoints: number; pointValueNaira: number };
  pointsDiscount: number; pointsApplied: number; pointsToEarn: number;
};

export const COUPON_KEY = "kth_coupon";

export function CartView() {
  const { cart, setQuantity, removeFromCart, ready } = useStore();
  const [quote, setQuote] = useState<QuoteResult | null>(null);
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState<string | null>(null);

  useEffect(() => { setApplied(sessionStorage.getItem(COUPON_KEY)); }, []);
  useEffect(() => {
    if (!ready || !cart.length) return setQuote(null);
    const t = setTimeout(() => {
      api<QuoteResult>("/checkout/quote", { method: "POST", json: { items: cart.map((c) => ({ productId: c.productId, quantity: c.quantity })), couponCode: applied, deliveryMethod: "PICKUP" } }).then(setQuote).catch(() => {});
    }, 150);
    return () => clearTimeout(t);
  }, [cart, applied, ready]);

  if (!ready) return <div className="container-x py-16 text-center text-muted">Loading your cart…</div>;
  if (!cart.length) return <div className="container-x py-12"><EmptyState icon={<ShoppingBag size={28} />} title="Your cart is empty" body="Browse our best sellers and find your next device." cta={{ href: "/shop", label: "Start shopping" }} /></div>;

  const lineInfo = (id: string) => quote?.lines.find((l) => l.productId === id);

  return (
    <div className="container-x grid gap-8 py-8 lg:grid-cols-[1fr_380px]">
      <ul className="space-y-3">
        {cart.map((l) => {
          const q = lineInfo(l.productId);
          const price = q?.unitPrice ?? l.price;
          return (
            <li key={l.productId} className="card flex gap-4 p-4">
              <Link href={`/product/${l.slug}`} className="relative size-24 shrink-0 rounded-xl bg-cloud sm:size-28">{l.image && <Image src={l.image} alt="" fill sizes="112px" className="object-contain p-2" />}</Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-3">
                  <Link href={`/product/${l.slug}`} className="line-clamp-2 font-semibold text-navy hover:text-blue">{l.name}</Link>
                  <p className="shrink-0 font-display font-extrabold text-navy">{formatNaira(price * l.quantity)}</p>
                </div>
                <p className="text-sm text-muted">{formatNaira(price)} each</p>
                {q?.problem && <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-danger"><AlertTriangle size={13} /> {q.problem}</p>}
                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="flex items-center rounded-full border border-line">
                    <button onClick={() => setQuantity(l.productId, l.quantity - 1)} aria-label="Decrease quantity" className="grid size-9 place-items-center hover:text-blue"><Minus size={14} /></button>
                    <span className="w-8 text-center text-sm font-semibold">{l.quantity}</span>
                    <button onClick={() => setQuantity(l.productId, l.quantity + 1)} disabled={!!q && l.quantity >= q.stock} aria-label="Increase quantity" className="grid size-9 place-items-center hover:text-blue disabled:opacity-30"><Plus size={14} /></button>
                  </div>
                  <button onClick={() => removeFromCart(l.productId)} className="flex items-center gap-1 text-xs font-semibold text-muted hover:text-danger"><Trash2 size={14} /> Remove</button>
                </div>
              </div>
            </li>
          );
        })}
        <li><Link href="/shop" className="text-sm font-semibold text-blue">← Continue shopping</Link></li>
      </ul>

      <aside className="card h-fit p-6 lg:sticky lg:top-36">
        <h2 className="font-display text-base font-extrabold uppercase">Order summary</h2>
        <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); const c = code.trim().toUpperCase(); setApplied(c || null); c ? sessionStorage.setItem(COUPON_KEY, c) : sessionStorage.removeItem(COUPON_KEY); }}>
          <div className="relative flex-1"><Tag size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" /><input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Promo code" aria-label="Promo code" className="input pl-9 uppercase" /></div>
          <button className="btn-outline">Apply</button>
        </form>
        {applied && quote?.couponMessage && <p className="mt-2 text-xs text-danger">{quote.couponMessage}</p>}
        {quote?.couponCode && <p className="mt-2 flex items-center justify-between text-xs font-semibold text-success">Code {quote.couponCode} applied <button onClick={() => { setApplied(null); setCode(""); sessionStorage.removeItem(COUPON_KEY); }} className="text-muted underline">Remove</button></p>}
        <GiftLines gifts={quote?.gifts} />
        <dl className="mt-5 space-y-2.5 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="font-semibold">{quote ? formatNaira(quote.subtotal) : "…"}</dd></div>
          {!!quote?.discount && <div className="flex justify-between text-success"><dt>Discount</dt><dd>−{formatNaira(quote.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd className="text-right text-muted">Calculated at checkout</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-base"><dt className="font-semibold">Total</dt><dd className="font-display text-xl font-extrabold text-navy">{quote ? formatNaira(quote.subtotal - quote.discount) : "…"}</dd></div>
        </dl>
          {!!quote?.pointsToEarn && <p className="flex items-center gap-1.5 mt-4 rounded-xl bg-violet-50 px-3 py-2 text-xs font-semibold text-violet"><Crown size={13} /> This order earns {quote.pointsToEarn.toLocaleString()} King Points{quote.points ? (quote.points.maxPoints > 0 ? `. You can use ${formatNaira(quote.points.maxNaira)} of your points at checkout.` : "") : ". Sign in to collect them."}</p>}
        <Link href="/checkout" aria-disabled={quote?.hasProblems} className={`btn-primary btn-lg mt-5 w-full ${quote?.hasProblems ? "pointer-events-none opacity-50" : ""}`}><Lock size={16} /> Proceed to checkout</Link>
        {quote?.hasProblems && <p className="mt-2 text-center text-xs text-danger">Please fix the items marked above.</p>}
        <p className="mt-3 text-center text-xs text-muted">Pay with card, bank transfer, USSD or on pickup.</p>
      </aside>
    </div>
  );
}
