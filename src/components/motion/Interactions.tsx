"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * One tiny, delegated script that powers the whole motion system:
 *  - [data-reveal]     fades/slides elements in as they scroll into view
 *  - [data-tilt]       3D tilt that follows the pointer (mouse/trackpad only)
 *  - [data-spotlight]  soft light that follows the pointer (--mx/--my)
 *  - [data-magnetic]   buttons that lean toward the pointer
 *  - --kth-scroll      page scroll progress (top bar) + html[data-scrolled]
 * No animation library, ~2 KB, and nothing runs for people who prefer reduced motion.
 */
export function Interactions() {
  const pathname = usePathname();

  // Scroll reveal — re-scan on every route change and whenever new nodes appear.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("kth-js");
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    const scan = () => document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(() => scan());
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [pathname]);

  // Pointer effects + scroll progress — attached once.
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let raf = 0;
    let last: PointerEvent | null = null;
    let tilted: HTMLElement | null = null;
    let magnet: HTMLElement | null = null;

    const reset = (el: HTMLElement | null, ...props: string[]) => {
      if (!el) return;
      props.forEach((p) => el.style.removeProperty(p));
      el.classList.remove("is-tilting");
    };

    const frame = () => {
      raf = 0;
      const e = last;
      if (!e) return;
      const target = e.target as Element | null;
      if (!target || !(target instanceof Element)) return;

      const spot = target.closest<HTMLElement>("[data-spotlight]");
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", `${e.clientX - r.left}px`);
        spot.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
      if (reduce) return;

      const tilt = target.closest<HTMLElement>("[data-tilt]");
      if (tilt !== tilted) { reset(tilted, "--rx", "--ry"); tilted = tilt; }
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        const max = Number(tilt.dataset.tilt) || 7;
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        tilt.classList.add("is-tilting");
        tilt.style.setProperty("--ry", `${(px * max).toFixed(2)}deg`);
        tilt.style.setProperty("--rx", `${(-py * max).toFixed(2)}deg`);
      }

      const mag = target.closest<HTMLElement>("[data-magnetic]");
      if (mag !== magnet) { reset(magnet, "--tx", "--ty"); magnet = mag; }
      if (mag) {
        const r = mag.getBoundingClientRect();
        mag.style.setProperty("--tx", `${((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1)}px`);
        mag.style.setProperty("--ty", `${((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1)}px`);
      }

      // Hero-style pointer parallax: children with [data-depth] move inside [data-parallax]
      const par = target.closest<HTMLElement>("[data-parallax]");
      if (par) {
        const r = par.getBoundingClientRect();
        par.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        par.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      last = e;
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onLeave = () => { reset(tilted, "--rx", "--ry"); reset(magnet, "--tx", "--ty"); tilted = magnet = null; };

    let sraf = 0;
    const onScroll = () => {
      if (sraf) return;
      sraf = requestAnimationFrame(() => {
        sraf = 0;
        const max = root.scrollHeight - root.clientHeight;
        root.style.setProperty("--kth-scroll", max > 0 ? (root.scrollTop / max).toFixed(4) : "0");
        if (root.scrollTop > 24) root.setAttribute("data-scrolled", ""); else root.removeAttribute("data-scrolled");
      });
    };

    if (fine) {
      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(sraf);
    };
  }, []);

  return <div className="kth-progress" aria-hidden />;
}
