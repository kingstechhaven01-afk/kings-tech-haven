"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { api } from "@/lib/client";
import { PRODUCT_CONDITIONS, CONDITION_LABEL } from "@/lib/constants";
import { Panel } from "@/components/admin/ui";
import { useStore } from "@/components/store/StoreProvider";

export type ProductFormValue = {
  id?: string; name: string; slug: string; sku: string; shortDescription: string; description: string; price: string; compareAtPrice: string; stock: string; lowStockAlert: string;
  status: string; condition: string; categoryId: string; brandId: string; processor: string; ramGb: string; storageGb: string; screenInches: string; gpu: string; os: string; color: string;
  specs: [string, string][]; warrantyMonths: string; warrantyNote: string; isFeatured: boolean; isBestSeller: boolean; isNewArrival: boolean; images: { url: string; alt: string }[];
};

export const emptyProduct: ProductFormValue = {
  name: "", slug: "", sku: "", shortDescription: "", description: "", price: "", compareAtPrice: "", stock: "0", lowStockAlert: "3", status: "ACTIVE", condition: "NEW",
  categoryId: "", brandId: "", processor: "", ramGb: "", storageGb: "", screenInches: "", gpu: "", os: "", color: "", specs: [], warrantyMonths: "12", warrantyNote: "",
  isFeatured: false, isBestSeller: false, isNewArrival: true, images: [],
};

export function ProductForm({ initial, categories, brands }: { initial: ProductFormValue; categories: { id: string; name: string }[]; brands: { id: string; name: string }[] }) {
  const [v, setV] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { toast } = useStore();
  const set = (k: keyof ProductFormValue) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setV((x) => ({ ...x, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      for (const f of Array.from(files)) fd.append("files", await shrinkPhoto(f));
      const res = await fetch("/api/v1/admin/upload", { method: "POST", body: fd });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error?.message ?? "Upload failed");
      setV((x) => ({ ...x, images: [...x.images, ...j.data.urls.map((url: string) => ({ url, alt: x.name }))] }));
      if (j.data.persistent === false)
        toast({ title: "Photos saved on this server only", body: "Add your free Cloudinary keys on Render so photos are kept after restarts (see the README).", tone: "info" });
    } catch (e) {
      toast({ title: "Upload failed", body: (e as Error).message, tone: "error" });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const payload = {
      ...v,
      price: Number(v.price), stock: Number(v.stock), lowStockAlert: Number(v.lowStockAlert), warrantyMonths: Number(v.warrantyMonths),
      specs: Object.fromEntries(v.specs.filter(([k, val]) => k.trim() && val.trim())),
      slug: v.slug || undefined,
    };
    try {
      const saved = await api<{ id: string }>(v.id ? `/admin/products/${v.id}` : "/admin/products", { method: v.id ? "PUT" : "POST", json: payload });
      toast({ title: v.id ? "Product saved" : "Product created", tone: "success" });
      router.push(`/admin/products/${saved.id}`);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const field = (k: keyof ProductFormValue, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div><label className="label" htmlFor={`f-${k}`}>{label}</label><input id={`f-${k}`} className="input" value={v[k] as string} onChange={set(k)} {...props} /></div>
  );
  const move = (i: number, d: number) => setV((x) => { const im = [...x.images]; const j = i + d; if (j < 0 || j >= im.length) return x; [im[i], im[j]] = [im[j], im[i]]; return { ...x, images: im }; });

  return (
    <form onSubmit={save} className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="space-y-5">
        <Panel title="Basic information">
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div className="sm:col-span-2">{field("name", "Product name", { required: true })}</div>
            {field("sku", "SKU (unique stock code)", { required: true })}
            {field("slug", "URL slug (optional)", { placeholder: "auto from name" })}
            <div className="sm:col-span-2">{field("shortDescription", "Short description (shown near the price)")}</div>
            <div className="sm:col-span-2"><label className="label" htmlFor="f-desc">Full description</label><textarea id="f-desc" className="input min-h-36" value={v.description} onChange={set("description")} /></div>
          </div>
        </Panel>

        <Panel title="Images">
          <div className="p-5">
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {v.images.map((im, i) => (
                <li key={im.url + i} className="group relative aspect-square rounded-xl border border-line bg-cloud">
                  <Image src={im.url} alt="" fill sizes="150px" className="object-contain p-2" />
                  {i === 0 && <span className="absolute top-1.5 left-1.5 rounded bg-navy px-1.5 py-0.5 text-[9px] font-bold text-white">MAIN</span>}
                  <div className="absolute inset-x-1 bottom-1 flex justify-center gap-1 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                    <button type="button" onClick={() => move(i, -1)} aria-label="Move left" className="grid size-7 place-items-center rounded-md bg-white shadow"><ArrowUp size={13} className="-rotate-90" /></button>
                    <button type="button" onClick={() => move(i, 1)} aria-label="Move right" className="grid size-7 place-items-center rounded-md bg-white shadow"><ArrowDown size={13} className="-rotate-90" /></button>
                    <button type="button" onClick={() => setV((x) => ({ ...x, images: x.images.filter((_, n) => n !== i) }))} aria-label="Remove image" className="grid size-7 place-items-center rounded-md bg-white text-danger shadow"><X size={13} /></button>
                  </div>
                </li>
              ))}
              <li>
                <button type="button" onClick={() => fileRef.current?.click()} className="grid aspect-square w-full place-items-center rounded-xl border-2 border-dashed border-line text-muted hover:border-blue hover:text-blue">
                  {uploading ? <Loader2 className="animate-spin" /> : <span className="flex flex-col items-center gap-1 text-xs"><ImagePlus size={22} /> Upload</span>}
                </button>
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple hidden onChange={(e) => upload(e.target.files)} />
              </li>
            </ul>
            <p className="mt-3 text-xs text-muted">Take photos straight from your phone: big photos are resized automatically. Square photos on a white/light background, in daylight, look best. The first image is the main one; add 3–5 angles (front, back, side, box).</p>
          </div>
        </Panel>

        <Panel title="Specifications (used for filters & compare)">
          <div className="grid gap-4 p-5 sm:grid-cols-3">
            {field("processor", "Processor", { placeholder: "e.g. Intel Core i7" })}
            {field("ramGb", "RAM (GB)", { inputMode: "numeric" })}
            {field("storageGb", "Storage (GB)", { inputMode: "numeric", placeholder: "1TB = 1024" })}
            {field("screenInches", "Screen (inches)", { inputMode: "decimal" })}
            {field("gpu", "Graphics")}
            {field("os", "Operating system")}
            {field("color", "Colour")}
          </div>
          <div className="border-t border-line p-5">
            <p className="label">Other specifications</p>
            <ul className="space-y-2">
              {v.specs.map(([k, val], i) => (
                <li key={i} className="flex gap-2">
                  <input aria-label="Specification name" className="input" placeholder="e.g. Battery" value={k} onChange={(e) => setV((x) => ({ ...x, specs: x.specs.map((s, n) => (n === i ? [e.target.value, s[1]] : s)) }))} />
                  <input aria-label="Specification value" className="input" placeholder="e.g. 5000 mAh" value={val} onChange={(e) => setV((x) => ({ ...x, specs: x.specs.map((s, n) => (n === i ? [s[0], e.target.value] : s)) }))} />
                  <button type="button" aria-label="Remove" onClick={() => setV((x) => ({ ...x, specs: x.specs.filter((_, n) => n !== i) }))} className="grid size-10 shrink-0 place-items-center rounded-lg text-muted hover:text-danger"><Trash2 size={15} /></button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => setV((x) => ({ ...x, specs: [...x.specs, ["", ""]] }))} className="btn-outline btn-sm mt-3"><Plus size={14} /> Add specification</button>
          </div>
        </Panel>
      </div>

      <div className="space-y-5">
        <Panel title="Pricing & stock">
          <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
            {field("price", "Selling price (₦)", { inputMode: "numeric", required: true })}
            {field("compareAtPrice", "Old price (₦, optional)", { inputMode: "numeric", placeholder: "shows as discount" })}
            {field("stock", "Quantity in stock", { inputMode: "numeric", required: true })}
            {field("lowStockAlert", "Low-stock alert at", { inputMode: "numeric" })}
          </div>
        </Panel>
        <Panel title="Organisation">
          <div className="space-y-4 p-5">
            <div><label className="label" htmlFor="f-status">Status</label><select id="f-status" className="input" value={v.status} onChange={set("status")}><option value="ACTIVE">Active (visible in store)</option><option value="DRAFT">Draft (hidden)</option><option value="ARCHIVED">Archived</option></select></div>
            <div><label className="label" htmlFor="f-cat">Category</label><select id="f-cat" className="input" value={v.categoryId} onChange={set("categoryId")} required><option value="">Choose…</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
            <div><label className="label" htmlFor="f-brand">Brand</label><select id="f-brand" className="input" value={v.brandId} onChange={set("brandId")}><option value="">No brand</option>{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></div>
            <div><label className="label" htmlFor="f-cond">Condition</label><select id="f-cond" className="input" value={v.condition} onChange={set("condition")}>{PRODUCT_CONDITIONS.map((c) => <option key={c} value={c}>{CONDITION_LABEL[c]}</option>)}</select></div>
            <div className="space-y-2 pt-1">
              {([["isFeatured", "Featured (shown first)"], ["isBestSeller", "Best seller badge"], ["isNewArrival", "New arrival"]] as const).map(([k, l]) => (
                <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v[k]} onChange={set(k)} className="size-4 accent-[#152CFF]" /> {l}</label>
              ))}
            </div>
          </div>
        </Panel>
        <Panel title="Warranty">
          <div className="grid gap-4 p-5">
            {field("warrantyMonths", "Warranty (months)", { inputMode: "numeric" })}
            {field("warrantyNote", "Warranty note (optional)")}
          </div>
        </Panel>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-danger">{error}</p>}
        <div className="sticky bottom-4 flex gap-2 rounded-2xl border border-line bg-white p-3 shadow-lg">
          <button disabled={busy} className="btn-primary flex-1">{busy && <Loader2 size={16} className="animate-spin" />} {v.id ? "Save changes" : "Create product"}</button>
          <button type="button" onClick={() => router.push("/admin/products")} className="btn-ghost">Cancel</button>
        </div>
      </div>
    </form>
  );
}

/** Phone photos are often 5–12MB: resize to max 1600px and save as JPEG (~300KB) before uploading. */
async function shrinkPhoto(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.size < 900_000) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.86));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file; // browser can't read this format; let the server decide
  }
}
