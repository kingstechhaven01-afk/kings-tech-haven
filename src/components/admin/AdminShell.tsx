"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, Crown, ExternalLink, FolderTree, Inbox, LogOut, Menu, Package, Settings, ShoppingCart, Star, Tags, TicketPercent, Truck, Users, X, PartyPopper, Wrench, CalendarCheck, Megaphone, BellRing } from "lucide-react";
import { api } from "@/lib/client";
import { useStore } from "../store/StoreProvider";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: BarChart3 },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/brands", label: "Brands", icon: Tags },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/admin/services", label: "Services", icon: Wrench },
  { href: "/admin/ads", label: "Sponsored ads", icon: Megaphone },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/rewards", label: "Rewards", icon: Crown },
  { href: "/admin/coupons", label: "Discounts", icon: TicketPercent },
  { href: "/admin/celebrations", label: "Celebrations", icon: PartyPopper },
  { href: "/admin/notifications", label: "App & notifications", icon: BellRing },
  { href: "/admin/delivery", label: "Delivery fees", icon: Truck },
  { href: "/admin/messages", label: "Messages", icon: Inbox },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ user, children }: { user: { name: string; role: string }; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { setUser } = useStore();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const nav = (
    <nav className="flex flex-1 flex-col gap-0.5 p-3">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white"}`}><Icon size={18} /> {label}</Link>;
      })}
      <div className="mt-auto space-y-0.5 border-t border-white/10 pt-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/65 hover:bg-white/5 hover:text-white"><ExternalLink size={18} /> View store</Link>
        <button onClick={async () => { await api("/auth/logout", { method: "POST" }); setUser(null); router.replace("/login"); router.refresh(); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/65 hover:bg-white/5 hover:text-white"><LogOut size={18} /> Sign out</button>
      </div>
    </nav>
  );
  const brand = (
    <Link href="/admin" className="flex items-center gap-2.5 px-5 py-5">
      <Image src="/brand/logo-mark.png" alt="" width={24} height={39} />
      <span className="leading-none"><span className="block font-display text-[15px] font-extrabold text-white">KING&apos;S</span><span className="font-display text-[9.5px] font-bold tracking-[0.18em] text-white/70">ADMIN</span></span>
    </Link>
  );
  return (
    <div className="min-h-screen bg-[#f4f6fc] lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col bg-navy lg:flex">{brand}{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col bg-navy">{brand}{nav}</aside>
        </div>
      )}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white/90 px-4 backdrop-blur sm:px-6">
          <button onClick={() => setOpen(!open)} className="grid size-9 place-items-center rounded-lg hover:bg-cloud lg:hidden" aria-label="Menu">{open ? <X size={20} /> : <Menu size={20} />}</button>
          <p className="hidden text-sm text-muted lg:block">King&apos;s Tech Haven · Store management</p>
          <p className="text-sm"><span className="font-semibold text-navy">{user.name}</span> <span className="chip ml-1">{user.role}</span></p>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
