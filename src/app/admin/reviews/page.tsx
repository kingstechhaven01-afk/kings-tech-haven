import Link from "next/link";
import { db } from "@/lib/db";
import { AdminTitle } from "@/components/admin/ui";
import { parseImages } from "@/lib/services/loyalty";
import { ReviewQueue } from "./ReviewQueue";

export const metadata = { title: "Reviews" };
export const dynamic = "force-dynamic";

const TABS = [
  { id: "PENDING", label: "Waiting for approval" },
  { id: "APPROVED", label: "Live" },
  { id: "REJECTED", label: "Hidden" },
] as const;

export default async function ReviewsAdmin({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const asked = (await searchParams).status;
  const status = TABS.some((t) => t.id === asked) ? asked! : "PENDING";
  const where = status === "APPROVED" ? { isVisible: true } : status === "PENDING" ? { status: "PENDING" } : { isVisible: false, status: { not: "PENDING" } };
  const [rows, counts] = await Promise.all([
    db.review.findMany({ where, orderBy: { createdAt: "desc" }, take: 100, include: { product: { select: { name: true, slug: true } }, user: { select: { email: true } } } }),
    Promise.all([db.review.count({ where: { status: "PENDING" } }), db.review.count({ where: { isVisible: true } }), db.review.count({ where: { isVisible: false, status: { not: "PENDING" } } })]),
  ]);
  const items = rows.map((r) => ({
    id: r.id, name: r.name, email: r.user?.email ?? null, rating: r.rating, title: r.title, body: r.body, images: parseImages(r.images),
    isVerifiedBuyer: r.isVerifiedBuyer, adminReply: r.adminReply, pointsAwarded: r.pointsAwarded, createdAt: r.createdAt.toISOString(),
    product: r.product, status: r.isVisible ? "APPROVED" : r.status === "PENDING" ? "PENDING" : "REJECTED",
  }));
  return (
    <>
      <AdminTitle title="Customer reviews" subtitle="Approve reviews before they go live. Verified buyers get King Points automatically when you approve." />
      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map((t, i) => (
          <Link key={t.id} href={`/admin/reviews?status=${t.id}`} className={`rounded-full px-4 py-2 text-sm font-semibold ${status === t.id ? "bg-navy text-white" : "border border-line bg-white text-navy hover:border-blue"}`}>
            {t.label} <span className={`ml-1 rounded-full px-1.5 text-xs ${status === t.id ? "bg-white/20" : i === 0 && counts[0] ? "bg-amber-100 text-amber-800" : "bg-cloud"}`}>{counts[i]}</span>
          </Link>
        ))}
      </div>
      <ReviewQueue items={items} />
    </>
  );
}
