import { db } from "@/lib/db";
import { ok, route } from "@/lib/api";

export const GET = route(async (req) => {
  const q = new URL(req.url).searchParams.get("q")?.trim();
  const users = await db.user.findMany({
    where: q ? { OR: [{ email: { contains: q.toLowerCase() } }, { firstName: { contains: q } }, { lastName: { contains: q } }, { phone: { contains: q } }] } : {},
    select: { id: true, email: true, firstName: true, lastName: true, phone: true, role: true, isActive: true, createdAt: true, _count: { select: { orders: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return ok(users);
}, { auth: "staff" });
