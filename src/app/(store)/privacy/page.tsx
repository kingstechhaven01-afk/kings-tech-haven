import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Privacy policy" };

export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <>
      <PageHeader title="Privacy policy" crumbs={[{ label: "Privacy policy" }]} intro="How King's Tech Haven collects, uses and protects your personal data, in line with the Nigeria Data Protection Act 2023." />
      <article className="container-x prose-kth py-10">
        <h2>Who we are</h2>
        <p>King&apos;s Tech Haven (&quot;we&quot;, &quot;us&quot;) operates this website and store at {s.address}. Contact us about privacy at <a href={`mailto:${s.email}`}>{s.email}</a>.</p>
        <h2>Data we collect</h2>
        <ul>
          <li><b>Account &amp; order data:</b> name, email, phone number, delivery address and order history.</li>
          <li><b>Payment data:</b> processed directly by Paystack or Flutterwave. We receive confirmation of payment but never your full card details.</li>
          <li><b>Messages:</b> what you send through our contact form, email or WhatsApp.</li>
          <li><b>Technical data:</b> basic information needed to run the site securely, such as your IP address and session cookie.</li>
        </ul>
        <h2>How we use it</h2>
        <ul>
          <li>To process, deliver and support your orders and warranty claims.</li>
          <li>To manage your account, cart and wishlist across your devices.</li>
          <li>To send order updates and, if you subscribe, offers you can unsubscribe from at any time.</li>
          <li>To prevent fraud and keep our services secure.</li>
        </ul>
        <h2>Sharing</h2>
        <p>We share only what&apos;s needed with payment providers, delivery partners and email providers who process data on our behalf. We never sell your personal data.</p>
        <h2>Cookies</h2>
        <p>We use a secure session cookie to keep you signed in and local storage on your device to remember your cart, wishlist and compare list. We do not use advertising trackers.</p>
        <h2>Retention &amp; security</h2>
        <p>We keep order records as required for accounting and warranty purposes, and delete other data when no longer needed. Passwords are stored using strong one-way hashing, and all traffic is encrypted.</p>
        <h2>Your rights</h2>
        <p>You can ask to access, correct or delete your data, or object to marketing, by emailing <a href={`mailto:${s.email}`}>{s.email}</a>. You may also complain to the Nigeria Data Protection Commission.</p>
        <p className="text-sm text-muted">Last updated: December 2026.</p>
      </article>
    </>
  );
}
