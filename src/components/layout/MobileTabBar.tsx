"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, LayoutGrid, ShoppingBag, User } from "lucide-react";
import { useStore } from "../store/StoreProvider";

/** App-style bottom navigation on phones: the same pattern the future mobile app will use. */
export function MobileTabBar() {
  const pathname = usePathname();
  const { cartCount, wishlist, user, ready } = useStore();
  if (pathname.startsWith("/admin") || pathname.startsWith("/checkout")) return null;
  const tabs = [
    { href: "/", label: "Home", icon: Home, n: 0 },
    { href: "/shop", label: "Shop", icon: LayoutGrid, n: 0 },
    { href: "/wishlist", label: "Wishlist", icon: Heart, n: wishlist.length },
    { href: "/cart", label: "Cart", icon: ShoppingBag, n: cartCount },
    { href: user ? "/account" : "/login", label: "Account", icon: User, n: 0 },
  ];
  return (
    <>
      <div className="h-16 md:hidden" aria-hidden />
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" aria-label="Quick navigation">
        <ul className="grid grid-cols-5">
          {tabs.map(({ href, label, icon: Icon, n }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <li key={label}>
                <Link href={href} className={`relative flex h-16 flex-col items-center justify-center gap-1 text-[10.5px] font-semibold ${active ? "text-blue" : "text-muted"}`}>
                  <span className="relative">
                    <Icon size={21} strokeWidth={active ? 2.4 : 1.8} />
                    {ready && n > 0 && <span className="absolute -top-1.5 -right-2.5 grid min-w-[17px] place-items-center rounded-full bg-violet px-1 text-[9.5px] leading-[17px] font-bold text-white">{n}</span>}
                  </span>
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
