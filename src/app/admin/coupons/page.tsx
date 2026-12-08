import { db } from "@/lib/db";
import { AdminTitle } from "@/components/admin/ui";
import { CouponsManager } from "./CouponsManager";

export const metadata = { title: "Discounts" };

export default async function Coupons() {
  const coupons = await db.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <AdminTitle title="Discounts & promo codes" subtitle="Create codes customers enter at checkout. For product sales, set an 'Old price' on the product instead." />
      <CouponsManager rows={coupons.map((c) => ({ ...c, description: c.description ?? "", startsAt: c.startsAt?.toISOString() ?? "", endsAt: c.endsAt?.toISOString() ?? "", createdAt: c.createdAt.toISOString() }))} />
    </>
  );
}
