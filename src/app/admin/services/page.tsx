import { AdminTitle } from "@/components/admin/ui";
import { listServices } from "@/lib/services/bookings";
import { db } from "@/lib/db";
import { ServicesManager } from "./ServicesManager";

export const metadata = { title: "Services" };
export const dynamic = "force-dynamic";

export default async function Services() {
  const services = await listServices({ includeInactive: true });
  const counts = await db.serviceBooking.groupBy({ by: ["serviceId"], _count: { _all: true } });
  const n = Object.fromEntries(counts.map((c) => [c.serviceId ?? "", c._count._all]));
  return (
    <>
      <AdminTitle title="Services" subtitle="Repairs, setup, installations and protection plans customers can book at /services. Starter prices are estimates: set your real prices." />
      <ServicesManager rows={services.map((s) => ({
        id: s.id, name: s.name, slug: s.slug, category: s.category, summary: s.summary, description: s.description ?? "", priceType: s.priceType, price: s.price ?? "",
        duration: s.duration ?? "", icon: s.icon ?? "wrench", image: s.image ?? "", depositAmount: s.depositAmount, isActive: s.isActive, isFeatured: s.isFeatured, sortOrder: s.sortOrder, bookings: n[s.id] ?? 0,
      }))} />
    </>
  );
}
