import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Warranty & returns policy" };

export default async function WarrantyPage() {
  const s = await getSettings();
  return (
    <>
      <PageHeader title="Warranty & returns" crumbs={[{ label: "Warranty & returns" }]} intro="Shop with confidence. Here's exactly how our warranty and returns work." />
      <article className="container-x prose-kth py-10">
        <h2>1. Warranty cover</h2>
        <ul>
          <li><b>Brand-new devices</b> are covered by the manufacturer&apos;s warranty, usually 12 months unless stated otherwise on the product page.</li>
          <li><b>UK-used and refurbished devices</b> are covered by a King&apos;s Tech Haven warranty, usually 6 months unless stated otherwise.</li>
          <li><b>Accessories</b> are covered for the period shown on the product page.</li>
        </ul>
        <p>Warranty covers manufacturing and hardware faults under normal use. It does not cover physical damage (cracked screens, dents), liquid damage, power-surge damage, unauthorised repairs, software issues caused by third-party apps, or normal wear such as battery capacity reduction over time.</p>
        <h2>2. Faulty on arrival: 7-day return</h2>
        <p>If your device is faulty when you receive it, tell us within <b>7 days</b> of delivery or pickup. After inspection we will repair, replace or refund it at no cost to you, including delivery.</p>
        <h2>3. Change of mind</h2>
        <p>Sealed, unopened brand-new items may be returned within 3 days for an exchange or store credit, subject to inspection. Opened items, UK-used devices and accessories with broken seals can&apos;t be returned for change of mind.</p>
        <h2>4. How to make a claim</h2>
        <ul>
          <li>Call or WhatsApp <a href={`https://wa.me/${s.whatsapp}`}>{s.phone}</a> or email <a href={`mailto:${s.email}`}>{s.email}</a> with your order number and a description (photos or video help).</li>
          <li>Bring or send the device with all accessories and original packaging to our store: {s.address}.</li>
          <li>We aim to complete warranty repairs within 3–10 working days and will keep you updated.</li>
        </ul>
        <h2>5. Refunds</h2>
        <p>Approved refunds are made to the original payment method (or bank transfer for cash/POS payments) within 5–10 working days.</p>
        <p className="text-sm text-muted">This policy does not affect your statutory rights under the Federal Competition and Consumer Protection Act (FCCPA) 2018.</p>
      </article>
    </>
  );
}
