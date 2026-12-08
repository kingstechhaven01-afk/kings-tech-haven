"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatNaira } from "@/lib/format";

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, setQuantity, removeFromCart } = useStore();
  const subtotal = cart.reduce((s, l) => s + l.price * l.quantity, 0);
  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [cartOpen, setCartOpen]);
  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-[65]" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div className="absolute inset-0 bg-navy/40 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md animate-fade-up flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-base font-extrabold uppercase">Your cart <span className="text-muted">({cart.length})</span></h2>
          <button onClick={() => setCartOpen(false)} aria-label="Close cart" className="grid size-10 place-items-center rounded-full hover:bg-cloud"><X size={20} /></button>
        </div>
        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="mb-4 grid size-16 place-items-center rounded-2xl bg-blue-50 text-blue"><ShoppingBag size={28} /></div>
            <p className="font-display font-bold text-navy">Your cart is empty</p>
            <p className="mt-1 text-sm text-muted">Find something you&apos;ll love.</p>
            <Link href="/shop" onClick={() => setCartOpen(false)} className="btn-primary mt-5">Start shopping</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {cart.map((l) => (
                <li key={l.productId} className="flex gap-3 py-4">
                  <Link href={`/product/${l.slug}`} onClick={() => setCartOpen(false)} className="relative size-20 shrink-0 rounded-xl bg-cloud">{l.image && <Image src={l.image} alt="" fill sizes="80px" className="object-contain p-2" />}</Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link href={`/product/${l.slug}`} onClick={() => setCartOpen(false)} className="line-clamp-2 text-sm font-semibold hover:text-blue">{l.name}</Link>
                    <p className="mt-0.5 text-sm font-bold text-navy">{formatNaira(l.price)}</p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center rounded-full border border-line">
                        <button onClick={() => setQuantity(l.productId, l.quantity - 1)} aria-label="Decrease quantity" className="grid size-8 place-items-center text-navy hover:text-blue"><Minus size={14} /></button>
                        <span className="w-7 text-center text-sm font-semibold" aria-live="polite">{l.quantity}</span>
                        <button onClick={() => setQuantity(l.productId, l.quantity + 1)} aria-label="Increase quantity" className="grid size-8 place-items-center text-navy hover:text-blue"><Plus size={14} /></button>
                      </div>
                      <button onClick={() => removeFromCart(l.productId)} aria-label={`Remove ${l.name}`} className="p-2 text-muted hover:text-danger"><Trash2 size={16} /></button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-line p-5">
              <div className="flex items-center justify-between text-sm"><span className="text-muted">Subtotal</span><span className="font-display text-lg font-extrabold text-navy">{formatNaira(subtotal)}</span></div>
              <p className="mt-1 text-xs text-muted">Delivery fee is calculated at checkout based on your location.</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Link href="/cart" onClick={() => setCartOpen(false)} className="btn-outline">View cart</Link>
                <Link href="/checkout" onClick={() => setCartOpen(false)} className="btn-primary">Checkout</Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
