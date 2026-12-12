import { db } from "@/lib/db";
import { ok, route } from "@/lib/api";
import { getLoyaltySettings, saveLoyaltySettings } from "@/lib/services/loyalty";

/** Programme settings + headline numbers for Admin → Rewards. */
export const GET = route(async () => {
  const s = await getLoyaltySettings();
  const [outstanding, members, referrals, rewarded] = await Promise.all([
    db.loyaltyAccount.aggregate({ _sum: { balance: true, lifetimeEarned: true } }),
    db.loyaltyAccount.count(),
    db.referral.count(),
    db.referral.count({ where: { status: "REWARDED" } }),
  ]);
  return ok({
    settings: s,
    stats: { members, pointsOutstanding: outstanding._sum.balance ?? 0, nairaOutstanding: (outstanding._sum.balance ?? 0) * s.pointValueNaira, lifetimeEarned: outstanding._sum.lifetimeEarned ?? 0, referrals, referralsRewarded: rewarded },
  });
}, { auth: "staff" });

export const PUT = route(async (req) => ok(await saveLoyaltySettings(await req.json())), { auth: "admin" });
