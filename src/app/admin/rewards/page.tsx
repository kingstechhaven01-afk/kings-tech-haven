import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { AdminTitle, Panel, td, th } from "@/components/admin/ui";
import { getLoyaltySettings } from "@/lib/services/loyalty";
import { formatDate, formatNaira } from "@/lib/format";
import { RewardsSettingsForm, AdjustPointsForm } from "./RewardsForms";

export const metadata = { title: "Rewards" };
export const dynamic = "force-dynamic";

export default async function RewardsAdmin() {
  const [s, user, sums, members, referrals, rewardedCount, top, recentRefs, redeemed] = await Promise.all([
    getLoyaltySettings(),
    getCurrentUser(),
    db.loyaltyAccount.aggregate({ _sum: { balance: true, lifetimeEarned: true } }),
    db.loyaltyAccount.count(),
    db.referral.count(),
    db.referral.count({ where: { status: "REWARDED" } }),
    db.loyaltyAccount.findMany({ orderBy: { balance: "desc" }, take: 8, where: { balance: { gt: 0 } }, include: { user: { select: { firstName: true, lastName: true, email: true } } } }),
    db.referral.findMany({ orderBy: { createdAt: "desc" }, take: 10, include: { referrer: { select: { firstName: true, lastName: true } }, referred: { select: { firstName: true, lastName: true, email: true } } } }),
    db.order.aggregate({ where: { pointsDiscount: { gt: 0 }, status: { not: "CANCELLED" } }, _sum: { pointsDiscount: true }, _count: true }),
  ]);
  const outstanding = sums._sum.balance ?? 0;
  const stats = [
    { label: "Members", value: members.toLocaleString() },
    { label: "Points customers hold", value: `${outstanding.toLocaleString()} pts`, sub: `${formatNaira(outstanding * s.pointValueNaira)} if all used` },
    { label: "Discounts given with points", value: formatNaira(redeemed._sum.pointsDiscount ?? 0), sub: `${redeemed._count} orders` },
    { label: "Referrals", value: `${referrals}`, sub: `${rewardedCount} became buyers` },
  ];
  const isAdmin = user?.role === "ADMIN";
  return (
    <>
      <AdminTitle title="King Points & referrals" subtitle="Loyalty rewards, friend referrals and review rewards. Shown on the website and the future app." />
      <ul className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((x) => <li key={x.label} className="rounded-2xl border border-line bg-white p-4"><p className="text-xs text-muted">{x.label}</p><p className="mt-1 font-display text-xl font-extrabold text-navy">{x.value}</p>{x.sub && <p className="text-xs text-muted">{x.sub}</p>}</li>)}
      </ul>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <RewardsSettingsForm initial={s} canEdit={isAdmin} />
        <div className="space-y-5">
          {isAdmin && <AdjustPointsForm />}
          <Panel title="Top point holders">
            {top.length === 0 ? <p className="p-5 text-sm text-muted">No points yet.</p> : (
              <table className="w-full text-sm"><thead><tr><th className={th}>Customer</th><th className={`${th} text-right`}>Points</th></tr></thead>
                <tbody className="divide-y divide-line">{top.map((t) => <tr key={t.userId}><td className={td}><p className="font-semibold text-navy">{t.user.firstName} {t.user.lastName}</p><p className="text-xs text-muted">{t.user.email} · code {t.referralCode}</p></td><td className={`${td} text-right font-semibold`}>{t.balance.toLocaleString()}<p className="text-xs font-normal text-muted">{formatNaira(t.balance * s.pointValueNaira)}</p></td></tr>)}</tbody>
              </table>
            )}
          </Panel>
          <Panel title="Latest referrals">
            {recentRefs.length === 0 ? <p className="p-5 text-sm text-muted">No referrals yet. Customers find their invite link under My account → King Points.</p> : (
              <ul className="divide-y divide-line text-sm">{recentRefs.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 px-5 py-3"><span><b className="text-navy">{r.referrer.firstName} {r.referrer.lastName.charAt(0)}.</b> invited <b className="text-navy">{r.referred.firstName} {r.referred.lastName.charAt(0)}.</b><span className="block text-xs text-muted">{r.referred.email} · {formatDate(r.createdAt)}</span></span>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${r.status === "REWARDED" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{r.status === "REWARDED" ? `Paid ${r.rewardPoints} pts` : "Waiting for 1st order"}</span></li>
              ))}</ul>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
