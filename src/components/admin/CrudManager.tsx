"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ImagePlus, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { api } from "@/lib/client";
import { td, th } from "./ui";
import { useStore } from "../store/StoreProvider";

export type Field = {
  key: string; label: string; type?: "text" | "number" | "select" | "checkbox" | "textarea" | "date" | "image";
  options?: { value: string; label: string }[]; placeholder?: string; help?: string; required?: boolean; wide?: boolean;
};
type Row = Record<string, unknown> & { id: string };

/** Generic add / edit / delete table used for categories, brands, discounts, delivery zones, services and ads. */
export function CrudManager({ endpoint, rows, fields, columns, empty, noun, rowActions }: {
  endpoint: string; rows: Row[]; fields: Field[]; columns: { label: string; render: (r: Row) => React.ReactNode }[]; empty: Record<string, unknown>; noun: string;
  rowActions?: (r: Row) => React.ReactNode;
}) {
  const router = useRouter();
  const { toast } = useStore();
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError("");
    const { id, ...data } = editing as Row;
    for (const f of fields) {
      if (f.type === "number") data[f.key] = data[f.key] === "" || data[f.key] == null ? null : Number(data[f.key]);
      if (f.type === "date" || f.type === "image" || f.type === "text" || f.type === "textarea" || f.type === "select" || !f.type) if (data[f.key] === "") data[f.key] = f.required ? "" : null;
    }
    try {
      await api(id ? `${endpoint}/${id}` : endpoint, { method: id ? "PUT" : "POST", json: data });
      toast({ title: `${noun} saved`, tone: "success" });
      setEditing(null);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const remove = async (r: Row) => {
    if (!confirm(`Delete this ${noun.toLowerCase()}?`)) return;
    try {
      await api(`${endpoint}/${r.id}`, { method: "DELETE" });
      toast({ title: `${noun} deleted`, tone: "success" });
      router.refresh();
    } catch (err) {
      toast({ title: "Couldn't delete", body: (err as Error).message, tone: "error" });
    }
  };
  const val = (k: string) => (editing?.[k] ?? "") as string;
  const setVal = (k: string, v: unknown) => setEditing((x) => ({ ...x, [k]: v }));

  return (
    <div className="space-y-4">
      <div className="flex justify-end"><button onClick={() => { setEditing({ ...empty }); setError(""); }} className="btn-primary"><Plus size={16} /> Add {noun.toLowerCase()}</button></div>
      {editing && (
        <form onSubmit={save} className="rounded-2xl border-2 border-blue/20 bg-white p-5">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-display text-sm font-extrabold uppercase">{editing.id ? `Edit ${noun.toLowerCase()}` : `New ${noun.toLowerCase()}`}</h2><button type="button" onClick={() => setEditing(null)} aria-label="Close"><X size={18} /></button></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {fields.map((f) => (
              <div key={f.key} className={f.wide ? "sm:col-span-2 lg:col-span-3" : ""}>
                {f.type === "checkbox" ? (
                  <label className="mt-6 flex items-center gap-2 text-sm"><input type="checkbox" checked={!!editing[f.key]} onChange={(e) => setVal(f.key, e.target.checked)} className="size-4 accent-[#152CFF]" /> {f.label}</label>
                ) : (
                  <>
                    <label className="label" htmlFor={`c-${f.key}`}>{f.label}</label>
                    {f.type === "image" ? (
                      <ImageField id={`c-${f.key}`} value={val(f.key)} onChange={(v) => setVal(f.key, v)} />
                    ) : f.type === "select" ? (
                      <select id={`c-${f.key}`} className="input" value={val(f.key)} onChange={(e) => setVal(f.key, e.target.value)} required={f.required}>{f.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
                    ) : f.type === "textarea" ? (
                      <textarea id={`c-${f.key}`} className="input min-h-20" value={val(f.key)} onChange={(e) => setVal(f.key, e.target.value)} placeholder={f.placeholder} required={f.required} />
                    ) : (
                      <input id={`c-${f.key}`} type={f.type === "date" ? "date" : "text"} inputMode={f.type === "number" ? "numeric" : undefined} className="input" value={f.type === "date" && val(f.key) ? String(val(f.key)).slice(0, 10) : val(f.key)} onChange={(e) => setVal(f.key, e.target.value)} placeholder={f.placeholder} required={f.required} />
                    )}
                  </>
                )}
                {f.help && <p className="mt-1 text-[11px] text-muted">{f.help}</p>}
              </div>
            ))}
          </div>
          {error && <p className="mt-3 text-sm text-danger">{error}</p>}
          <div className="mt-4 flex gap-2"><button disabled={busy} className="btn-primary">{busy && <Loader2 size={15} className="animate-spin" />} Save</button><button type="button" onClick={() => setEditing(null)} className="btn-ghost">Cancel</button></div>
        </form>
      )}
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[640px] text-sm">
          <thead><tr className="border-b border-line">{columns.map((c) => <th key={c.label} className={th}>{c.label}</th>)}<th className={th} /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-line last:border-0 hover:bg-cloud/40">
                {columns.map((c) => <td key={c.label} className={td}>{c.render(r)}</td>)}
                <td className={`${td} text-right`}><div className="flex justify-end gap-1">
                  {rowActions?.(r)}
                  <button aria-label="Edit" onClick={() => { setEditing({ ...r }); setError(""); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="grid size-9 place-items-center rounded-lg hover:bg-cloud"><Pencil size={15} /></button>
                  <button aria-label="Delete" onClick={() => remove(r)} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-red-50 hover:text-danger"><Trash2 size={15} /></button>
                </div></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={columns.length + 1} className="p-8 text-center text-muted">Nothing here yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Photo picker: upload from the phone (resized first) or paste a link. */
function ImageField({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const { toast } = useStore();
  const [busy, setBusy] = useState(false);
  const upload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("files", await shrinkPhoto(file));
      const res = await fetch("/api/v1/admin/upload", { method: "POST", body: fd });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error?.message ?? "Upload failed");
      onChange(j.data.urls[0]);
    } catch (e) {
      toast({ title: "Upload failed", body: (e as Error).message, tone: "error" });
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex items-center gap-2">
      {value ? <img src={value} alt="" className="size-11 shrink-0 rounded-lg border border-line object-cover" /> : null}
      <input id={id} className="input min-w-0 flex-1" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Upload or paste a link" />
      <label className="btn-ghost btn-sm shrink-0 cursor-pointer">{busy ? <Loader2 size={15} className="animate-spin" /> : <ImagePlus size={15} />} Upload<input type="file" accept="image/*" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} /></label>
      {value && <button type="button" onClick={() => onChange("")} aria-label="Remove photo" className="grid size-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-red-50 hover:text-danger"><X size={15} /></button>}
    </div>
  );
}
