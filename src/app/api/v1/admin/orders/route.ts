import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { ok, route } from "@/lib/api";

export const GET = route(async (req) => {
  const sp = new URL(req.url).searchParams;
  const q = sp.get("q")?.trim();
  const where: Prisma.OrderWhereInput = {
    ...(sp.get("status") ? { status: sp.get("status")! } : {}),
    ...(sp.get("payment") ? { paymentStatus: sp.get("payment")! } : {}),
    ...(q ? { OR: [{ orderNumber: { contains: q.toUpperCase() } }, { email: { contains: q.toLowerCase() } }, { fullName: { contains: q } }, { phone: { contains: q } }] } : {}),
  };
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const [items, total] = await Promise.all([
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, include: { _count: { select: { items: true } } }, skip: (page - 1) * 30, take: 30 }),
    db.order.count({ where }),
  ]);
  return ok({ items, total, page, pages: Math.max(1, Math.ceil(total / 30)) });
}, { auth: "staff" });
