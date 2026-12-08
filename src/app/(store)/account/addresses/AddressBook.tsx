"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/client";
import { NIGERIAN_STATES } from "@/lib/constants";

type A = { id: string; label: string; fullName: string; phone: string; line1: string; line2: string; city: string; state: string; isDefault: boolean };
const blank = { label: "Home", fullName: "", phone: "", line1: "", line2: "", city: "", state: "Edo", isDefault: false };

export function AddressBook({ initial }: { initial: A[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<(Omit<A, "id"> & { id?: string }) | null>(null);
  const [error, setError] = useState("");
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError("");
    try {
      const { id, ...data } = editing;
      await api(id ? `/addresses/${id}` : "/addresses", { method: id ? "PATCH" : "POST", json: { ...data, line2: data.line2 || null } });
      setEditing(null);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    }
  };
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setEditing((x) => x && { ...x, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="font-display text-lg font-extrabold uppercase">Addresses</h1><button onClick={() => setEditing({ ...blank })} className="btn-primary btn-sm"><Plus size={14} /> Add address</button></div>
      {editing && (
        <form onSubmit={save} className="card grid gap-4 p-5 sm:grid-cols-2">
          <div><label className="label" htmlFor="al">Label</label><input id="al" className="input" value={editing.label} onChange={set("label")} placeholder="Home, Office…" /></div>
          <div><label className="label" htmlFor="an">Full name</label><input id="an" className="input" value={editing.fullName} onChange={set("fullName")} required /></div>
          <div><label className="label" htmlFor="ap">Phone</label><input id="ap" className="input" value={editing.phone} onChange={set("phone")} required /></div>
          <div><label className="label" htmlFor="a1">Street address</label><input id="a1" className="input" value={editing.line1} onChange={set("line1")} required /></div>
          <div><label className="label" htmlFor="a2">Landmark (optional)</label><input id="a2" className="input" value={editing.line2} onChange={set("line2")} /></div>
          <div><label className="label" htmlFor="ac">City</label><input id="ac" className="input" value={editing.city} onChange={set("city")} required /></div>
          <div><label className="label" htmlFor="as">State</label><select id="as" className="input" value={editing.state} onChange={set("state")}>{NIGERIAN_STATES.map((s) => <option key={s}>{s}</option>)}</select></div>
          <label className="flex items-center gap-2 self-end text-sm"><input type="checkbox" checked={editing.isDefault} onChange={set("isDefault")} className="size-4 accent-[#152CFF]" /> Make default</label>
          {error && <p className="text-sm text-danger sm:col-span-2">{error}</p>}
          <div className="flex gap-2 sm:col-span-2"><button className="btn-primary">Save address</button><button type="button" onClick={() => setEditing(null)} className="btn-ghost">Cancel</button></div>
        </form>
      )}
      {initial.length === 0 && !editing && <p className="card p-8 text-center text-sm text-muted">No saved addresses yet.</p>}
      <ul className="grid gap-3 sm:grid-cols-2">
        {initial.map((a) => (
          <li key={a.id} className="card p-5 text-sm">
            <div className="flex items-start justify-between gap-2">
              <p className="flex items-center gap-2 font-semibold text-navy"><MapPin size={15} className="text-blue" /> {a.label} {a.isDefault && <span className="chip">Default</span>}</p>
              <button aria-label="Delete address" onClick={async () => { await api(`/addresses/${a.id}`, { method: "DELETE" }); router.refresh(); }} className="text-muted hover:text-danger"><Trash2 size={15} /></button>
            </div>
            <p className="mt-2 text-ink">{a.fullName} · {a.phone}<br />{a.line1}{a.line2 && `, ${a.line2}`}<br />{a.city}, {a.state}</p>
            <button onClick={() => setEditing(a)} className="mt-3 text-xs font-semibold text-blue">Edit</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
