import { db } from "@/lib/db";
import { SITE } from "@/lib/site";

/**
 * Product feed (CSV) for Facebook / Instagram Shops (Commerce Manager → Catalogue → Data sources →
 * Scheduled feed) and Google Merchant Center: free product listings and ads later. Public data only.
 */
export const dynamic = "force-dynamic";

const cell = (v: string) => `"${v.replace(/"/g, '""').replace(/\s+/g, " ").trim()}"`;
const abs = (u: string) => (u.startsWith("http") ? u : `${SITE.url}${u}`);

export async function GET() {
  const products = await db.product.findMany({
    where: { status: "ACTIVE", price: { gt: 0 } },
    include: { brand: true, category: true, images: { orderBy: { sortOrder: "asc" }, take: 1 } },
    orderBy: { name: "asc" },
  });
  const head = ["id", "title", "description", "availability", "condition", "price", "link", "image_link", "brand", "product_type"];
  const rows = products.map((p) =>
    [
      p.sku,
      p.name,
      p.shortDescription || p.description || p.name,
      p.stock > 0 ? "in stock" : "out of stock",
      p.condition === "NEW" ? "new" : p.condition === "REFURBISHED" ? "refurbished" : "used",
      `${p.price} NGN`,
      `${SITE.url}/product/${p.slug}`,
      p.images[0] ? abs(p.images[0].url) : "",
      p.brand?.name ?? "King's Tech Haven",
      p.category.name,
    ]
      .map((v) => cell(String(v)))
      .join(","),
  );
  return new Response([head.join(","), ...rows].join("\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "public, max-age=600" },
  });
}
