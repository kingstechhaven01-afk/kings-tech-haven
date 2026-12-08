"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

const SLIDES = [
  {
    eyebrow: "New season tech",
    title: ["Tech that powers", "your ambition"],
    body: "Genuine laptops, smartphones and gadgets, tested, warrantied and delivered across Nigeria.",
    cta: { href: "/shop", label: "Shop now" },
    cta2: { href: "/category/laptops", label: "Browse laptops" },
    art: [
      { src: "/products/laptop-navy.svg", cls: "left-[4%] top-[6%] w-[72%]" },
      { src: "/products/phone-titanium.svg", cls: "right-[0%] top-[24%] w-[38%]" },
      { src: "/products/watch-black.svg", cls: "left-[36%] bottom-[0%] w-[22%]" },
      { src: "/products/earbuds-white.svg", cls: "left-[2%] bottom-[2%] w-[24%]" },
      { src: "/products/speaker-navy.svg", cls: "right-[2%] bottom-[-2%] w-[22%]" },
    ],
  },
  {
    eyebrow: "Level up",
    title: ["Gaming rigs built", "to dominate"],
    body: "RTX gaming laptops and custom PCs assembled and stress-tested in our Benin City workshop.",
    cta: { href: "/category/gaming", label: "Shop gaming" },
    cta2: { href: "/product/kth-custom-gaming-pc-ryzen-7-rtx-4070-super", label: "See our custom PC" },
    art: [
      { src: "/products/monitor-curved.svg", cls: "left-[0%] top-[4%] w-[66%]" },
      { src: "/products/desktop-gaming.svg", cls: "right-[0%] top-[8%] w-[40%]" },
      { src: "/products/controller-black.svg", cls: "left-[8%] bottom-[0%] w-[34%]" },
      { src: "/products/keyboard-black.svg", cls: "left-[34%] bottom-[-6%] w-[42%]" },
    ],
  },
  {
    eyebrow: "Upgrade your phone",
    title: ["The latest phones,", "fair prices"],
    body: "iPhone, Samsung Galaxy, Pixel, Tecno and Infinix, brand new with warranty. Pay on pickup in Benin City.",
    cta: { href: "/category/smartphones", label: "Shop smartphones" },
    cta2: { href: "/shop?sale=1", label: "Today's deals" },
    art: [
      { src: "/products/phone-black.svg", cls: "left-[0%] top-[6%] w-[48%]" },
      { src: "/products/phone-violet.svg", cls: "left-[30%] top-[0%] w-[48%]" },
      { src: "/products/phone-blue.svg", cls: "right-[-4%] top-[12%] w-[46%]" },
      { src: "/products/powerbank-black.svg", cls: "left-[10%] bottom-[-4%] w-[22%]" },
    ],
  },
];

export function HeroCarousel() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((x) => (x + 1) % SLIDES.length), 6500);
    return () => clearInterval(t);
  }, [paused]);
  const s = SLIDES[i];

  return (
    <section
      className="relative overflow-hidden rounded-[28px] border border-line bg-gradient-to-br from-[#f7f8ff] via-white to-[#f3efff]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured"
    >
      <div className="pointer-events-none absolute -top-32 -right-20 size-[420px] rounded-full bg-blue/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 left-1/3 size-[380px] rounded-full bg-violet/10 blur-3xl" />
      <div key={i} className="relative grid min-h-[440px] items-center gap-4 px-6 pt-8 pb-12 sm:py-10 sm:px-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:min-h-[480px] lg:px-14">
        <div className="animate-fade-up">
          <p className="eyebrow">{s.eyebrow}</p>
          <h1 className="mt-3 text-[34px] leading-[1.05] font-extrabold sm:text-5xl lg:text-[56px]">
            {s.title[0]}
            <br />
            <span className="bg-gradient-to-r from-blue to-violet bg-clip-text text-transparent">{s.title[1]}</span>
          </h1>
          <p className="mt-4 max-w-md text-[15px] text-muted">{s.body}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={s.cta.href} className="btn-primary btn-lg">{s.cta.label} <ArrowRight size={16} /></Link>
            <Link href={s.cta2.href} className="btn-outline btn-lg">{s.cta2.label}</Link>
          </div>
        </div>
        <div className="relative mx-auto aspect-[1.15] w-full max-w-[340px] animate-fade-up md:max-w-[560px]">
          {s.art.map((a, n) => (
            <div key={a.src + n} className={`absolute aspect-square ${a.cls}`}>
              <Image src={a.src} alt="" fill priority={i === 0} sizes="(max-width: 768px) 60vw, 35vw" className="object-contain drop-shadow-[0_24px_30px_rgba(0,8,79,0.18)]" />
            </div>
          ))}
        </div>
      </div>
      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2 md:left-14 md:translate-x-0">
        {SLIDES.map((_, n) => (
          <button key={n} onClick={() => setI(n)} aria-label={`Show slide ${n + 1}`} aria-current={n === i} className={`h-2 rounded-full transition-all ${n === i ? "w-8 bg-blue" : "w-2 bg-navy/20 hover:bg-navy/40"}`} />
        ))}
      </div>
    </section>
  );
}
