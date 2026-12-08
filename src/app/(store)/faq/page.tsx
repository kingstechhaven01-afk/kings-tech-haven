import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Frequently asked questions" };

export default async function FaqPage() {
  const s = await getSettings();
  const groups: { title: string; qa: [string, string][] }[] = [
    { title: "Products", qa: [
      ["Are your products original?", "Yes. Every device we sell is 100% genuine and inspected before it leaves our store. Brand-new items come sealed; UK-used items are tested, cleaned and graded by our technicians."],
      ["What does “UK used” mean?", "UK-used devices are pre-owned devices imported from the UK. We test the battery, screen, keyboard, ports and performance, and back them with our own King's Tech Haven warranty (usually 6 months)."],
      ["Can you get a product that isn't listed?", `Very likely. WhatsApp us on ${s.phone} with the model you want and your budget, and we'll source it for you.`],
    ] },
    { title: "Orders & payment", qa: [
      ["How can I pay?", "You can pay online with Paystack or Flutterwave (card, bank transfer, USSD, bank app), by direct bank transfer, or pay at pickup in our Benin City store. Pay on delivery is available in selected areas."],
      ["Is it safe to pay online?", "Yes. Card payments are handled by Paystack or Flutterwave, which are PCI-DSS certified. We never see or store your card details, and every payment is verified with the provider before your order is confirmed."],
      ["I paid by bank transfer. What next?", "Use your order number as the narration and send your receipt on WhatsApp. We'll confirm the payment, usually within an hour during opening hours, and start processing your order."],
      ["Can I cancel my order?", "Yes, as long as it hasn't been shipped. Contact us as soon as possible and we'll cancel and refund it."],
    ] },
    { title: "Delivery & pickup", qa: [
      ["Do you deliver outside Benin City?", "Yes, we deliver to all 36 states and the FCT. The delivery fee depends on your location and is shown at checkout before you pay."],
      ["How long does delivery take?", "Benin City: same day or next day. Rest of Edo: 1–2 working days. Other states: 2–6 working days depending on location."],
      ["Can I pick up my order?", `Yes, store pickup is free. Collect from ${s.address}. We'll call you when your order is ready.`],
      ["How do I track my order?", "Use the Track order page with your order number and email/phone, or sign in to your account to see live status updates."],
    ] },
    { title: "Warranty & returns", qa: [
      ["What warranty do I get?", "Brand-new devices carry the manufacturer's warranty (usually 12 months). UK-used devices carry our King's Tech Haven warranty. The exact period is shown on each product page."],
      ["What if my device is faulty?", "If a device is faulty on arrival, tell us within 7 days and we'll repair, replace or refund it. See our warranty & returns policy for details."],
    ] },
  ];
  return (
    <>
      <PageHeader title="Frequently asked questions" crumbs={[{ label: "FAQs" }]} intro="Quick answers about products, payment, delivery and warranty." />
      <div className="container-x max-w-4xl space-y-10 py-10">
        {groups.map((g) => (
          <section key={g.title}>
            <h2 className="h-section mb-4">{g.title}</h2>
            <div className="space-y-2">
              {g.qa.map(([q, a]) => (
                <details key={q} className="group card overflow-hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-navy [&::-webkit-details-marker]:hidden">{q}<ChevronDown size={18} className="shrink-0 transition group-open:rotate-180" /></summary>
                  <p className="px-5 pb-5 text-[14.5px] leading-relaxed text-ink">{a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
        <p className="card p-6 text-center">Still have a question? <Link href="/contact" className="font-semibold text-blue">Contact us</Link> or WhatsApp {s.phone}.</p>
      </div>
    </>
  );
}
