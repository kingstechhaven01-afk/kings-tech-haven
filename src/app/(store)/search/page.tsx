import type { Metadata } from "next";
import { Suspense } from "react";
import { Listing } from "@/components/listing/Listing";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  return (
    <>
      <PageHeader title={q ? `Results for “${q}”` : "Search"} crumbs={[{ label: "Search" }]} intro={q ? undefined : "Type in the search bar above to find products."} />
      <Suspense><Listing searchParams={sp} basePath="/search" /></Suspense>
    </>
  );
}
