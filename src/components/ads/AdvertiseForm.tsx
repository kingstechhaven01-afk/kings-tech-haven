"use client";
import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { api } from "@/lib/client";

export function AdvertiseForm({ options }: { options: string[] }) {
  const [v, setV] = useState({ name: "", company: "", email: "", phone: "", interest: options[0] ?? "", message: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV((x) => ({ ...x, [k]: e.target.value }));
  if (done)
    return <div className="card grid place-items-center p-10 text-center"><CheckCircle2 size={36} className="text-blue" /><p className="mt-3 text-lg font-extrabold text-navy">Thank you!</p><p className="mt-1 text-sm text-muted">We&apos;ve received your enquiry and will be in touch shortly.</p></div>;
  return (
    <form className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-6" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setError("");
      try { await api("/advertise", { method: "POST", json: v }); setDone(true); } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
    }}>
      <div><label className="label" htmlFor="a-name">Your name</label><input id="a-name" className="input" value={v.name} onChange={set("name")} required /></div>
      <div><label className="label" htmlFor="a-company">Company / brand</label><input id="a-company" className="input" value={v.company} onChange={set("company")} required /></div>
      <div><label className="label" htmlFor="a-email">Email</label><input id="a-email" type="email" className="input" value={v.email} onChange={set("email")} required /></div>
      <div><label className="label" htmlFor="a-phone">Phone / WhatsApp</label><input id="a-phone" type="tel" className="input" value={v.phone} onChange={set("phone")} required /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="a-interest">Interested in</label><select id="a-interest" className="input" value={v.interest} onChange={set("interest")}>{options.map((o) => <option key={o}>{o}</option>)}<option>Not sure yet</option></select></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="a-msg">Message (optional)</label><textarea id="a-msg" className="input min-h-24" value={v.message} onChange={set("message")} placeholder="Products you want to promote, dates, budget…" /></div>
      {error && <p className="text-sm text-danger sm:col-span-2">{error}</p>}
      <button disabled={busy} className="btn-primary sm:col-span-2">{busy && <Loader2 size={16} className="animate-spin" />} Send enquiry</button>
    </form>
  );
}
