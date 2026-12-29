import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { Listing } from "@/components/listing/Listing";
import { PageHeader } from "@/components/ui/PageHeader";

async function getCategory(slug: string) {
  return db.category.findFirst({ where: { slug, isActive: true }, include: { parent: true, children: { where: { isActive: true }, orderBy: { sortOrder: "asc" } } } });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await getCategory((await params).slug);
  return c ? { title: `${c.name} prices in Nigeria`, description: `${c.name} with prices in Naira from King's Tech Haven, Benin City. Pay on delivery in Edo, pay at pickup, or get it delivered anywhere in Nigeria.`, alternates: { canonical: `/category/${c.slug}` } } : {};
}

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { slug } = await params;
  const c = await getCategory(slug);
  if (!c) notFound();
  const sp = await searchParams;
  const crumbs = [{ label: "Shop", href: "/shop" }, ...(c.parent ? [{ label: c.parent.name, href: `/category/${c.parent.slug}` }] : []), { label: c.name }];
  return (
    <>
      <PageHeader title={c.name} crumbs={crumbs} intro={c.description}>
        {c.children.length > 0 && (
          <div className="scrollbar-none mt-5 flex gap-2 overflow-x-auto">
            {c.children.map((k) => <Link key={k.id} href={`/category/${k.slug}`} className="shrink-0 rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold text-navy hover:border-blue hover:text-blue">{k.name}</Link>)}
          </div>
        )}
      </PageHeader>
      <Suspense><Listing searchParams={sp} category={slug} basePath={`/category/${slug}`} /></Suspense>
    </>
  );
}
