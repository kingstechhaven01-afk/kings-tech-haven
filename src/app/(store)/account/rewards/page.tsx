import Link from "next/link";
import { Crown, Gift, Star, Users } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getRewardsSummary } from "@/lib/services/loyalty";
import { SITE } from "@/lib/site";
import { formatDate, formatNaira } from "@/lib/format";
import { POINTS_TYPE_LABEL } from "@/lib/constants";
import { ShareInvite } from "@/components/rewards/ShareInvite";

export const metadata = { title: "King Points & referrals" };

export default async function RewardsPage() {
  const user = (await getCurrentUser())!;
  const r = await getRewardsSummary(user.id, SITE.url);
  const p = r.programme;
  const naira = (pts: number) => formatNaira(pts * p.pointValueNaira);
  const rewarded = r.referrals.filter((x) => x.status === "REWARDED").length;

  return (
    <div className="space-y-6">
      <section className="kth-keep relative isolate overflow-hidden rounded-[28px] bg-navy p-6 text-white sm:p-8">
        <div className="kth-aurora opacity-40" />
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="flex items-center gap-2 font-display text-[11px] font-bold tracking-[0.25em] text-[#6ee0ff] uppercase"><Crown size={14} /> King Points</p>
            <p className="mt-3 font-display text-5xl font-extrabold text-white sm:text-6xl">{r.balance.toLocaleString()}</p>
            <p className="mt-1 text-white/75">points · worth <b className="text-white">{formatNaira(r.balanceNaira)}</b> at checkout</p>
          </div>
          <div className="text-sm text-white/75 sm:text-right">
            <p>Lifetime earned: <b className="text-white">{r.lifetimeEarned.toLocaleString()}</b></p>
            {p.enabled ? (
              r.canRedeem ? <p className="mt-1">Tick &ldquo;Use my King Points&rdquo; at checkout.</p> : <p className="mt-1">Spend from {p.minRedeemPoints} points ({naira(p.minRedeemPoints)}).</p>
            ) : <p className="mt-1">Rewards are paused for now.</p>}
            <Link href="/shop" className="btn mt-4 bg-white text-navy hover:bg-white">Shop now</Link>
          </div>
        </div>
      </section>

      {p.referral.enabled && (
        <section className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 font-display text-sm font-extrabold uppercase"><Gift size={17} className="text-violet" /> Invite friends, both of you win</h2>
              <p className="mt-1 max-w-xl text-sm text-muted">Your friend gets <b className="text-navy">{naira(p.referral.friendReward)}</b> in points when they join. You get <b className="text-navy">{naira(p.referral.referrerReward)}</b> when their first order{p.referral.minOrder ? ` of ${formatNaira(p.referral.minOrder)}+` : ""} is delivered.</p>
            </div>
            <p className="flex items-center gap-2 rounded-full bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet"><Users size={14} /> {r.referrals.length} joined · {rewarded} rewarded</p>
          </div>
          <div className="mt-5"><ShareInvite link={r.referralLink} code={r.referralCode} giftText={naira(p.referral.friendReward)} /></div>
          {r.referrals.length > 0 && (
            <ul className="mt-5 divide-y divide-line rounded-2xl border border-line">
              {r.referrals.map((f) => (
                <li key={f.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <span><b className="text-navy">{f.name}</b> <span className="text-xs text-muted">joined {formatDate(f.createdAt)}</span></span>
                  {f.status === "REWARDED" ? <span className="chip bg-emerald-50 text-emerald-700">+{f.rewardPoints} pts</span> : <span className="chip bg-amber-50 text-amber-700">Waiting for first order</span>}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="card p-5 sm:p-6">
        <h2 className="font-display text-sm font-extrabold uppercase">Ways to earn</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          <li className="rounded-2xl bg-cloud p-4 text-sm"><Crown size={18} className="text-blue" /><p className="mt-2 font-semibold text-navy">Shop</p><p className="text-muted">{p.earnPointsPer1000} point{p.earnPointsPer1000 === 1 ? "" : "s"} per ₦1,000, added when your order is delivered.</p></li>
          <li className="rounded-2xl bg-cloud p-4 text-sm"><Star size={18} className="text-blue" /><p className="mt-2 font-semibold text-navy">Review what you bought</p><p className="text-muted">{p.reviews.reviewPoints} points, or {p.reviews.reviewPoints + p.reviews.photoReviewPoints} with a photo.</p></li>
          <li className="rounded-2xl bg-cloud p-4 text-sm"><Gift size={18} className="text-blue" /><p className="mt-2 font-semibold text-navy">Invite friends</p><p className="text-muted">{p.referral.referrerReward} points for each friend&apos;s first purchase.</p></li>
        </ul>
        <p className="mt-3 text-xs text-muted">1 point = {formatNaira(p.pointValueNaira)}. Points can pay up to {p.maxRedeemPercent}% of an order{p.maxRedeemNaira ? ` (max ${formatNaira(p.maxRedeemNaira)})` : ""}. <Link href="/rewards" className="font-semibold text-blue">Full rules</Link></p>
      </section>

      <section className="card p-5 sm:p-6">
        <h2 className="font-display text-sm font-extrabold uppercase">Points history</h2>
        {r.history.length === 0 ? <p className="py-6 text-center text-sm text-muted">No points yet. Your first order will start your balance.</p> : (
          <ul className="mt-3 divide-y divide-line">
            {r.history.map((h) => (
              <li key={h.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span className="min-w-0"><span className="block font-semibold text-navy">{POINTS_TYPE_LABEL[h.type] ?? h.type}</span><span className="block truncate text-xs text-muted">{h.note} · {formatDate(h.createdAt)}</span></span>
                <span className={`shrink-0 font-display font-extrabold ${h.points > 0 ? "text-success" : "text-danger"}`}>{h.points > 0 ? "+" : ""}{h.points.toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
