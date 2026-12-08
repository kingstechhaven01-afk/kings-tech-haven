import type { Metadata } from "next";
import { Suspense } from "react";
import { Listing } from "@/components/listing/Listing";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Shop all products", description: "Browse laptops, smartphones, tablets, gaming and accessories at King's Tech Haven." };

export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const title = sp.sale === "1" ? "Hot deals" : sp.condition === "UK_USED" ? "UK-used devices" : "Shop all products";
  return (
    <>
      <PageHeader title={title} crumbs={[{ label: "Shop" }]} intro="Genuine devices with warranty. Filter by brand, price, processor, RAM and storage to find exactly what you need." />
      <Suspense><Listing searchParams={sp} basePath="/shop" /></Suspense>
    </>
  );
}
