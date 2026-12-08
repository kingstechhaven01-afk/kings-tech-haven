import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { AdminTitle } from "@/components/admin/ui";
import { CustomerTable } from "./CustomerTable";

export const metadata = { title: "Customers" };

export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = (await searchParams).q?.trim();
  const me = (await getCurrentUser())!;
  const users = await db.user.findMany({
    where: q ? { OR: [{ email: { contains: q.toLowerCase() } }, { firstName: { contains: q } }, { lastName: { contains: q } }, { phone: { contains: q } }] } : {},
    select: { id: true, email: true, firstName: true, lastName: true, phone: true, role: true, isActive: true, createdAt: true, _count: { select: { orders: true } }, orders: { where: { paymentStatus: "PAID" }, select: { total: true } } },
    orderBy: { createdAt: "desc" },
    take: 300,
  });
  return (
    <>
      <AdminTitle title="Customers" subtitle={`${users.length} account(s)`} />
      <form className="mb-4 flex gap-2"><input name="q" defaultValue={q} placeholder="Search name, email or phone" className="input h-10 max-w-xs" /><button className="btn-dark h-10">Search</button></form>
      <CustomerTable meId={me.id} isAdmin={me.role === "ADMIN"} users={users.map((u) => ({ ...u, createdAt: u.createdAt.toISOString(), orders: u._count.orders, spent: u.orders.reduce((s, o) => s + o.total, 0) }))} />
    </>
  );
}
