import { db } from "../db";
import { ApiError } from "../api";
import { slugify } from "../format";
import type { z } from "zod";
import type { productSchema } from "../validation";

type ProductInput = z.infer<typeof productSchema>;

async function uniqueSlug(base: string, model: "product" | "category", excludeId?: string) {
  let slug = slugify(base) || "item";
  for (let n = 2; ; n++) {
    const hit =
      model === "product"
        ? await db.product.findFirst({ where: { slug, NOT: excludeId ? { id: excludeId } : undefined } })
        : await db.category.findFirst({ where: { slug, NOT: excludeId ? { id: excludeId } : undefined } });
    if (!hit) return slug;
    slug = `${slugify(base)}-${n}`;
  }
}

export async function saveProduct(input: ProductInput, id?: string) {
  const skuClash = await db.product.findFirst({ where: { sku: input.sku, NOT: id ? { id } : undefined } });
  if (skuClash) throw new ApiError(409, `SKU ${input.sku} is already used by "${skuClash.name}".`);
  const slug = await uniqueSlug(input.slug || input.name, "product", id);
  const { images, specs, ...rest } = input;
  const data = { ...rest, slug, specs: JSON.stringify(specs ?? {}) };
  return db.$transaction(async (tx) => {
    const product = id ? await tx.product.update({ where: { id }, data }) : await tx.product.create({ data });
    await tx.productImage.deleteMany({ where: { productId: product.id } });
    if (images.length)
      await tx.productImage.createMany({ data: images.map((im, i) => ({ productId: product.id, url: im.url, alt: im.alt || input.name, sortOrder: i })) });
    return product;
  });
}

export { uniqueSlug };

export async function getAnalytics(days = 30) {
  const since = new Date(Date.now() - days * 864e5);
  const prevSince = new Date(Date.now() - days * 2 * 864e5);
  const paidWhere = { paymentStatus: "PAID", status: { not: "CANCELLED" } };

  const [current, previous, ordersCount, pendingOrders, customers, newCustomers, lowStock, recentOrders, topItems, byStatus, paidOrders] = await Promise.all([
    db.order.aggregate({ where: { ...paidWhere, createdAt: { gte: since } }, _sum: { total: true }, _count: true }),
    db.order.aggregate({ where: { ...paidWhere, createdAt: { gte: prevSince, lt: since } }, _sum: { total: true }, _count: true }),
    db.order.count({ where: { createdAt: { gte: since } } }),
    db.order.count({ where: { status: { in: ["PENDING", "CONFIRMED", "PROCESSING"] } } }),
    db.user.count({ where: { role: "CUSTOMER" } }),
    db.user.count({ where: { role: "CUSTOMER", createdAt: { gte: since } } }),
    db.product.findMany({ where: { status: "ACTIVE", stock: { lte: 3 } }, select: { id: true, name: true, stock: true, sku: true }, orderBy: { stock: "asc" }, take: 8 }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8, select: { id: true, orderNumber: true, fullName: true, total: true, status: true, paymentStatus: true, createdAt: true } }),
    db.orderItem.groupBy({ by: ["name"], where: { order: { ...paidWhere, createdAt: { gte: since } } }, _sum: { quantity: true, unitPrice: true }, orderBy: { _sum: { quantity: "desc" } }, take: 6 }),
    db.order.groupBy({ by: ["status"], _count: true }),
    db.order.findMany({ where: { ...paidWhere, createdAt: { gte: since } }, select: { total: true, createdAt: true, paymentMethod: true } }),
  ]);

  const daily: { date: string; revenue: number; orders: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5);
    daily.push({ date: d.toISOString().slice(0, 10), revenue: 0, orders: 0 });
  }
  const byMethod: Record<string, number> = {};
  for (const o of paidOrders) {
    const key = o.createdAt.toISOString().slice(0, 10);
    const row = daily.find((r) => r.date === key);
    if (row) {
      row.revenue += o.total;
      row.orders += 1;
    }
    byMethod[o.paymentMethod] = (byMethod[o.paymentMethod] ?? 0) + o.total;
  }

  const revenue = current._sum.total ?? 0;
  const prevRevenue = previous._sum.total ?? 0;
  return {
    days,
    revenue,
    revenueChange: prevRevenue ? Math.round(((revenue - prevRevenue) / prevRevenue) * 100) : null,
    paidOrders: current._count,
    ordersCount,
    averageOrder: current._count ? Math.round(revenue / current._count) : 0,
    pendingOrders,
    customers,
    newCustomers,
    lowStock,
    recentOrders,
    topItems: topItems.map((t) => ({ name: t.name, quantity: t._sum.quantity ?? 0 })),
    byStatus: byStatus.map((s) => ({ status: s.status, count: s._count })),
    byMethod,
    daily,
  };
}
