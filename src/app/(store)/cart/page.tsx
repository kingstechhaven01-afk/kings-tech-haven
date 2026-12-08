import type { Metadata } from "next";
import { CartView } from "./CartView";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default function CartPage() {
  return (
    <>
      <PageHeader title="Shopping cart" crumbs={[{ label: "Cart" }]} />
      <CartView />
    </>
  );
}
