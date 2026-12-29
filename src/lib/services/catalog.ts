import type { Prisma } from "@prisma/client";
import { db } from "../db";

const isPostgres = (process.env.DATABASE_URL ?? "").startsWith("postgres");
const textMatch = (value: string) =>
  (isPostgres ? { contains: value, mode: "insensitive" } : { contains: value }) as Prisma.StringFilter;

export const productCardSelect = {
  id: true,
  name: true,
  slug: true,
  price: true,
  compareAtPrice: true,
  stock: true,
  condition: true,
  ratingAvg: true,
  ratingCount: true,
  isBestSeller: true,
  isNewArrival: true,
  processor: true,
  ramGb: true,
  storageGb: true,
  screenInches: true,
  brand: { select: { name: true, slug: true } },
  category: { select: { name: true, slug: true, parent: { select: { slug: true } } } },
  images: { select: { url: true, alt: true }, orderBy: { sortOrder: "asc" }, take: 2 },
} satisfies Prisma.ProductSelect;

export type ProductCard = Prisma.ProductGetPayload<{ select: typeof productCardSelect }>;

export type ProductQuery = {
  q?: string;
  category?: string;
  brands?: string[];
  processors?: string[];
  ram?: number[];
  storage?: number[];
  conditions?: string[];
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  onSale?: boolean;
  ids?: string[];
  sort?: string;
  page?: number;
  pageSize?: number;
};

const list = (v: string | string[] | undefined | null) =>
  (Array.isArray(v) ? v : v ? v.split(",") : []).map((s) => s.trim()).filter(Boolean);

/** Turns URL search params (website) or query string (mobile) into a ProductQuery. */
export function parseProductQuery(sp: URLSearchParams | Record<string, string | string[] | undefined>): ProductQuery {
  const get = (k: string) => {
    if (sp instanceof URLSearchParams) return sp.getAll(k).join(",") || undefined;
    const v = sp[k];
    return Array.isArray(v) ? v.join(",") : v;
  };
  const num = (k: string) => {
    const n = Number(get(k));
    return Number.isFinite(n) && n > 0 ? n : undefined;
  };
  return {
    q: get("q")?.slice(0, 100),
    category: get("category"),
    brands: list(get("brand")),
    processors: list(get("processor")),
    ram: list(get("ram")).map(Number).filter(Number.isFinite),
    storage: list(get("storage")).map(Number).filter(Number.isFinite),
    conditions: list(get("condition")),
    minPrice: num("min"),
    maxPrice: num("max"),
    inStock: get("stock") === "1",
    onSale: get("sale") === "1",
    ids: list(get("ids")).slice(0, 60),
    sort: get("sort") ?? "featured",
    page: Math.max(1, num("page") ?? 1),
    pageSize: Math.min(60, num("pageSize") ?? 24),
  };
}

function baseWhere(q: ProductQuery): Prisma.ProductWhereInput {
  const and: Prisma.ProductWhereInput[] = [{ status: "ACTIVE" }];
  if (q.category) and.push({ category: { OR: [{ slug: q.category }, { parent: { slug: q.category } }] } });
  if (q.q) {
    for (const term of q.q.split(/\s+/).filter(Boolean).slice(0, 6)) {
      and.push({
        OR: [
          { name: textMatch(term) },
          { sku: textMatch(term) },
          { shortDescription: textMatch(term) },
          { processor: textMatch(term) },
          { brand: { name: textMatch(term) } },
          { category: { name: textMatch(term) } },
        ],
      });
    }
  }
  return { AND: and };
}

function filteredWhere(q: ProductQuery): Prisma.ProductWhereInput {
  const and: Prisma.ProductWhereInput[] = [baseWhere(q)];
  if (q.brands?.length) and.push({ brand: { slug: { in: q.brands } } });
  if (q.processors?.length) and.push({ processor: { in: q.processors } });
  if (q.ram?.length) and.push({ ramGb: { in: q.ram } });
  if (q.storage?.length) and.push({ storageGb: { in: q.storage } });
  if (q.conditions?.length) and.push({ condition: { in: q.conditions } });
  if (q.minPrice || q.maxPrice) and.push({ price: { gte: q.minPrice ?? 0, lte: q.maxPrice ?? 1_000_000_000 } });
  if (q.inStock) and.push({ stock: { gt: 0 } });
  if (q.onSale) and.push({ compareAtPrice: { not: null } });
  if (q.ids?.length) and.push({ id: { in: q.ids } });
  if (q.sort === "price-asc") and.push({ price: { gt: 0 } }); // "Request current price" items have price 0
  return { AND: and };
}

function orderBy(sort?: string): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "newest":
      return [{ createdAt: "desc" }];
    case "price-asc":
      return [{ price: "asc" }, { id: "asc" }];
    case "price-desc":
      return [{ price: "desc" }];
    case "rating":
      return [{ ratingAvg: "desc" }, { ratingCount: "desc" }];
    case "popular":
      return [{ soldCount: "desc" }];
    default:
      // Products waiting for a price check have stock 0, so they come last.
      return [{ isFeatured: "desc" }, { isBestSeller: "desc" }, { soldCount: "desc" }, { stock: "desc" }, { id: "asc" }];
  }
}

export async function listProducts(q: ProductQuery) {
  const where = filteredWhere(q);
  const page = q.page ?? 1;
  const pageSize = q.pageSize ?? 24;
  const [items, total] = await Promise.all([
    db.product.findMany({ where, orderBy: orderBy(q.sort), select: productCardSelect, skip: (page - 1) * pageSize, take: pageSize }),
    db.product.count({ where }),
  ]);
  return { items, total, page, pageSize, pages: Math.max(1, Math.ceil(total / pageSize)) };
}

/** Filter options with counts, computed for the current category/search. */
export async function getFacets(q: ProductQuery) {
  const where = baseWhere(q);
  const [brandRows, procRows, ramRows, storageRows, condRows, price] = await Promise.all([
    db.product.groupBy({ by: ["brandId"], where, _count: true }),
    db.product.groupBy({ by: ["processor"], where: { AND: [where, { processor: { not: null } }] }, _count: true }),
    db.product.groupBy({ by: ["ramGb"], where: { AND: [where, { ramGb: { not: null } }] }, _count: true }),
    db.product.groupBy({ by: ["storageGb"], where: { AND: [where, { storageGb: { not: null } }] }, _count: true }),
    db.product.groupBy({ by: ["condition"], where, _count: true }),
    db.product.aggregate({ where: { AND: [where, { price: { gt: 0 } }] }, _min: { price: true }, _max: { price: true } }),
  ]);
  const brands = await db.brand.findMany({
    where: { id: { in: brandRows.map((b) => b.brandId).filter((x): x is string => !!x) } },
    select: { id: true, name: true, slug: true },
  });
  return {
    brands: brands
      .map((b) => ({ value: b.slug, label: b.name, count: brandRows.find((r) => r.brandId === b.id)?._count ?? 0 }))
      .sort((a, b) => a.label.localeCompare(b.label)),
    processors: procRows.map((r) => ({ value: r.processor!, label: r.processor!, count: r._count })).sort((a, b) => a.label.localeCompare(b.label)),
    ram: ramRows.map((r) => ({ value: String(r.ramGb), label: `${r.ramGb}GB`, count: r._count })).sort((a, b) => +a.value - +b.value),
    storage: storageRows
      .map((r) => ({ value: String(r.storageGb), label: r.storageGb! >= 1024 ? `${r.storageGb! / 1024}TB` : `${r.storageGb}GB`, count: r._count }))
      .sort((a, b) => +a.value - +b.value),
    conditions: condRows.map((r) => ({ value: r.condition, label: r.condition, count: r._count })),
    price: { min: price._min.price ?? 0, max: price._max.price ?? 0 },
  };
}

export async function getProductBySlug(slug: string) {
  return db.product.findFirst({
    where: { slug, status: "ACTIVE" },
    include: {
      brand: true,
      category: { include: { parent: true } },
      images: { orderBy: { sortOrder: "asc" } },
      reviews: { where: { isVisible: true }, orderBy: { createdAt: "desc" }, take: 20 },
    },
  });
}

export async function getRelatedProducts(p: { id: string; categoryId: string; brandId: string | null; price: number }, take = 8) {
  const rows = await db.product.findMany({
    where: { status: "ACTIVE", price: { gt: 0 }, stock: { gt: 0 }, id: { not: p.id }, categoryId: p.categoryId },
    select: productCardSelect,
    take: 600,
  });
  return rows
    .sort((a, b) => Math.abs(a.price - p.price) - Math.abs(b.price - p.price))
    .slice(0, take);
}

export async function getProductsBySlugs(slugs: string[]) {
  const rows = await db.product.findMany({
    where: { slug: { in: slugs.slice(0, 4) }, status: "ACTIVE" },
    include: { brand: true, category: true, images: { orderBy: { sortOrder: "asc" }, take: 1 } },
  });
  return slugs.map((s) => rows.find((r) => r.slug === s)).filter((r): r is NonNullable<typeof r> => !!r);
}

export async function getHomeData() {
  const [bestSellers, featured, newArrivals, deals, categories, brands] = await Promise.all([
    db.product.findMany({ where: { status: "ACTIVE", isBestSeller: true }, select: productCardSelect, orderBy: { soldCount: "desc" }, take: 10 }),
    db.product.findMany({ where: { status: "ACTIVE", isFeatured: true, stock: { gt: 0 }, price: { gt: 0 } }, select: productCardSelect, orderBy: [{ soldCount: "desc" }, { sku: "asc" }], take: 12 }),
    db.product.findMany({ where: { status: "ACTIVE", isNewArrival: true }, select: productCardSelect, orderBy: { createdAt: "desc" }, take: 10 }),
    db.product.findMany({ where: { status: "ACTIVE", compareAtPrice: { not: null } }, select: productCardSelect, take: 10 }),
    getCategories(),
    db.brand.findMany({ where: { products: { some: { status: "ACTIVE" } } }, orderBy: { name: "asc" } }),
  ]);
  return { bestSellers, featured, newArrivals, deals, categories, brands };
}

export async function getCategories() {
  const rows = await db.category.findMany({
    where: { isActive: true, parentId: null },
    orderBy: { sortOrder: "asc" },
    include: { children: { where: { isActive: true }, orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: { where: { status: "ACTIVE" } } } } } }, _count: { select: { products: { where: { status: "ACTIVE" } } } } },
  });
  // Departments with nothing to sell are hidden until products are added.
  return rows.map((c) => ({ ...c, children: c.children.filter((k) => k._count.products > 0) })).filter((c) => c._count.products + c.children.length > 0);
}

export async function searchSuggestions(q: string) {
  if (!q || q.length < 2) return [];
  return db.product.findMany({
    where: baseWhere({ q }),
    select: { name: true, slug: true, price: true, images: { select: { url: true }, take: 1, orderBy: { sortOrder: "asc" } } },
    orderBy: { soldCount: "desc" },
    take: 6,
  });
}
