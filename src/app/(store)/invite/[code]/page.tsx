import Link from "next/link";
import { Crown, Gift, ShieldCheck, Truck } from "lucide-react";
import { findReferrer, getLoyaltySettings } from "@/lib/services/loyalty";
import { getCurrentUser } from "@/lib/auth";
import { formatNaira } from "@/lib/format";

export const metadata = { title: "You're invited", robots: { index: false } };

export default async function InvitePage({ params }: { params: Promise<{ code: string }> }) {
  const code = (await params).code.toUpperCase();
  const [s, ref, user] = await Promise.all([getLoyaltySettings(), findReferrer(code), getCurrentUser()]);
  const on = s.enabled && s.referralEnabled && !!ref;
  const gift = formatNaira(s.friendReward * s.pointValueNaira);
  return (
    <section className="container-x py-10 sm:py-16">
      <div className="kth-keep relative isolate mx-auto max-w-3xl overflow-hidden rounded-[32px] bg-navy px-6 py-12 text-center text-white sm:px-12 sm:py-16">
        <div className="kth-aurora opacity-50" />
        <div className="relative z-10">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-blue to-violet shadow-[0_20px_40px_-12px_rgb(114_0_255/.6)]"><Gift size={30} /></span>
          {on ? (
            <>
              <p className="mt-6 font-display text-[11px] font-bold tracking-[0.25em] text-[#6ee0ff] uppercase">{ref!.user.firstName} invited you</p>
              <h1 className="h-display mt-3 text-4xl text-white sm:text-5xl">Get {gift} to spend on genuine tech</h1>
              <p className="mx-auto mt-4 max-w-xl text-white/75">Create your free King&apos;s Tech Haven account and we&apos;ll add <b className="text-white">{s.friendReward} King Points</b> ({gift}) to your wallet, plus a welcome bonus. Use them on your first order.</p>
              {user ? (
                <p className="mt-8 text-sm text-white/70">You&apos;re already signed in, so this invite is for new customers only. <Link href="/shop" className="font-semibold text-white underline">Keep shopping</Link></p>
              ) : (
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Link href={`/register?ref=${code}&next=/account/rewards`} className="btn btn-lg bg-white text-navy hover:bg-white">Claim my {gift}</Link>
                  <Link href="/shop" className="btn btn-lg glass text-white hover:bg-white/15">Browse first</Link>
                </div>
              )}
            </>
          ) : (
            <>
              <h1 className="h-display mt-6 text-4xl text-white">Welcome to King&apos;s Tech Haven</h1>
              <p className="mx-auto mt-4 max-w-xl text-white/75">This invite link isn&apos;t active, but you can still join and earn King Points on every purchase.</p>
              <div className="mt-8 flex justify-center gap-3"><Link href="/register" className="btn btn-lg bg-white text-navy hover:bg-white">Create account</Link></div>
            </>
          )}
        </div>
      </div>
      <ul className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
        {[{ i: ShieldCheck, t: "100% genuine, with warranty" }, { i: Truck, t: "Delivery across Nigeria" }, { i: Crown, t: "Earn points on every order" }].map(({ i: I, t }) => (
          <li key={t} className="card flex items-center gap-3 p-4 text-sm font-semibold text-navy"><I size={18} className="text-blue" />{t}</li>
        ))}
      </ul>
    </section>
  );
}
