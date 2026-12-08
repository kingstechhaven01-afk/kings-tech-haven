import Image from "next/image";
import { BadgeCheck, Heart, Package, ShoppingBag } from "lucide-react";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="container-x grid min-h-[70vh] items-center gap-10 py-10 lg:grid-cols-2">
      <div className="relative hidden h-full min-h-[520px] overflow-hidden rounded-[28px] bg-navy p-10 text-white lg:block">
        <div className="pointer-events-none absolute -top-20 -right-20 size-80 rounded-full bg-blue/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-10 size-80 rounded-full bg-violet/40 blur-3xl" />
        <Image src="/brand/logo-mark.png" alt="" width={56} height={90} className="relative" />
        <h2 className="relative mt-8 text-3xl leading-tight font-extrabold text-white uppercase">Your account,<br />your tech haven.</h2>
        <ul className="relative mt-8 space-y-4 text-white/85">
          {[[Package, "Track every order in real time"], [Heart, "Save favourites to your wishlist"], [ShoppingBag, "Your cart follows you to any device"], [BadgeCheck, "Faster checkout with saved addresses"]].map(([Icon, t]) => {
            const I = Icon as typeof Package;
            return <li key={t as string} className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-xl bg-white/10"><I size={18} /></span>{t as string}</li>;
          })}
        </ul>
        <div className="absolute right-0 bottom-0 aspect-square w-[55%]"><Image src="/products/laptop-navy.svg" alt="" fill sizes="30vw" className="object-contain" /></div>
      </div>
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-2xl font-extrabold uppercase sm:text-3xl">{title}</h1>
        <p className="mt-1 mb-7 text-muted">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}
