import { ArrowRightLeft, BadgeCheck, Battery, Building2, Cctv, Laptop, MonitorCog, ShieldCheck, ShieldPlus, Smartphone, Sun, Wifi, Wrench, type LucideIcon } from "lucide-react";

/** Icon keys admins can pick for a service (Admin → Services → Icon). */
export const SERVICE_ICONS: Record<string, { icon: LucideIcon; label: string }> = {
  wrench: { icon: Wrench, label: "Wrench (general repair)" },
  laptop: { icon: Laptop, label: "Laptop" },
  smartphone: { icon: Smartphone, label: "Phone" },
  battery: { icon: Battery, label: "Battery" },
  "arrow-right-left": { icon: ArrowRightLeft, label: "Transfer" },
  "monitor-cog": { icon: MonitorCog, label: "Software" },
  "shield-check": { icon: ShieldCheck, label: "Security" },
  cctv: { icon: Cctv, label: "CCTV camera" },
  sun: { icon: Sun, label: "Solar" },
  wifi: { icon: Wifi, label: "Wi-Fi / network" },
  "shield-plus": { icon: ShieldPlus, label: "Protection" },
  "badge-check": { icon: BadgeCheck, label: "Warranty" },
  "building-2": { icon: Building2, label: "Business" },
};

export function ServiceIcon({ name, size = 22, className }: { name?: string | null; size?: number; className?: string }) {
  const I = SERVICE_ICONS[name ?? ""]?.icon ?? Wrench;
  return <I size={size} strokeWidth={1.7} className={className} />;
}
