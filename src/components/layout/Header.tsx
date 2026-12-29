"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ChevronDown, GitCompareArrows, Heart, Menu, MessageCircle, Phone, Search, ShoppingBag, Truck, User, X } from "lucide-react";
import { Logo } from "./Logo";
import { SearchBox } from "./SearchBox";
import { ThemeToggle } from "./ThemeToggle";
import { useStore } from "../store/StoreProvider";

export type NavCategory = { name: string; slug: string; children: { name: string; slug: string }[] };

const NAV = [
  { href: "/shop", label: "Shop all" },
  { href: "/category/laptops", label: "Laptops" },
  { href: "/category/smartphones", label: "Smartphones" },
  { href: "/category/tablets", label: "Tablets" },
  { href: "/category/gaming", label: "Gaming" },
  { href: "/category/accessories", label: "Accessories", mega: true },
  { href: "/shop?sale=1", label: "Deals" },
  { href: "/services", label: "Services" },
  { href: "/compare", label: "Compare" },
  { href: "/contact", label: "Support" },
];

export function Header({ tagline, announcement, phone, whatsapp, categories }: { tagline: string; announcement: string; phone: string; whatsapp: string; categories: NavCategory[] }) {
  const { cartCount, wishlist, compare, user, setCartOpen, ready } = useStore();
  const [menu, setMenu] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const pathname = usePathname();
  useEffect(() => { setMenu(false); setMobileSearch(false); }, [pathname]);
  useEffect(() => { document.body.style.overflow = menu ? "hidden" : ""; }, [menu]);
  const accessories = categories.find((c) => c.slug === "accessories");
  const nav = NAV.filter((n) => !n.mega || accessories); // no menu entry while the department is empty

  const Badge = ({ n }: { n: number }) => (ready && n > 0 ? <span className="absolute -top-1 -right-1 grid min-w-[18px] place-items-center rounded-full bg-violet px-1 text-[10px] leading-[18px] font-bold text-white">{n > 99 ? "99+" : n}</span> : null);

  return (
    <>
      <a href="#main" className="sr-only z-[80] rounded bg-blue px-3 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
      {/* Top bar */}
      <div className="kth-keep bg-navy text-white">
        <div className="container-x flex h-9 items-center justify-between gap-4 text-[11.5px]">
          <p className="flex min-w-0 items-center gap-2 truncate text-white/85"><Truck size={14} className="shrink-0 text-sky-300" /><span className="truncate">{announcement}</span></p>
          <div className="hidden shrink-0 items-center gap-5 md:flex">
            <a href={`tel:${phone}`} className="flex items-center gap-1.5 text-white/85 hover:text-white"><Phone size={13} /> {phone}</a>
            <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener" className="flex items-center gap-1.5 text-white/85 hover:text-white"><MessageCircle size={13} /> WhatsApp</a>
            <Link href="/track-order" className="text-white/85 hover:text-white">Track order</Link>
          </div>
        </div>
      </div>

      <header className="kth-header sticky top-0 z-40 border-b border-line/70 bg-white/90 backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-white/75">
        <div className="container-x flex h-16 items-center gap-3 lg:h-[76px] lg:gap-8">
          <button className="-ml-2 grid size-10 place-items-center rounded-full text-navy hover:bg-cloud lg:hidden" aria-label="Open menu" onClick={() => setMenu(true)}><Menu size={22} /></button>
          <Logo tagline={tagline} />
          <div className="mx-auto hidden w-full max-w-xl lg:block">
            <Suspense><SearchBox /></Suspense>
          </div>
          <nav className="ml-auto flex items-center gap-0.5 sm:gap-1" aria-label="Account and cart">
            <ThemeToggle />
            <button onClick={() => setMobileSearch((v) => !v)} className="grid size-10 place-items-center rounded-full text-navy hover:bg-cloud lg:hidden" aria-label="Search"><Search size={20} /></button>
            <Link href="/compare" className="relative hidden size-10 place-items-center rounded-full text-navy hover:bg-cloud sm:grid" aria-label="Compare products"><GitCompareArrows size={20} /><Badge n={compare.length} /></Link>
            <Link href="/wishlist" className="relative hidden size-10 place-items-center rounded-full text-navy hover:bg-cloud sm:grid" aria-label="Wishlist"><Heart size={20} /><Badge n={wishlist.length} /></Link>
            <Link href={user ? (user.role === "CUSTOMER" ? "/account" : "/admin") : "/login"} className="hidden items-center gap-2 rounded-full px-2 py-1.5 text-navy hover:bg-cloud sm:flex" aria-label="Account">
              <span className="grid size-8 place-items-center rounded-full bg-blue-50 text-blue"><User size={17} /></span>
              <span className="hidden text-left text-[11px] leading-tight xl:block"><span className="block text-muted">{user ? "Hello," : "Sign in"}</span><span className="font-semibold">{user ? user.firstName : "My account"}</span></span>
            </Link>
            <button onClick={() => setCartOpen(true)} className="relative grid size-10 place-items-center rounded-full text-navy hover:bg-cloud" aria-label={`Cart, ${cartCount} items`}><ShoppingBag size={21} /><Badge n={cartCount} /></button>
          </nav>
        </div>
        {mobileSearch && <div className="container-x pb-3 lg:hidden"><Suspense><SearchBox autoFocus onDone={() => setMobileSearch(false)} /></Suspense></div>}

        <nav className="hidden border-t border-line lg:block" aria-label="Main">
          <ul className="container-x flex h-12 items-center gap-1">
            {nav.map((n) => {
              const active = n.href === pathname || (n.href !== "/shop" && pathname.startsWith(n.href.split("?")[0]) && !n.href.includes("?"));
              return (
                <li key={n.href} className="group relative">
                  <Link href={n.href} className={`relative flex items-center gap-1 rounded-full px-3.5 py-2 font-display text-[12px] font-bold tracking-wide uppercase transition ${active ? "text-blue" : "text-navy hover:text-blue"} ${n.label === "Deals" ? "text-violet" : ""}`}>
                    {n.label === "Deals" && <span className="relative mr-0.5 flex size-1.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-violet opacity-75" /><span className="relative inline-flex size-1.5 rounded-full bg-violet" /></span>}
                    {n.label}{n.mega && <ChevronDown size={13} className="transition group-hover:rotate-180" />}
                    {!active && <span className="absolute inset-x-3.5 bottom-1 h-0.5 origin-left scale-x-0 rounded-full bg-gradient-to-r from-blue to-violet transition-transform duration-300 group-hover:scale-x-100" />}
                  </Link>
                  {active && <span className="absolute inset-x-3.5 -bottom-[5px] h-0.5 rounded-full bg-blue" />}
                  {n.mega && accessories && (
                    <div className="invisible absolute top-full left-0 z-50 w-64 translate-y-1 rounded-2xl border border-line bg-white p-2 opacity-0 shadow-2xl transition group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                      {accessories.children.map((c) => <Link key={c.slug} href={`/category/${c.slug}`} className="block rounded-xl px-3 py-2 text-sm text-ink hover:bg-cloud hover:text-blue">{c.name}</Link>)}
                      <Link href="/category/accessories" className="mt-1 block rounded-xl px-3 py-2 text-xs font-bold text-blue hover:bg-cloud">All accessories →</Link>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </header>

      {/* Mobile drawer */}
      {menu && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-navy/40 backdrop-blur-sm" onClick={() => setMenu(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm animate-[kth-drawer_.45s_var(--ease-out-expo)_both] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <Logo compact />
              <button onClick={() => setMenu(false)} aria-label="Close menu" className="grid size-10 place-items-center rounded-full hover:bg-cloud"><X size={20} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              <ul className="space-y-0.5">
                {nav.map((n) => <li key={n.href}><Link href={n.href} className="block rounded-xl px-3 py-3 font-display text-[13px] font-bold tracking-wide text-navy uppercase hover:bg-cloud">{n.label}</Link></li>)}
                {accessories?.children.map((c) => <li key={c.slug}><Link href={`/category/${c.slug}`} className="block rounded-xl px-6 py-2 text-sm text-muted hover:bg-cloud">{c.name}</Link></li>)}
              </ul>
              <div className="my-3 h-px bg-line" />
              <ul className="space-y-0.5 text-sm">
                <li><Link href={user ? "/account" : "/login"} className="block rounded-xl px-3 py-2.5 hover:bg-cloud">{user ? "My account" : "Sign in / Register"}</Link></li>
                <li><Link href="/track-order" className="block rounded-xl px-3 py-2.5 hover:bg-cloud">Track order</Link></li>
                <li><Link href="/wishlist" className="block rounded-xl px-3 py-2.5 hover:bg-cloud">Wishlist</Link></li>
                <li><Link href="/faq" className="block rounded-xl px-3 py-2.5 hover:bg-cloud">FAQs</Link></li>
                <li><Link href="/about" className="block rounded-xl px-3 py-2.5 hover:bg-cloud">About us</Link></li>
              </ul>
            </div>
            <div className="border-t border-line p-4">
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener" className="btn-primary w-full"><MessageCircle size={16} /> Chat on WhatsApp</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
