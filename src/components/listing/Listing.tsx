import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { getFacets, listProducts, parseProductQuery } from "@/lib/services/catalog";
import { SORT_OPTIONS } from "@/lib/constants";
import { ProductGrid } from "../product/ProductCard";
import { ActiveFilters, Filters, MobileFilters, SortSelect } from "./Filters";
import { EmptyState } from "../ui/EmptyState";
import { getAds, getSponsoredProducts } from "@/lib/services/ads";
import { SponsoredProducts } from "../ads/SponsoredProducts";
import { SponsoredBanner } from "../ads/SponsoredBanner";

type SP = Record<string, string | string[] | undefined>;

export async function Listing({ searchParams, category, basePath }: { searchParams: SP; category?: string; basePath: string }) {
  const q = parseProductQuery({ ...searchParams, ...(category ? { category } : {}) });
  // Sponsored placements only on the first page of an unfiltered/sorted browse, never on search-like filtered views.
  const showAds = (q.page ?? 1) <= 1 && !searchParams.q;
  const [result, facets, sponsored, banners] = await Promise.all([
    listProducts(q),
    getFacets(q),
    showAds ? getSponsoredProducts({ category }).catch(() => []) : Promise.resolve([]),
    showAds && category ? getAds("CATEGORY_BANNER", { category }).catch(() => []) : Promise.resolve([]),
  ]);
  const active = ["brand", "processor", "ram", "storage", "condition", "min", "stock", "sale"].filter((k) => searchParams[k]).length;

  const pageHref = (n: number) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) if (v && k !== "page") p.set(k, Array.isArray(v) ? v.join(",") : v);
    if (n > 1) p.set("page", String(n));
    const s = p.toString();
    return `${basePath}${s ? `?${s}` : ""}`;
  };

  return (
    <div className="container-x grid gap-6 py-6 lg:grid-cols-[264px_1fr] lg:py-8">
      <Filters facets={facets} />
      <div className="min-w-0">
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-sm text-muted" aria-live="polite"><b className="text-navy">{result.total}</b> product{result.total === 1 ? "" : "s"}</p>
          <div className="flex items-center gap-2">
            <MobileFilters facets={facets} activeCount={active} />
            <SortSelect options={SORT_OPTIONS} />
          </div>
        </div>
        <ActiveFilters />
        {banners[0] && <div className="mb-6"><SponsoredBanner ad={banners[0]} size="slim" /></div>}
        <SponsoredProducts items={sponsored} />
        {result.items.length ? (
          <ProductGrid products={result.items} />
        ) : (
          <EmptyState icon={<PackageSearch size={28} />} title="No products match" body="Try removing a filter or searching for something else. You can also WhatsApp us; we can source most devices." cta={{ href: basePath, label: "Clear filters" }} />
        )}
        {result.pages > 1 && (
          <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="Pagination">
            {result.page > 1 && <Link href={pageHref(result.page - 1)} className="btn-outline h-10 px-4 text-sm">Back</Link>}
            {Array.from({ length: result.pages }, (_, i) => i + 1).filter((n) => n === 1 || n === result.pages || Math.abs(n - result.page) <= 1).map((n) => (
              <Link key={n} href={pageHref(n)} aria-current={n === result.page ? "page" : undefined} className={`grid size-10 place-items-center rounded-full text-sm font-semibold ${n === result.page ? "bg-navy text-white" : "border border-line text-navy hover:border-blue hover:text-blue"}`}>{n}</Link>
            ))}
            {result.page < result.pages && <Link href={pageHref(result.page + 1)} className="btn-dark h-10 px-4 text-sm">Next</Link>}
          </nav>
        )}
      </div>
    </div>
  );
}
