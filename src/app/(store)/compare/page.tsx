import type { Metadata } from "next";
import { CompareView } from "./CompareView";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Compare products", robots: { index: false } };

export default function ComparePage() {
  return (
    <>
      <PageHeader title="Compare products" crumbs={[{ label: "Compare" }]} intro="Put up to 4 devices side by side. Tap the compare icon on any product to add it here." />
      <CompareView />
    </>
  );
}
