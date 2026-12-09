"use client";
import { ShoppingBag } from "lucide-react";
import { useStore } from "../store/StoreProvider";

export function AddToCartButton({ p, className = "btn btn-lg kth-shine relative bg-white text-navy hover:bg-white" }: { p: { productId: string; slug: string; name: string; price: number; image: string }; className?: string }) {
  const { addToCart } = useStore();
  return (
    <button type="button" data-magnetic onClick={() => addToCart(p)} className={className}>
      <ShoppingBag size={17} /> Add to cart
    </button>
  );
}
