import { db } from "@/lib/db";
import { ok, route } from "@/lib/api";
import { parseImages } from "@/lib/services/loyalty";

/** Review moderation queue. ?status=PENDING|APPROVED|REJECTED (default PENDING) */
export const GET = route(async (req) => {
  const sp = new URL(req.url).searchParams;
  const status = ["PENDING", "APPROVED", "REJECTED"].includes(sp.get("status") ?? "") ? sp.get("status")! : "PENDING";
  const where = status === "APPROVED" ? { isVisible: true } : status === "PENDING" ? { status: "PENDING" } : { isVisible: false, status: { not: "PENDING" } };
  const [rows, counts] = await Promise.all([
    db.review.findMany({ where, orderBy: { createdAt: "desc" }, take: 100, include: { product: { select: { name: true, slug: true } }, user: { select: { email: true } } } }),
    db.review.count({ where: { status: "PENDING" } }),
  ]);
  return ok({ pending: counts, items: rows.map((r) => ({ ...r, images: parseImages(r.images) })) });
}, { auth: "staff" });
