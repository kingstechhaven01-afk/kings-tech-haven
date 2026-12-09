"use client";
import { useEffect, useRef, useState } from "react";
import { BadgeCheck, PackageCheck, ScanSearch, Wrench } from "lucide-react";

const STEPS = [
  { icon: BadgeCheck, k: "01", t: "Sourced genuine", b: "We buy only from trusted distributors and vetted UK suppliers, and check every serial number before it reaches our shelves.", tone: "from-blue to-[#6ee0ff]" },
  { icon: ScanSearch, k: "02", t: "Tested in Benin City", b: "Our technicians check battery health, screen, ports, keyboard, speakers and cameras on every device, new or UK-used.", tone: "from-violet to-blue" },
  { icon: Wrench, k: "03", t: "Set up for you", b: "We install your apps, move your data from your old device and show you around, so it works the moment you take it home.", tone: "from-[#6ee0ff] to-violet" },
  { icon: PackageCheck, k: "04", t: "Delivered and covered", b: "Same-day in Benin City, fast delivery across Nigeria, real warranty and a 7-day return window if anything is wrong.", tone: "from-blue to-violet" },
];

/** Apple-style pinned storytelling: the left panel stays put while the steps scroll past. */
export function ScrollStory() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [p, setP] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const prog = Math.min(1, Math.max(0, (vh * 0.5 - r.top) / (r.height - vh * 0.3)));
      setP(prog);
      setActive(Math.min(STEPS.length - 1, Math.floor(prog * STEPS.length * 0.999)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);

  const S = STEPS[active];
  return (
    <section ref={ref} className="container-x py-14 sm:py-20" aria-label="How we work">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="lg:sticky lg:top-32 lg:h-[calc(100vh-10rem)] lg:max-h-[620px]">
          <p className="eyebrow mb-2" data-reveal>The Haven standard</p>
          <h2 className="h-display text-4xl sm:text-6xl" data-reveal>Every device,<br /><span className="bg-gradient-to-r from-blue to-violet bg-clip-text text-transparent">done properly.</span></h2>
          <p className="mt-4 max-w-md text-muted" data-reveal>Buying tech in Nigeria shouldn&apos;t be a gamble. Here&apos;s what happens before anything leaves our store.</p>

          <div className="kth-keep relative mt-8 hidden aspect-[4/3] max-w-lg overflow-hidden rounded-[32px] bg-navy-900 lg:block">
            <div className="kth-aurora opacity-60" />
            <div className="kth-grid-lines" />
            <div key={active} className="absolute inset-0 grid place-items-center">
              <div className={`grid size-40 animate-[kth-pop_.7s_var(--ease-spring)_both] place-items-center rounded-[40px] bg-gradient-to-br ${S.tone} shadow-[0_30px_80px_-20px_rgb(114_0_255/.8)]`}>
                <S.icon size={72} strokeWidth={1.5} className="text-white" />
              </div>
              <span className="absolute top-6 left-7 font-display text-[120px] leading-none font-extrabold text-white/[.06]">{S.k}</span>
              <p className="absolute bottom-6 left-7 animate-fade-up font-display text-xl font-bold text-white">{S.t}</p>
            </div>
            <div className="absolute right-6 bottom-7 flex gap-1.5">
              {STEPS.map((_, i) => <span key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i === active ? "w-6 bg-white" : "w-1.5 bg-white/30"}`} />)}
            </div>
          </div>
        </div>

        <ol className="relative space-y-4 lg:space-y-[28vh] lg:py-[10vh]">
          <span className="absolute top-0 bottom-0 left-[27px] w-px bg-line" aria-hidden />
          <span className="kth-story-line absolute top-0 bottom-0 left-[27px] w-px bg-gradient-to-b from-blue to-violet" style={{ "--p": p } as React.CSSProperties} aria-hidden />
          {STEPS.map((s, i) => (
            <li key={s.k} className={`relative flex gap-5 rounded-[28px] p-1 transition-opacity duration-500 lg:opacity-40 ${i === active ? "lg:opacity-100" : ""}`}>
              <span className={`relative z-10 grid size-14 shrink-0 place-items-center rounded-2xl text-white transition-all duration-500 ${i <= active ? `bg-gradient-to-br ${s.tone} shadow-[var(--shadow-glow)]` : "bg-navy/20"}`}><s.icon size={24} /></span>
              <div className="pt-1">
                <p className="font-display text-xs font-bold tracking-[0.2em] text-blue">STEP {s.k}</p>
                <h3 className="mt-1 text-2xl font-extrabold sm:text-3xl">{s.t}</h3>
                <p className="mt-2 max-w-md text-[15px] leading-relaxed text-muted">{s.b}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
