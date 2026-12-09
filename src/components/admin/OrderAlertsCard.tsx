import { getOrderAlertTopic } from "@/lib/notify";

/** Admin-only: how to get a phone alert the moment a customer orders (free ntfy app, no sign-up). */
export async function OrderAlertsCard() {
  const topic = await getOrderAlertTopic();
  return (
    <section className="mb-5 rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-sm text-emerald-950">
      <h2 className="font-semibold">Order alerts on your phone (free)</h2>
      <ol className="mt-2 list-decimal space-y-1 pl-5">
        <li>Install the free <b>ntfy</b> app (Play Store or App Store).</li>
        <li>Tap <b>+</b> (Subscribe to topic) and type this exactly: <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[13px]">{topic}</code></li>
        <li>Done. Every new order rings your phone with the customer&apos;s name, phone, address and items, plus a button to WhatsApp them.</li>
      </ol>
      <p className="mt-2 text-xs opacity-80">
        Keep this name private: anyone who has it can see your order alerts. No app? Open{" "}
        <a className="underline" href={`https://ntfy.sh/${topic}`} target="_blank" rel="noopener">ntfy.sh/{topic}</a> in your browser and allow notifications.
      </p>
    </section>
  );
}
