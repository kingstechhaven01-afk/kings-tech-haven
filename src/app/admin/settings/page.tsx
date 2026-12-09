import { getSettings } from "@/lib/settings";
import { getCurrentUser } from "@/lib/auth";
import { paymentConfig } from "@/lib/payments";
import { AdminTitle } from "@/components/admin/ui";
import { SettingsForm } from "./SettingsForm";
import { OrderAlertsCard } from "@/components/admin/OrderAlertsCard";

export const metadata = { title: "Settings" };

export default async function Settings() {
  const [s, user] = await Promise.all([getSettings(), getCurrentUser()]);
  const cfg = paymentConfig();
  const integrations = [
    { name: "Paystack", on: cfg.paystack, env: "PAYSTACK_SECRET_KEY" },
    { name: "Flutterwave", on: cfg.flutterwave, env: "FLUTTERWAVE_SECRET_KEY + FLUTTERWAVE_WEBHOOK_HASH" },
    { name: "Order emails (Resend)", on: !!process.env.RESEND_API_KEY, env: "RESEND_API_KEY" },
    { name: "Order alerts on Telegram", on: !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID), env: "TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID" },
    { name: "Image hosting (Cloudinary)", on: !!process.env.CLOUDINARY_CLOUD_NAME, env: "CLOUDINARY_*" },
    { name: "Payment test simulator", on: cfg.simulator, env: "PAYMENT_SIMULATOR (dev only)" },
  ];
  return (
    <>
      <AdminTitle title="Store settings" subtitle="Contact details, bank account and announcement shown across the website and app." />
      {user?.role === "ADMIN" && <OrderAlertsCard />}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <SettingsForm initial={s} canEdit={user?.role === "ADMIN"} />
        <section className="h-fit rounded-2xl border border-line bg-white p-5">
          <h2 className="font-display text-[13px] font-extrabold uppercase">Integrations</h2>
          <p className="mt-1 text-xs text-muted">Secret keys live in the server&apos;s environment settings, never in this database or the browser. See the README.</p>
          <ul className="mt-4 space-y-2.5">
            {integrations.map((i) => (
              <li key={i.name} className="flex items-center justify-between gap-3 rounded-xl bg-cloud px-3 py-2.5 text-sm">
                <span><span className="font-medium">{i.name}</span><br /><code className="text-[10.5px] text-muted">{i.env}</code></span>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${i.on ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{i.on ? "Connected" : "Not set"}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
