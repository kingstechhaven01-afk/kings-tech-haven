import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Terms of service" };

export default async function TermsPage() {
  const s = await getSettings();
  return (
    <>
      <PageHeader title="Terms of service" crumbs={[{ label: "Terms of service" }]} intro="The terms that apply when you shop with King's Tech Haven." />
      <article className="container-x prose-kth py-10">
        <h2>1. About these terms</h2>
        <p>By using this website or placing an order you agree to these terms. They apply to all purchases from King&apos;s Tech Haven, {s.address}.</p>
        <h2>2. Products and prices</h2>
        <p>We describe products as accurately as possible. Prices are in Nigerian Naira (₦) and may change without notice; the price you pay is the price shown at checkout. If an obvious pricing error occurs, we will contact you before processing the order.</p>
        <h2>3. Orders</h2>
        <p>Your order is an offer to buy. A contract is formed when we confirm your order after payment (or, for pay-on-pickup/delivery, when we confirm by phone). We may decline an order if an item is unavailable or we suspect fraud, and will refund any payment in full.</p>
        <h2>4. Payment</h2>
        <p>Online payments are processed securely by Paystack or Flutterwave. Bank transfer orders are reserved for 48 hours awaiting payment, after which they may be cancelled and stock released.</p>
        <h2>5. Delivery</h2>
        <p>Delivery fees and estimated times depend on your location and are shown at checkout. Risk passes to you on delivery or pickup. Please inspect your items on receipt.</p>
        <h2>6. Warranty and returns</h2>
        <p>See our <Link href="/warranty-returns">Warranty &amp; returns policy</Link>.</p>
        <h2>7. Accounts</h2>
        <p>Keep your password secure. You&apos;re responsible for activity on your account. We may suspend accounts used for fraud or abuse.</p>
        <h2>8. Liability</h2>
        <p>Nothing in these terms limits rights you have under Nigerian consumer protection law. Otherwise, our liability is limited to the value of the product purchased.</p>
        <h2>9. Contact</h2>
        <p>Questions? Email <a href={`mailto:${s.email}`}>{s.email}</a> or call {s.phone}.</p>
        <p className="text-sm text-muted">Last updated: December 2026.</p>
      </article>
    </>
  );
}
