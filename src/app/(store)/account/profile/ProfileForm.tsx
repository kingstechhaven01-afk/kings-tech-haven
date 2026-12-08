"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import { useStore } from "@/components/store/StoreProvider";

export function ProfileForm({ initial }: { initial: { firstName: string; lastName: string; phone: string; email: string } }) {
  const [f, setF] = useState({ ...initial, currentPassword: "", newPassword: "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const { toast } = useStore();
  const router = useRouter();
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  return (
    <form
      className="card space-y-5 p-6"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setMsg(null);
        try {
          await api("/auth/me", { method: "PATCH", json: { firstName: f.firstName, lastName: f.lastName, phone: f.phone, currentPassword: f.currentPassword || undefined, newPassword: f.newPassword || undefined } });
          setF((x) => ({ ...x, currentPassword: "", newPassword: "" }));
          toast({ title: "Profile updated", tone: "success" });
          router.refresh();
        } catch (err) {
          setMsg({ ok: false, text: (err as Error).message });
        } finally {
          setBusy(false);
        }
      }}
    >
      <h1 className="font-display text-lg font-extrabold uppercase">Profile &amp; password</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="pf">First name</label><input id="pf" className="input" value={f.firstName} onChange={set("firstName")} required /></div>
        <div><label className="label" htmlFor="pl">Last name</label><input id="pl" className="input" value={f.lastName} onChange={set("lastName")} required /></div>
        <div><label className="label" htmlFor="pe">Email</label><input id="pe" className="input bg-cloud" value={f.email} disabled /></div>
        <div><label className="label" htmlFor="pp">Phone / WhatsApp</label><input id="pp" className="input" value={f.phone} onChange={set("phone")} /></div>
      </div>
      <div className="border-t border-line pt-5">
        <h2 className="font-display text-sm font-extrabold uppercase">Change password</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="cp">Current password</label><input id="cp" type="password" className="input" value={f.currentPassword} onChange={set("currentPassword")} autoComplete="current-password" /></div>
          <div><label className="label" htmlFor="np">New password</label><input id="np" type="password" className="input" value={f.newPassword} onChange={set("newPassword")} autoComplete="new-password" minLength={8} /></div>
        </div>
      </div>
      {msg && <p className={`text-sm ${msg.ok ? "text-success" : "text-danger"}`}>{msg.text}</p>}
      <button disabled={busy} className="btn-primary">{busy ? "Saving…" : "Save changes"}</button>
    </form>
  );
}
