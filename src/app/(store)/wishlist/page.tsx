import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { WishlistView } from "./WishlistView";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };

export default function WishlistPage() {
  return (
    <>
      <PageHeader title="My wishlist" crumbs={[{ label: "Wishlist" }]} intro="Products you've saved. Sign in to keep your wishlist across all your devices." />
      <WishlistView />
    </>
  );
}
