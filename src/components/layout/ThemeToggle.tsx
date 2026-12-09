"use client";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

/** Inline script (in the root layout) sets the theme before paint, so there is no white flash at night. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem('kth-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    // Follow the phone's setting live, until the visitor picks one themselves.
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      if (localStorage.getItem("kth-theme")) return;
      document.documentElement.classList.toggle("dark", e.matches);
      setDark(e.matches);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const toggle = () => {
    const root = document.documentElement;
    const next = !root.classList.contains("dark");
    root.classList.add("kth-theme-anim");
    root.classList.toggle("dark", next);
    try { localStorage.setItem("kth-theme", next ? "dark" : "light"); } catch {}
    setDark(next);
    setTimeout(() => root.classList.remove("kth-theme-anim"), 600);
  };
  return (
    <button type="button" onClick={toggle} aria-label={dark ? "Switch to day mode" : "Switch to night mode"} title={dark ? "Day mode" : "Night mode"}
      className={`relative grid size-10 place-items-center overflow-hidden rounded-full text-navy hover:bg-cloud ${className}`}>
      <Sun size={20} className={`absolute transition-all duration-500 ${dark ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"}`} />
      <Moon size={19} className={`absolute transition-all duration-500 ${dark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"}`} />
    </button>
  );
}
