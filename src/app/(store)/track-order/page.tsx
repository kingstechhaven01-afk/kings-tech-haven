import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { TrackForm } from "./TrackForm";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Track your order", description: "Check the status of your King's Tech Haven order." };

export default async function TrackPage() {
  const s = await getSettings();
  return (
    <>
      <PageHeader title="Track your order" crumbs={[{ label: "Track order" }]} intro="Enter your order number (e.g. KTH-261207-A1B2C3) and the email or phone number you used at checkout." />
      <div className="container-x py-8"><Suspense><TrackForm bank={{ bankName: s.bankName, bankAccountName: s.bankAccountName, bankAccountNumber: s.bankAccountNumber }} /></Suspense></div>
    </>
  );
}
