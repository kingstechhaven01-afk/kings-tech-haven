import Link from "next/link";
import { Camera, Crown, Gift, ShoppingBag, Sparkles } from "lucide-react";
import { getLoyaltySettings, pointsFor } from "@/lib/services/loyalty";
import { formatNaira } from "@/lib/format";

export const revalidate = 300;
export const metadata = { title: "King Points rewards & referrals", description: "Earn King Points on every purchase at King's Tech Haven, invite friends and save on your next gadget." };

export default async function RewardsInfo() {
  const s = await getLoyaltySettings();
  const n = (pts: number) => formatNaira(pts * s.pointValueNaira);
  const example = 500_000;
  const exPts = pointsFor(example, s);
  const steps = [
    { i: ShoppingBag, t: "Shop", b: `Earn ${s.earnPointsPer1000} King Point${s.earnPointsPer1000 === 1 ? "" : "s"} for every ₦1,000 you spend. A ${formatNaira(example)} laptop earns ${exPts} points (${n(exPts)}).` },
    { i: Camera, t: "Review", b: `Bought from us? Review it and earn ${s.reviewPoints} points, or ${s.reviewPoints + s.photoReviewPoints} with a photo of your gadget.` },
    { i: Gift, t: "Invite", b: `Your friend gets ${n(s.friendReward)} when they join. You get ${n(s.referrerReward)} when their first order is delivered.` },
    { i: Sparkles, t: "Save", b: `Use your points at checkout: 1 point = ${formatNaira(s.pointValueNaira)}, up to ${s.maxRedeemPercent}% of an order.` },
  ];
  return (
    <>
      <section className="kth-keep relative isolate overflow-hidden bg-navy py-16 text-white sm:py-24">
        <div className="kth-aurora opacity-50" />
        <div className="container-x relative z-10 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-blue to-violet"><Crown size={30} /></span>
          <p className="mt-6 font-display text-[11px] font-bold tracking-[0.3em] text-[#6ee0ff] uppercase">King Points</p>
          <h1 className="h-display mx-auto mt-3 max-w-3xl text-4xl text-white sm:text-6xl">Every gadget brings you closer to the next one.</h1>
          <p className="mx-auto mt-4 max-w-xl text-white/75">Free to join. {s.signupBonus ? `${s.signupBonus} points (${n(s.signupBonus)}) welcome bonus.` : ""} No cards, no stress: your points live in your account on the website and our app.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/register?next=/account/rewards" className="btn btn-lg bg-white text-navy hover:bg-white">Join free</Link>
            <Link href="/account/rewards" className="btn btn-lg glass text-white hover:bg-white/15">See my points</Link>
          </div>
        </div>
      </section>
      <section className="container-x py-12 sm:py-16">
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ i: I, t, b }, k) => (
            <li key={t} data-reveal style={{ "--i": k } as React.CSSProperties} className="card p-6">
              <span className="grid size-11 place-items-center rounded-xl bg-blue-50 text-blue"><I size={20} /></span>
              <h2 className="mt-4 text-xl font-extrabold">{k + 1}. {t}</h2>
              <p className="mt-2 text-sm text-muted">{b}</p>
            </li>
          ))}
        </ol>
        <div className="prose-kth mx-auto mt-12">
          <h2>The small print</h2>
          <ul>
            <li>Purchase points are added when your order is delivered or collected. Cancelled or refunded orders don&apos;t earn points, and any points you used are returned.</li>
            {s.maxEarnPerOrder > 0 && <li>One order can earn up to {s.maxEarnPerOrder.toLocaleString()} points ({n(s.maxEarnPerOrder)}).</li>}
            <li>You can spend points once you have {s.minRedeemPoints} ({n(s.minRedeemPoints)}). Points can pay up to {s.maxRedeemPercent}% of an order{s.maxRedeemNaira ? `, up to ${formatNaira(s.maxRedeemNaira)} per order` : ""}.</li>
            <li>Referral rewards are for new customers{s.referralMinOrder ? ` whose first order is ${formatNaira(s.referralMinOrder)} or more` : ""}. One account per person; self-referrals don&apos;t count.</li>
            <li>Review points are for verified buyers once the review is approved. Please only post photos you took yourself.</li>
            <li>Points have no cash value and can&apos;t be exchanged for money. King&apos;s Tech Haven may update these rules; your earned points stay yours.</li>
          </ul>
        </div>
      </section>
    </>
  );
}
