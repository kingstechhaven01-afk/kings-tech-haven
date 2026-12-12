import Image from "next/image";
import { Bell, Gift, Package, Smartphone, WifiOff, Zap } from "lucide-react";
import { InstallButton } from "@/components/app/InstallButton";
import { NotificationsToggle } from "@/components/app/NotificationsToggle";

export const metadata = {
  title: "Get the app",
  description: "Install the free King's Tech Haven app on Android or iPhone: faster shopping, order updates, price-drop alerts and deals.",
};

const PERKS = [
  { i: Zap, t: "Opens in a tap", b: "Your KTH icon sits on your home screen and opens full screen, like any app." },
  { i: Package, t: "Order updates", b: "Know the moment your order is confirmed, on its way or ready for pickup." },
  { i: Bell, t: "Price-drop alerts", b: "Save items to your wishlist and we'll tell you when the price falls." },
  { i: Gift, t: "Deals & birthday treats", b: "Members-only offers, monthly surprises and a gift on your birthday." },
  { i: WifiOff, t: "Light on data", b: "Tiny download, no Play Store needed, and it keeps photos for faster browsing." },
  { i: Smartphone, t: "Same account", b: "Your cart, wishlist, King Points and orders are the same as on the website." },
];

export default function GetTheApp() {
  return (
    <>
      <section className="kth-keep relative isolate overflow-hidden bg-navy py-14 text-white sm:py-20">
        <div className="kth-aurora opacity-50" />
        <div className="container-x relative z-10 grid items-center gap-10 lg:grid-cols-[1.1fr_.9fr]">
          <div>
            <p className="font-display text-[11px] font-bold tracking-[0.3em] text-[#6ee0ff] uppercase">Free · Android & iPhone</p>
            <h1 className="h-display mt-3 max-w-2xl text-4xl text-white sm:text-6xl">King&apos;s Tech Haven, right on your home screen.</h1>
            <p className="mt-4 max-w-xl text-white/75">Install our app in seconds. No Play Store, no big download. Shop genuine gadgets, follow your orders and catch every deal.</p>
          </div>
          <div className="relative mx-auto">
            <div aria-hidden className="absolute inset-0 -z-10 rounded-full bg-gradient-to-br from-blue/50 to-violet/50 blur-3xl" />
            <div className="grid size-40 place-items-center rounded-[2.4rem] bg-white shadow-2xl ring-1 ring-white/20 sm:size-48">
              <Image src="/brand/logo-mark.png" alt="King's Tech Haven app icon" width={70} height={122} priority />
            </div>
            <p className="mt-4 text-center font-semibold text-white/85">King&apos;s Tech</p>
          </div>
        </div>
      </section>

      <section className="container-x max-w-5xl py-12">
        <h2 className="h-display text-2xl text-navy sm:text-3xl">1. Install it</h2>
        <div className="mt-5"><InstallButton /></div>

        <h2 className="h-display mt-14 text-2xl text-navy sm:text-3xl">2. Turn on notifications</h2>
        <p className="mt-2 max-w-2xl text-muted">Order updates, price drops on your wishlist and the best deals, straight to your phone. You can turn them off any time.</p>
        <div className="mt-5"><NotificationsToggle /></div>

        <h2 className="h-display mt-14 text-2xl text-navy sm:text-3xl">Why use the app</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PERKS.map(({ i: Icon, t, b }) => (
            <li key={t} className="card p-5">
              <span className="grid size-11 place-items-center rounded-2xl bg-blue-50 text-blue"><Icon size={20} /></span>
              <p className="mt-3 font-display font-extrabold text-navy">{t}</p>
              <p className="mt-1 text-sm text-muted">{b}</p>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-sm text-muted">Coming soon to the Google Play Store and the Apple App Store. The app you install today will keep working and update itself.</p>
      </section>
    </>
  );
}
