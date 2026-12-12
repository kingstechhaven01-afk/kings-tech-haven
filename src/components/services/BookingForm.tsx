"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { api } from "@/lib/client";
import { BOOKING_MODES, BOOKING_MODE_LABEL, BOOKING_TIMES, BOOKING_TIME_LABEL } from "@/lib/constants";
import { formatNaira } from "@/lib/format";
import { ServiceIcon } from "./ServiceIcon";

type Opt = { slug: string; name: string; priceLabel: string; duration: string | null; icon: string | null; summary: string; depositAmount: number; category: string };

const lagosToday = () => new Date(Date.now() + 60 * 60_000).toISOString().slice(0, 10);
const plusDays = (iso: string, n: number) => new Date(new Date(`${iso}T12:00:00Z`).getTime() + n * 86_400_000).toISOString().slice(0, 10);

export function BookingForm({ services, initialService, initialDevice, user }: {
  services: Opt[]; initialService: string; initialDevice: string; user: { name: string; email: string; phone: string } | null;
}) {
  const router = useRouter();
  const today = lagosToday();
  const [v, setV] = useState({
    service: initialService, device: initialDevice, issue: "", preferredDate: plusDays(today, 1), preferredTime: "MORNING", mode: "WALK_IN", address: "",
    fullName: user?.name ?? "", email: user?.email ?? "", phone: user?.phone ?? "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErr, setFieldErr] = useState<Record<string, string>>({});
  const chosen = useMemo(() => services.find((s) => s.slug === v.service), [services, v.service]);
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV((x) => ({ ...x, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!v.service) return setError("Please choose a service.");
    setBusy(true); setError(""); setFieldErr({});
    try {
      const r = await api<{ reference: string }>("/bookings", { method: "POST", json: v });
      router.push(`/services/booked/${r.reference}?new=1`);
    } catch (err) {
      const e2 = err as Error & { details?: { path: string; message: string }[] };
      setError(e2.message);
      if (Array.isArray(e2.details)) setFieldErr(Object.fromEntries(e2.details.map((d) => [d.path, d.message])));
      setBusy(false);
    }
  }
  const Err = ({ k }: { k: string }) => (fieldErr[k] ? <p className="mt-1 text-xs text-danger">{fieldErr[k]}</p> : null);

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <section className="card p-5 sm:p-6">
        <h2 className="font-display text-sm font-extrabold uppercase">1. Choose a service</h2>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {services.map((s) => {
            const on = s.slug === v.service;
            return (
              <label key={s.slug} className={`relative flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition ${on ? "border-blue bg-blue-50/60 ring-4 ring-blue/10" : "border-line hover:border-blue/40"}`}>
                <input type="radio" name="service" value={s.slug} checked={on} onChange={set("service")} className="sr-only" />
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${on ? "bg-gradient-to-br from-blue to-violet text-white" : "bg-cloud text-blue"}`}><ServiceIcon name={s.icon} size={19} /></span>
                <span className="min-w-0 pr-5">
                  <span className="block text-sm font-semibold text-navy">{s.name}</span>
                  <span className="block text-xs font-bold text-blue">{s.priceLabel}</span>
                </span>
                {on && <Check size={16} className="absolute top-3 right-3 text-blue" />}
              </label>
            );
          })}
        </div>
        {chosen && <p className="mt-3 text-sm text-muted">{chosen.summary}{chosen.duration ? ` · ${chosen.duration}` : ""}</p>}
        <Err k="service" />
      </section>

      <section className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
        <h2 className="font-display text-sm font-extrabold uppercase sm:col-span-2">2. Your device</h2>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="b-device">Device (brand and model)</label>
          <input id="b-device" className="input" value={v.device} onChange={set("device")} placeholder={chosen?.category === "INSTALLATION" ? "e.g. 4 cameras for a shop / 3.5kVA inverter for a flat" : "e.g. HP EliteBook 840 G5, iPhone 12 Pro"} required />
          <Err k="device" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="b-issue">What do you need?</label>
          <textarea id="b-issue" className="input min-h-28" value={v.issue} onChange={set("issue")} placeholder="Describe the problem or what you want done. e.g. Screen cracked after a fall, touch still works." required />
          <Err k="issue" />
        </div>
      </section>

      <section className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
        <h2 className="font-display text-sm font-extrabold uppercase sm:col-span-2">3. When and how</h2>
        <div>
          <label className="label" htmlFor="b-date">Preferred day</label>
          <input id="b-date" type="date" className="input" min={today} max={plusDays(today, 120)} value={v.preferredDate} onChange={set("preferredDate")} required />
          <Err k="preferredDate" />
        </div>
        <div>
          <label className="label" htmlFor="b-time">Preferred time</label>
          <select id="b-time" className="input" value={v.preferredTime} onChange={set("preferredTime")}>{BOOKING_TIMES.map((t) => <option key={t} value={t}>{BOOKING_TIME_LABEL[t]}</option>)}</select>
        </div>
        <fieldset className="sm:col-span-2">
          <legend className="label">How should we meet?</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {BOOKING_MODES.map((m) => (
              <label key={m} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition ${v.mode === m ? "border-blue bg-blue-50/60 font-semibold text-navy" : "border-line text-ink hover:border-blue/40"}`}>
                <input type="radio" name="mode" value={m} checked={v.mode === m} onChange={set("mode")} className="accent-[#152CFF]" /> {BOOKING_MODE_LABEL[m]}
              </label>
            ))}
          </div>
        </fieldset>
        {v.mode !== "WALK_IN" && (
          <div className="sm:col-span-2">
            <label className="label" htmlFor="b-address">Address in Benin City</label>
            <input id="b-address" className="input" value={v.address} onChange={set("address")} placeholder="House number, street, area, landmark" />
            <p className="mt-1 text-[11px] text-muted">A small transport fee may apply; we&apos;ll tell you when we confirm.</p>
            <Err k="address" />
          </div>
        )}
      </section>

      <section className="card grid gap-4 p-5 sm:grid-cols-3 sm:p-6">
        <h2 className="font-display text-sm font-extrabold uppercase sm:col-span-3">4. Your details</h2>
        <div><label className="label" htmlFor="b-name">Full name</label><input id="b-name" className="input" value={v.fullName} onChange={set("fullName")} autoComplete="name" required /><Err k="fullName" /></div>
        <div><label className="label" htmlFor="b-phone">Phone / WhatsApp</label><input id="b-phone" className="input" type="tel" inputMode="tel" value={v.phone} onChange={set("phone")} autoComplete="tel" placeholder="080..." required /><Err k="phone" /></div>
        <div><label className="label" htmlFor="b-email">Email</label><input id="b-email" className="input" type="email" value={v.email} onChange={set("email")} autoComplete="email" required /><Err k="email" /></div>
      </section>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-danger" role="alert">{error}</p>}
      <div className="flex flex-wrap items-center gap-4">
        <button disabled={busy} className="btn-primary btn-lg">{busy && <Loader2 size={17} className="animate-spin" />} Book {chosen ? "this service" : "now"}</button>
        <p className="text-xs text-muted">{chosen?.depositAmount ? `A ${formatNaira(chosen.depositAmount)} deposit can be paid online after booking, or when you arrive.` : "No payment now. You pay after we agree the price."}</p>
      </div>
    </form>
  );
}
