"use client";
import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { api } from "@/lib/client";

export function ContactForm() {
  const [f, setF] = useState({ name: "", email: "", phone: "", subject: "Product enquiry", message: "" });
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  if (state === "done")
    return <div className="card flex flex-col items-center justify-center p-10 text-center"><CheckCircle2 size={44} className="text-success" /><h2 className="mt-4 text-xl font-extrabold">Message sent</h2><p className="mt-1 text-muted">Thanks, {f.name.split(" ")[0]}. We&apos;ll get back to you shortly.</p></div>;
  return (
    <form
      className="card grid gap-4 p-6 sm:grid-cols-2 sm:p-8"
      onSubmit={async (e) => {
        e.preventDefault();
        setState("busy");
        setError("");
        try {
          await api("/contact", { method: "POST", json: { ...f, phone: f.phone || undefined } });
          setState("done");
        } catch (err) {
          setError((err as Error).message);
          setState("idle");
        }
      }}
    >
      <h2 className="font-display text-lg font-extrabold uppercase sm:col-span-2">Send us a message</h2>
      <div><label className="label" htmlFor="cn">Your name</label><input id="cn" className="input" value={f.name} onChange={set("name")} required autoComplete="name" /></div>
      <div><label className="label" htmlFor="ce">Email</label><input id="ce" type="email" className="input" value={f.email} onChange={set("email")} required autoComplete="email" /></div>
      <div><label className="label" htmlFor="cph">Phone (optional)</label><input id="cph" type="tel" className="input" value={f.phone} onChange={set("phone")} autoComplete="tel" /></div>
      <div><label className="label" htmlFor="cs">Subject</label><select id="cs" className="input" value={f.subject} onChange={set("subject")}>{["Product enquiry", "Order support", "Warranty / repair", "Bulk or business order", "Other"].map((x) => <option key={x}>{x}</option>)}</select></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="cm">Message</label><textarea id="cm" className="input min-h-36" value={f.message} onChange={set("message")} required minLength={10} /></div>
      {error && <p className="text-sm text-danger sm:col-span-2">{error}</p>}
      <button disabled={state === "busy"} className="btn-primary btn-lg sm:col-span-2">{state === "busy" && <Loader2 size={16} className="animate-spin" />} Send message</button>
    </form>
  );
}
