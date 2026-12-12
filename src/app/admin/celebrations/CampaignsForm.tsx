"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ImagePlus, Loader2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { api } from "@/lib/client";
import { giftImage, type Campaigns, type Season } from "@/lib/campaigns-shared";
import { useStore } from "@/components/store/StoreProvider";

const THEMES: { value: Season["theme"]; label: string }[] = [
  { value: "christmas", label: "Christmas & New Year (snow, gold & red)" },
  { value: "valentine", label: "Valentine (rose & gold)" },
  { value: "easter", label: "Easter (soft spring)" },
  { value: "ramadan", label: "Ramadan & Eid (crescent & gold)" },
  { value: "independence", label: "Independence Day (green & white)" },
];

const toList = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

export function CampaignsForm({ initial, canEdit, emailOn, thisMonth }: { initial: Campaigns; canEdit: boolean; emailOn: boolean; thisMonth: string }) {
  const [c, setC] = useState(initial);
  // Comma lists are edited as text and turned into lists on save.
  const [txt, setTxt] = useState({ gifts: initial.promo.gifts.join(", "), categories: initial.promo.categories.join(", "), keywords: initial.promo.keywords.join(", ") });
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<number | null>(null);
  const setGiftImage = (i: number, url: string) => setC((x) => { const imgs = [...(x.promo.giftImages ?? [])]; imgs[i] = url; return { ...x, promo: { ...x.promo, giftImages: imgs } }; });
  async function upload(i: number, file: File) {
    setUploading(i);
    try {
      const fd = new FormData();
      fd.append("files", file);
      const res = await fetch("/api/v1/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json?.error?.message ?? "Upload failed");
      setGiftImage(i, json.data.urls[0]);
      toast({ title: "Picture added", body: "Press Save celebrations to put it on the website.", tone: "success" });
    } catch (err) {
      toast({ title: "Couldn't upload", body: (err as Error).message, tone: "error" });
    } finally {
      setUploading(null);
    }
  }
  const { toast } = useStore();
  const router = useRouter();
  const promo = <K extends keyof Campaigns["promo"]>(k: K, v: Campaigns["promo"][K]) => setC((x) => ({ ...x, promo: { ...x.promo, [k]: v } }));
  const monthly = <K extends keyof Campaigns["monthly"]>(k: K, v: Campaigns["monthly"][K]) => setC((x) => ({ ...x, monthly: { ...x.monthly, [k]: v } }));
  const bday = <K extends keyof Campaigns["birthday"]>(k: K, v: Campaigns["birthday"][K]) => setC((x) => ({ ...x, birthday: { ...x.birthday, [k]: v } }));
  const season = (i: number, patch: Partial<Season>) => setC((x) => ({ ...x, seasons: x.seasons.map((s, j) => (j === i ? { ...s, ...patch } : s)) }));
  const Toggle = ({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) => (
    <label className="flex items-center gap-2 text-sm font-medium text-navy"><input type="checkbox" checked={on} disabled={!canEdit} onChange={(e) => set(e.target.checked)} className="size-4 accent-[#152CFF]" /> {label}</label>
  );

  return (
    <form
      className="space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          const payload = { ...c, promo: { ...c.promo, gifts: toList(txt.gifts), categories: toList(txt.categories), keywords: toList(txt.keywords) } };
          const saved = await api<Campaigns>("/admin/campaigns", { method: "PUT", json: payload });
          setC(saved);
          toast({ title: "Celebrations saved", body: "The website updates within a few minutes.", tone: "success" });
          router.refresh();
        } catch (err) {
          toast({ title: "Couldn't save", body: (err as Error).message, tone: "error" });
        } finally {
          setBusy(false);
        }
      }}
    >
      <section className="rounded-2xl border border-line bg-white p-5">
        <h2 className="font-display text-[13px] font-extrabold uppercase">Gift promo</h2>
        <p className="mt-1 text-xs text-muted">Free gifts added automatically (at ₦0) to every qualifying item in an order, shown as a badge on product cards and a banner on the home page. Staff see the gifts on the order so they pack them.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Toggle on={c.promo.enabled} set={(v) => promo("enabled", v)} label="Promo is on" /></div>
          <div><label className="label">Promo name</label><input className="input" disabled={!canEdit} value={c.promo.title} onChange={(e) => promo("title", e.target.value)} /></div>
          <div><label className="label">Badge on product cards</label><input className="input" disabled={!canEdit} value={c.promo.badge} onChange={(e) => promo("badge", e.target.value)} /></div>
          <div><label className="label">Starts</label><input type="date" className="input" disabled={!canEdit} value={c.promo.start} onChange={(e) => promo("start", e.target.value)} /></div>
          <div><label className="label">Ends (last day included)</label><input type="date" className="input" disabled={!canEdit} value={c.promo.end} onChange={(e) => promo("end", e.target.value)} /></div>
          <div className="sm:col-span-2"><label className="label">Free gifts (comma-separated)</label><input className="input" disabled={!canEdit} value={txt.gifts} onChange={(e) => setTxt((t) => ({ ...t, gifts: e.target.value }))} placeholder="Laptop bag, Wireless mouse" /></div>
          <div className="sm:col-span-2">
            <p className="label">Gift pictures (shown on the home banner, laptop pages and checkout)</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {toList(txt.gifts).map((g, i) => {
                const src = giftImage({ gifts: toList(txt.gifts), giftImages: c.promo.giftImages }, i);
                return (
                  <div key={`${g}-${i}`} className="flex items-center gap-3 rounded-xl border border-line p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={g} className="size-16 shrink-0 rounded-lg bg-cloud object-contain p-1" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy">{g}</p>
                      {canEdit && (
                        <div className="mt-1.5 flex flex-wrap gap-2">
                          <label className="btn-outline btn-sm cursor-pointer">
                            {uploading === i ? <Loader2 size={13} className="animate-spin" /> : <ImagePlus size={13} />} Upload photo
                            <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(i, f); e.target.value = ""; }} />
                          </label>
                          {c.promo.giftImages?.[i] && !c.promo.giftImages[i].startsWith("/promo/") && <button type="button" className="btn-ghost btn-sm" onClick={() => setGiftImage(i, "")}><RotateCcw size={13} /> Use drawing</button>}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div><label className="label">Qualifying categories (slugs)</label><input className="input" disabled={!canEdit} value={txt.categories} onChange={(e) => setTxt((t) => ({ ...t, categories: e.target.value }))} placeholder="laptops" /></div>
          <div><label className="label">Also products whose name contains</label><input className="input" disabled={!canEdit} value={txt.keywords} onChange={(e) => setTxt((t) => ({ ...t, keywords: e.target.value }))} placeholder="Victus, ROG Strix G" /></div>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white p-5">
        <h2 className="font-display text-[13px] font-extrabold uppercase">Seasonal website look</h2>
        <p className="mt-1 text-xs text-muted">Between the start and end dates (Nigerian time) the store wears the festive look, then goes back to the normal design by itself.</p>
        <div className="mt-4 space-y-4">
          {c.seasons.map((s, i) => (
            <div key={s.id} className="grid gap-3 rounded-xl border border-line p-4 sm:grid-cols-2">
              <div className="flex items-center justify-between sm:col-span-2">
                <Toggle on={s.enabled} set={(v) => season(i, { enabled: v })} label="On" />
                {canEdit && <button type="button" onClick={() => setC((x) => ({ ...x, seasons: x.seasons.filter((_, j) => j !== i) }))} className="flex items-center gap-1 text-xs text-danger"><Trash2 size={14} /> Remove</button>}
              </div>
              <div><label className="label">Name</label><input className="input" disabled={!canEdit} value={s.name} onChange={(e) => season(i, { name: e.target.value })} /></div>
              <div><label className="label">Look</label><select className="input" disabled={!canEdit} value={s.theme} onChange={(e) => season(i, { theme: e.target.value as Season["theme"] })}>{THEMES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></div>
              <div><label className="label">Starts</label><input type="date" className="input" disabled={!canEdit} value={s.start} onChange={(e) => season(i, { start: e.target.value })} /></div>
              <div><label className="label">Ends (last day included)</label><input type="date" className="input" disabled={!canEdit} value={s.end} onChange={(e) => season(i, { end: e.target.value })} /></div>
              <div className="sm:col-span-2"><label className="label">Greeting shown on the site</label><input className="input" disabled={!canEdit} value={s.greeting} onChange={(e) => season(i, { greeting: e.target.value })} /></div>
            </div>
          ))}
          {canEdit && (
            <button type="button" className="btn-outline" onClick={() => setC((x) => ({ ...x, seasons: [...x.seasons, { id: `season-${Date.now()}`, name: "New season", theme: "valentine", start: "", end: "", enabled: true, greeting: "" }] }))}><Plus size={15} /> Add a season</button>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white p-5">
        <h2 className="font-display text-[13px] font-extrabold uppercase">Monthly welcome</h2>
        <p className="mt-1 text-xs text-muted">For the first days of every month, visitors see &quot;Welcome to {thisMonth}&quot; (with their first name when signed in).</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Toggle on={c.monthly.enabled} set={(v) => monthly("enabled", v)} label="Show the monthly welcome" />
          <Toggle on={c.monthly.sendEmail} set={(v) => monthly("sendEmail", v)} label={`Also email customers ${emailOn ? "" : "(needs email key)"}`} />
          <div><label className="label">Show for the first … days</label><input type="number" min={1} max={28} className="input" disabled={!canEdit} value={c.monthly.days} onChange={(e) => monthly("days", Number(e.target.value))} /></div>
          <div className="sm:col-span-2"><label className="label">Message</label><textarea rows={2} className="input" disabled={!canEdit} value={c.monthly.message} onChange={(e) => monthly("message", e.target.value)} /></div>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white p-5">
        <h2 className="font-display text-[13px] font-extrabold uppercase">Birthday wishes</h2>
        <p className="mt-1 text-xs text-muted">On their birthday, signed-in customers see a personal King&apos;s Tech Haven birthday card. You get a phone alert (same ntfy app as order alerts) with the day&apos;s birthdays.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Toggle on={c.birthday.enabled} set={(v) => bday("enabled", v)} label="Birthday wishes on" />
          <Toggle on={c.birthday.sendEmail} set={(v) => bday("sendEmail", v)} label={`Also send a birthday email ${emailOn ? "" : "(needs email key)"}`} />
          <div className="sm:col-span-2"><label className="label">Birthday message</label><textarea rows={3} className="input" disabled={!canEdit} value={c.birthday.message} onChange={(e) => bday("message", e.target.value)} /></div>
          <div className="sm:col-span-2"><Toggle on={c.birthday.couponEnabled} set={(v) => bday("couponEnabled", v)} label="Give a personal birthday treat code (one use)" /></div>
          {c.birthday.couponEnabled && (
            <>
              <div><label className="label">Treat type</label><select className="input" disabled={!canEdit} value={c.birthday.couponType} onChange={(e) => bday("couponType", e.target.value as "FIXED" | "PERCENT")}><option value="FIXED">Naira off (₦)</option><option value="PERCENT">Percent off (%)</option></select></div>
              <div><label className="label">{c.birthday.couponType === "FIXED" ? "Amount off (₦)" : "Percent off"}</label><input type="number" min={0} className="input" disabled={!canEdit} value={c.birthday.couponValue} onChange={(e) => bday("couponValue", Number(e.target.value))} /></div>
              <div><label className="label">Only on orders from (₦)</label><input type="number" min={0} className="input" disabled={!canEdit} value={c.birthday.couponMinSubtotal} onChange={(e) => bday("couponMinSubtotal", Number(e.target.value))} /></div>
              <div><label className="label">Code works for … days</label><input type="number" min={1} max={60} className="input" disabled={!canEdit} value={c.birthday.couponDays} onChange={(e) => bday("couponDays", Number(e.target.value))} /></div>
              {c.birthday.couponType === "PERCENT" && <div><label className="label">Most it can take off (₦, optional)</label><input type="number" min={0} className="input" disabled={!canEdit} value={c.birthday.couponMaxDiscount ?? ""} onChange={(e) => bday("couponMaxDiscount", e.target.value === "" ? null : Number(e.target.value))} /></div>}
            </>
          )}
        </div>
      </section>

      {canEdit ? <button disabled={busy} className="btn-primary btn-lg">{busy && <Loader2 size={16} className="animate-spin" />} Save celebrations</button> : <p className="text-sm text-muted">Only admins can change these.</p>}
    </form>
  );
}
