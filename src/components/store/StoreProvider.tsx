"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/client";

export type SessionUser = { id: string; email: string; firstName: string; lastName: string; role: string } | null;
export type CartLine = { productId: string; quantity: number; slug: string; name: string; price: number; image: string | null };
type Toast = { id: number; title: string; body?: string; tone?: "success" | "error" | "info"; href?: string; action?: string };

type Ctx = {
  user: SessionUser;
  setUser: (u: SessionUser) => void;
  cart: CartLine[];
  cartCount: number;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  addToCart: (line: Omit<CartLine, "quantity">, qty?: number, opts?: { silent?: boolean }) => void;
  setQuantity: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string, name?: string) => void;
  compare: string[];
  toggleCompare: (slug: string, name?: string) => void;
  clearCompare: () => void;
  toast: (t: Omit<Toast, "id">) => void;
  toasts: Toast[];
  dismissToast: (id: number) => void;
  ready: boolean;
};

const StoreCtx = createContext<Ctx | null>(null);
const LS = { cart: "kth_cart_v1", wish: "kth_wishlist_v1", compare: "kth_compare_v1" };

const read = <T,>(k: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};

export function StoreProvider({ initialUser, children }: { initialUser: SessionUser; children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser>(initialUser);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ready, setReady] = useState(false);
  const syncedFor = useRef<string | null>(null);

  const toast = useCallback((t: Omit<Toast, "id">) => {
    const id = Date.now() + Math.random();
    setToasts((x) => [...x.slice(-2), { ...t, id }]);
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), 4200);
  }, []);
  const dismissToast = useCallback((id: number) => setToasts((x) => x.filter((y) => y.id !== id)), []);

  // Load guest state from this device.
  useEffect(() => {
    setCart(read(LS.cart, []));
    setWishlist(read(LS.wish, []));
    setCompare(read(LS.compare, []));
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(LS.cart, JSON.stringify(cart)); }, [cart, ready]);
  useEffect(() => { if (ready) localStorage.setItem(LS.wish, JSON.stringify(wishlist)); }, [wishlist, ready]);
  useEffect(() => { if (ready) localStorage.setItem(LS.compare, JSON.stringify(compare)); }, [compare, ready]);

  // When a customer is signed in, merge this device's cart & wishlist with their account (shared with the mobile app).
  useEffect(() => {
    if (!ready || !user || syncedFor.current === user.id) return;
    syncedFor.current = user.id;
    (async () => {
      try {
        type Q = { lines: { productId: string; slug: string; name: string; unitPrice: number; image: string | null; quantity: number }[] };
        const server = await api<Q>("/cart");
        const merged = new Map<string, CartLine>();
        for (const l of server.lines) merged.set(l.productId, { productId: l.productId, slug: l.slug, name: l.name, price: l.unitPrice, image: l.image, quantity: l.quantity });
        for (const l of read<CartLine[]>(LS.cart, [])) {
          const ex = merged.get(l.productId);
          merged.set(l.productId, ex ? { ...ex, quantity: Math.min(20, Math.max(ex.quantity, l.quantity)) } : l);
        }
        const items = [...merged.values()];
        setCart(items);
        await api("/cart", { method: "PUT", json: { items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })) } });

        const localWish = read<string[]>(LS.wish, []);
        const serverWish = await api<string[]>("/wishlist/ids");
        for (const id of localWish.filter((x) => !serverWish.includes(x))) await api("/wishlist", { method: "POST", json: { productId: id, saved: true } });
        setWishlist([...new Set([...serverWish, ...localWish])]);
      } catch (e) {
        console.warn("sync failed", e);
      }
    })();
  }, [ready, user]);

  const pushCart = useCallback(
    (productId: string, quantity: number, mode: "add" | "set") => {
      if (user) api("/cart", { method: "POST", json: { productId, quantity, mode } }).catch(() => {});
    },
    [user],
  );

  const addToCart: Ctx["addToCart"] = useCallback(
    (line, qty = 1, opts) => {
      setCart((c) => {
        const ex = c.find((x) => x.productId === line.productId);
        if (ex) return c.map((x) => (x.productId === line.productId ? { ...x, ...line, quantity: Math.min(20, x.quantity + qty) } : x));
        return [...c, { ...line, quantity: qty }];
      });
      pushCart(line.productId, qty, "add");
      if (!opts?.silent) toast({ title: "Added to cart", body: line.name, tone: "success", href: "/cart", action: "View cart" });
    },
    [pushCart, toast],
  );
  const setQuantity = useCallback(
    (productId: string, qty: number) => {
      const q = Math.max(0, Math.min(20, qty));
      setCart((c) => (q === 0 ? c.filter((x) => x.productId !== productId) : c.map((x) => (x.productId === productId ? { ...x, quantity: q } : x))));
      pushCart(productId, q, "set");
    },
    [pushCart],
  );
  const removeFromCart = useCallback((productId: string) => setQuantity(productId, 0), [setQuantity]);
  const clearCart = useCallback(() => {
    setCart([]);
    if (user) api("/cart", { method: "DELETE" }).catch(() => {});
  }, [user]);

  const toggleWishlist = useCallback(
    (productId: string, name?: string) => {
      const saved = !wishlist.includes(productId);
      setWishlist((w) => (saved ? [productId, ...w.filter((x) => x !== productId)] : w.filter((x) => x !== productId)));
      toast({ title: saved ? "Saved to wishlist" : "Removed from wishlist", body: name, tone: "info", href: saved ? "/wishlist" : undefined, action: saved ? "View" : undefined });
      if (user) api("/wishlist", { method: "POST", json: { productId, saved } }).catch(() => {});
    },
    [user, toast, wishlist],
  );

  const toggleCompare = useCallback(
    (slug: string, name?: string) => {
      if (compare.includes(slug)) return setCompare((c) => c.filter((x) => x !== slug));
      if (compare.length >= 4)
        return toast({ title: "Compare holds up to 4 products", body: "Remove one to add another.", tone: "error", href: "/compare", action: "Open compare" });
      setCompare((c) => [...c, slug]);
      toast({ title: "Added to compare", body: name, tone: "info", href: "/compare", action: "Compare now" });
    },
    [toast, compare],
  );

  const value = useMemo<Ctx>(
    () => ({
      user, setUser, cart, cartCount: cart.reduce((s, l) => s + l.quantity, 0), cartOpen, setCartOpen, addToCart, setQuantity, removeFromCart, clearCart,
      wishlist, toggleWishlist, compare, toggleCompare, clearCompare: () => setCompare([]), toast, toasts, dismissToast, ready,
    }),
    [user, cart, cartOpen, addToCart, setQuantity, removeFromCart, clearCart, wishlist, toggleWishlist, compare, toggleCompare, toast, toasts, dismissToast, ready],
  );
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore must be used inside StoreProvider");
  return c;
}
