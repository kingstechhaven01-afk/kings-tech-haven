"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Loader2, MessageCircle, Phone } from "lucide-react";
import { api } from "@/lib/client";
import { BOOKING_MODE_LABEL, BOOKING_STATUSES, BOOKING_STATUS_LABEL, BOOKING_TIME_LABEL } from "@/lib/constants";
import { formatDate, formatNaira } from "@/lib/format";
import { useStore } from "@/components/store/StoreProvider";

type B = {
  id: string; reference: string; serviceName: string; fullName: string; email: string; phone: string; device: string; issue: string; preferredDate: string; preferredTime: string;
  mode: string; address: string | null; status: string; quotedPrice: number | null; depositAmount: number; depositStatus: string; adminNote: string | null; createdAt: string; source: string;
};

const TONE: Record<string, string> = { NEW: "bg-violet-50 text-violet", CONFIRMED: "bg-blue-50 text-blue", IN_PROGRESS: "bg-amber-50 text-amber-700", READY: "bg-emerald-50 text-emerald-700", COMPLETED: "bg-cloud text-muted", CANCELLED: "bg-red-50 text-danger" };
const wa = (phone: string) => `https://wa.me/234${phone.replace(/\D/g, "").replace(/^234/, "").replace(/^0/, "")}`;

export function BookingsManager({ rows, open }: { rows: B[]; open: string | null }) {
  const [expanded, setExpanded] = useState<string | null>(open);
  useEffect(() => { if (open) document.getElementById(`b-${open}`)?.scrollIntoView({ behavior: "smooth", block: "center" }); }, [open]);
  if (!rows.length) return <p className="rounded-2xl border border-line bg-white p-10 text-center text-muted">No bookings here yet. Share your services page: /services</p>;
  return (
    <ul className="space-y-3">
      {rows.map((b) => <BookingRow key={b.id} b={b} open={expanded === b.reference} toggle={() => setExpanded(expanded === b.reference ? null : b.reference)} />)}
    </ul>
  );
}

function BookingRow({ b, open, toggle }: { b: B; open: boolean; toggle: () => void }) {
  const router = useRouter();
  const { toast } = useStore();
  const [v, setV] = useState({ status: b.status, quotedPrice: b.quotedPrice ? String(b.quotedPrice) : "", adminNote: b.adminNote ?? "", depositStatus: b.depositStatus });
  const [busy, setBusy] = useState(false);
  const day = new Date(`${b.preferredDate}T12:00:00+01:00`).toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short" });
  const msg = `Hello ${b.fullName.split(" ")[0]}, this is King's Tech Haven about your booking ${b.reference} (${b.serviceName}).`;
  async function save() {
    setBusy(true);
    try {
      await api(`/admin/bookings/${b.id}`, { method: "PATCH", json: { status: v.status, quotedPrice: v.quotedPrice === "" ? null : Number(v.quotedPrice), adminNote: v.adminNote, depositStatus: v.depositStatus } });
      toast({ title: "Booking updated", tone: "success" });
      router.refresh();
    } catch (e) {
      toast({ title: "Couldn't save", body: (e as Error).message, tone: "error" });
    } finally {
      setBusy(false);
    }
  }
  return (
    <li id={`b-${b.reference}`} className={`rounded-2xl border bg-white ${b.status === "NEW" ? "border-violet/30" : "border-line"} ${open ? "ring-4 ring-blue/10" : ""}`}>
      <button type="button" onClick={toggle} className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 p-4 text-left" aria-expanded={open}>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-navy">{b.serviceName} <span className="font-normal text-muted">· {b.device}</span></span>
          <span className="block text-xs text-muted">{b.reference} · {b.fullName} · wants {day}, {BOOKING_TIME_LABEL[b.preferredTime]?.split(" (")[0]} · {BOOKING_MODE_LABEL[b.mode]}</span>
        </span>
        {b.quotedPrice ? <span className="text-sm font-semibold text-navy">{formatNaira(b.quotedPrice)}</span> : null}
        {b.depositStatus === "PAID" && <span className="chip bg-emerald-50 text-emerald-700">Deposit paid</span>}
        <span className={`chip ${TONE[b.status] ?? ""}`}>{BOOKING_STATUS_LABEL[b.status]}</span>
        <ChevronDown size={16} className={`text-muted transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="grid gap-5 border-t border-line p-4 lg:grid-cols-2">
          <div className="space-y-3 text-sm">
            <p className="whitespace-pre-line rounded-xl bg-cloud p-3">{b.issue}</p>
            <p><span className="text-muted">Phone:</span> <a href={`tel:${b.phone}`} className="font-semibold text-blue">{b.phone}</a> · <span className="text-muted">Email:</span> <a href={`mailto:${b.email}`} className="text-blue">{b.email}</a></p>
            {b.address && <p><span className="text-muted">Address:</span> {b.address}</p>}
            <p className="text-xs text-muted">Booked {formatDate(b.createdAt, true)} · from {b.source === "WEB" ? "website" : b.source.toLowerCase() + " app"}{b.depositAmount ? ` · deposit ${formatNaira(b.depositAmount)}` : ""}</p>
            <div className="flex flex-wrap gap-2">
              <a href={`${wa(b.phone)}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener" className="btn-primary btn-sm"><MessageCircle size={14} /> WhatsApp customer</a>
              <a href={`tel:${b.phone}`} className="btn-ghost btn-sm"><Phone size={14} /> Call</a>
              <a href={`/services/booked/${b.reference}`} target="_blank" className="btn-ghost btn-sm">Customer&apos;s view</a>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label" htmlFor={`s-${b.id}`}>Status</label><select id={`s-${b.id}`} className="input" value={v.status} onChange={(e) => setV({ ...v, status: e.target.value })}>{BOOKING_STATUSES.map((s) => <option key={s} value={s}>{BOOKING_STATUS_LABEL[s]}</option>)}</select></div>
            <div><label className="label" htmlFor={`p-${b.id}`}>Agreed price (₦)</label><input id={`p-${b.id}`} inputMode="numeric" className="input" value={v.quotedPrice} onChange={(e) => setV({ ...v, quotedPrice: e.target.value.replace(/\D/g, "") })} placeholder="Shown to the customer" /></div>
            {b.depositAmount > 0 && <div><label className="label" htmlFor={`d-${b.id}`}>Deposit</label><select id={`d-${b.id}`} className="input" value={v.depositStatus} onChange={(e) => setV({ ...v, depositStatus: e.target.value })}><option value="PENDING">Not paid</option><option value="PAID">Paid</option><option value="NONE">Not needed</option></select></div>}
            <div className="sm:col-span-2"><label className="label" htmlFor={`n-${b.id}`}>Private note (only staff see this)</label><textarea id={`n-${b.id}`} className="input min-h-20" value={v.adminNote} onChange={(e) => setV({ ...v, adminNote: e.target.value })} placeholder="Parts ordered, technician, what was fixed…" /></div>
            <div className="sm:col-span-2"><button disabled={busy} onClick={save} className="btn-dark">{busy && <Loader2 size={15} className="animate-spin" />} Save changes</button></div>
          </div>
        </div>
      )}
    </li>
  );
}
