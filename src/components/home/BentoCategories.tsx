import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type Cat = { id: string; name: string; slug: string; image: string | null; count: number };

const TONES = [
  "from-[#eef1ff] to-[#f8f5ff]",
  "from-[#f1f4ff] to-white",
  "from-[#f6f0ff] to-white",
  "from-[#ecf8ff] to-white",
  "from-[#f3f4f8] to-white",
  "from-[#eef1ff] to-white",
];

/** Asymmetric bento grid. First tile is the hero tile; every tile has a pointer spotlight and gradient border. */
export function BentoCategories({ categories }: { categories: Cat[] }) {
  const cats = categories.slice(0, 6);
  if (!cats.length) return null;
  return (
    <section className="container-x py-12 sm:py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div data-reveal>
          <p className="eyebrow mb-2">Find your fit</p>
          <h2 className="h-display text-4xl sm:text-5xl">Shop by category</h2>
        </div>
        <Link href="/shop" data-reveal className="group flex items-center gap-1.5 text-sm font-bold text-blue">Browse everything <ArrowUpRight size={16} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></Link>
      </div>
      <div className="grid auto-rows-[170px] grid-cols-2 gap-3 sm:auto-rows-[210px] sm:gap-4 lg:grid-cols-4">
        {cats.map((c, i) => {
          const big = i === 0;
          const wide = cats.length === 6 && i === 5;
          return (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              data-reveal="zoom"
              data-spotlight
              style={{ "--i": i } as React.CSSProperties}
              className={`kth-keep kth-glow-border group relative overflow-hidden rounded-[28px] border border-line bg-gradient-to-br ${TONES[i % TONES.length]} p-5 transition-shadow duration-500 hover:shadow-[var(--shadow-glow)] sm:p-6 ${big ? "col-span-2 row-span-2" : ""} ${wide ? "col-span-2 lg:col-span-4" : ""}`}
            >
              <div className="relative z-10">
                <h3 className={`font-display font-extrabold tracking-tight text-navy ${big ? "text-3xl sm:text-4xl" : "text-lg sm:text-xl"}`}>{c.name}</h3>
                <p className="mt-0.5 text-xs text-muted">{c.count} products</p>
              </div>
              <span className="absolute right-4 bottom-4 z-10 grid size-10 place-items-center rounded-full bg-navy text-white opacity-0 transition duration-500 group-hover:opacity-100 max-sm:opacity-100 sm:translate-y-2 sm:group-hover:translate-y-0"><ArrowUpRight size={18} /></span>
              <div className={`absolute ${big ? "inset-x-[8%] top-[22%] bottom-[2%]" : wide ? "top-[8%] right-[4%] bottom-[4%] w-[40%]" : "top-[34%] right-[-6%] bottom-[-8%] left-[22%]"} transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.08] group-hover:-rotate-2`}>
                <Image src={c.image ?? "/products/laptop-silver.svg"} alt="" fill sizes={big ? "(max-width: 1024px) 90vw, 45vw" : "(max-width: 1024px) 45vw, 22vw"} className="kth-photo object-contain" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
