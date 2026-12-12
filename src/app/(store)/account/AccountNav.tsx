"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Crown, Heart, LayoutDashboard, LogOut, MapPin, Package, Shield, Smartphone, UserCog, Wrench } from "lucide-react";
import { api } from "@/lib/client";
import { useStore } from "@/components/store/StoreProvider";

export function AccountNav({ name, email, isStaff }: { name: string; email: string; isStaff: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { setUser } = useStore();
  const links = [
    { href: "/account", label: "Overview", icon: LayoutDashboard },
    { href: "/account/orders", label: "My orders", icon: Package },
    { href: "/account/bookings", label: "Service bookings", icon: Wrench },
    { href: "/account/rewards", label: "King Points", icon: Crown },
    { href: "/wishlist", label: "Wishlist", icon: Heart },
    { href: "/account/addresses", label: "Addresses", icon: MapPin },
    { href: "/account/profile", label: "Profile & password", icon: UserCog },
    { href: "/app", label: "App & notifications", icon: Smartphone },
    ...(isStaff ? [{ href: "/admin", label: "Admin dashboard", icon: Shield }] : []),
  ];
  return (
    <aside className="card h-fit p-3 lg:sticky lg:top-36">
      <div className="flex items-center gap-3 px-2 py-3">
        <span className="grid size-11 place-items-center rounded-full bg-gradient-to-br from-blue to-violet font-display font-extrabold text-white">{name.split(" ").map((n) => n[0]).join("").slice(0, 2)}</span>
        <span className="min-w-0"><span className="block truncate font-semibold text-navy">{name}</span><span className="block truncate text-xs text-muted">{email}</span></span>
      </div>
      <nav className="scrollbar-none mt-1 flex gap-1 overflow-x-auto lg:flex-col">
        {links.map(({ href, label, icon: Icon }) => {
          const active = href === "/account" ? pathname === href : pathname.startsWith(href);
          return <Link key={href} href={href} className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium ${active ? "bg-blue-50 text-blue" : "text-ink hover:bg-cloud"}`}><Icon size={17} /> {label}</Link>;
        })}
        <button onClick={async () => { await api("/auth/logout", { method: "POST" }); setUser(null); router.replace("/"); router.refresh(); }} className="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-muted hover:bg-cloud hover:text-danger"><LogOut size={17} /> Sign out</button>
      </nav>
    </aside>
  );
}
