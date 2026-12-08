"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GitCompareArrows, X } from "lucide-react";
import { useStore } from "./StoreProvider";

export function CompareBar() {
  const { compare, clearCompare, ready } = useStore();
  const pathname = usePathname();
  if (!ready || compare.length === 0 || pathname === "/compare" || pathname.startsWith("/admin") || pathname.startsWith("/checkout")) return null;
  return (
    <div className="fixed inset-x-0 bottom-20 z-30 flex justify-center px-4 md:bottom-6">
      <div className="flex animate-fade-up items-center gap-3 rounded-full bg-navy py-2 pr-2 pl-5 text-white shadow-2xl">
        <GitCompareArrows size={17} className="text-sky-300" />
        <span className="text-sm"><b>{compare.length}</b> of 4 selected to compare</span>
        <Link href="/compare" className="rounded-full bg-blue px-4 py-2 text-xs font-bold hover:bg-blue-600">Compare</Link>
        <button onClick={clearCompare} aria-label="Clear compare list" className="grid size-8 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"><X size={15} /></button>
      </div>
    </div>
  );
}
