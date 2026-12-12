import { Cake, MessageCircle } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { activePromo, activeSeason, getCampaigns, MONTHS } from "@/lib/campaigns";
import { upcomingBirthdays } from "@/lib/services/celebrations";
import { db } from "@/lib/db";
import { AdminTitle, Panel, td, th } from "@/components/admin/ui";
import { CampaignsForm } from "./CampaignsForm";

export const metadata = { title: "Celebrations" };
export const dynamic = "force-dynamic";

export default async function Celebrations() {
  const [c, user, upcoming, total] = await Promise.all([getCampaigns(), getCurrentUser(), upcomingBirthdays(60), db.birthday.count()]);
  const season = activeSeason(c);
  const promo = activePromo(c);
  const emailOn = !!process.env.RESEND_API_KEY;
  return (
    <>
      <AdminTitle title="Celebrations" subtitle="Seasonal looks, gift promos, monthly welcomes and customer birthdays. Make every customer feel like family." />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-4"><p className="text-xs text-muted">Website look today</p><p className="mt-1 font-semibold text-navy">{season ? `${season.name} (until ${season.end})` : "Normal design"}</p></div>
        <div className="rounded-2xl border border-line bg-white p-4"><p className="text-xs text-muted">Gift promo</p><p className="mt-1 font-semibold text-navy">{promo ? `${promo.title}: ${promo.gifts.join(" + ")}` : "Off"}</p></div>
        <div className="rounded-2xl border border-line bg-white p-4"><p className="text-xs text-muted">Birthdays saved</p><p className="mt-1 font-semibold text-navy">{total} customer{total === 1 ? "" : "s"} · emails {emailOn ? "on" : "off (no email key yet)"}</p></div>
      </div>

      <Panel title="Upcoming birthdays (next 60 days)" className="mb-5">
        {upcoming.length === 0 ? (
          <p className="flex items-center gap-2 px-5 py-6 text-sm text-muted"><Cake size={18} /> No birthdays yet. Customers can add theirs when they sign up, on their profile page, or at checkout.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-cloud/60"><tr><th className={th}>When</th><th className={th}>Customer</th><th className={th}>Birthday</th><th className={th}>Contact</th><th className={th}>Treat code</th></tr></thead>
              <tbody>
                {upcoming.map((b) => (
                  <tr key={b.id} className={`border-t border-line ${b.inDays === 0 ? "bg-amber-50" : ""}`}>
                    <td className={`${td} font-semibold whitespace-nowrap`}>{b.inDays === 0 ? "🎂 Today" : b.inDays === 1 ? "Tomorrow" : `In ${b.inDays} days`}</td>
                    <td className={td}><p className="font-medium text-navy">{b.name}</p><p className="text-xs text-muted">{b.email}</p></td>
                    <td className={`${td} whitespace-nowrap`}>{b.day} {MONTHS[b.month - 1]}{b.turning ? ` · turns ${b.turning}` : ""}</td>
                    <td className={td}>
                      {b.whatsapp ? (
                        <a className="btn-outline h-9 whitespace-nowrap" target="_blank" rel="noopener" href={`${b.whatsapp}?text=${encodeURIComponent(`Happy Birthday ${b.name.split(" ")[0]}! 🎉 From all of us at King's Tech Haven, thank you for being family. Wishing you joy, good health and big possibilities this year.`)}`}><MessageCircle size={15} /> WhatsApp wish</a>
                      ) : <span className="text-xs text-muted">No phone</span>}
                    </td>
                    <td className={`${td} font-mono text-xs`}>{b.lastGreetedYear === new Date().getFullYear() && b.lastCouponCode ? b.lastCouponCode : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <CampaignsForm initial={c} canEdit={user?.role === "ADMIN"} emailOn={emailOn} thisMonth={MONTHS[new Date().getMonth()]} />
    </>
  );
}
