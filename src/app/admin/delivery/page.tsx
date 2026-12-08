import { db } from "@/lib/db";
import { AdminTitle } from "@/components/admin/ui";
import { ZonesManager } from "./ZonesManager";

export const metadata = { title: "Delivery fees" };

export default async function Delivery() {
  const zones = await db.deliveryZone.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <AdminTitle title="Delivery fees by location" subtitle="The checkout picks the first matching zone: a zone with matching city words wins, then the state, then a '*' catch-all for the rest of Nigeria." />
      <ZonesManager rows={zones.map((z) => ({ ...z, cityMatch: z.cityMatch ?? "" }))} />
    </>
  );
}
