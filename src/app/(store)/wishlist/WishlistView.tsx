"use client";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useStore } from "@/components/store/StoreProvider";
import { ProductGrid } from "@/components/product/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import type { ProductCard } from "@/lib/services/catalog";

export function WishlistView() {
  const { wishlist, ready } = useStore();
  const [items, setItems] = useState<ProductCard[] | null>(null);
  useEffect(() => {
    if (!ready) return;
    if (!wishlist.length) return setItems([]);
    // Fetch the current product data (price, stock) for the saved IDs.
    fetch(`/api/v1/products?ids=${wishlist.join(",")}&pageSize=60`).then((r) => r.json()).then((j) => setItems(j.data?.items ?? [])).catch(() => setItems([]));
  }, [wishlist, ready]);
  if (items === null) return <p className="container-x py-16 text-center text-muted">Loading…</p>;
  if (!items.length) return <div className="container-x py-12"><EmptyState icon={<Heart size={28} />} title="Your wishlist is empty" body="Tap the heart on any product to save it for later." cta={{ href: "/shop", label: "Discover products" }} /></div>;
  const ordered = wishlist.map((id) => items.find((p) => p.id === id)).filter((p): p is ProductCard => !!p);
  return <div className="container-x py-8"><ProductGrid products={ordered} cols="wide" /></div>;
}
