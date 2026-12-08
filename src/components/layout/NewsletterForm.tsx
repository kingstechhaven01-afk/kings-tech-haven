"use client";
import { useState } from "react";
import { api } from "@/lib/client";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  return (
    <form
      className="flex w-full flex-col gap-2 sm:flex-row"
      onSubmit={async (e) => {
        e.preventDefault();
        setState("busy");
        try {
          await api("/newsletter", { method: "POST", json: { email } });
          setState("done");
          setMsg("You're on the list. Welcome!");
          setEmail("");
        } catch (err) {
          setState("error");
          setMsg((err as Error).message);
        }
      }}
    >
      <label htmlFor="nl-email" className="sr-only">Email address</label>
      <input id="nl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" className="h-12 flex-1 rounded-full border border-white/15 bg-white/10 px-5 text-sm text-white placeholder:text-white/50 focus:border-sky-300 focus:outline-none" />
      <button disabled={state === "busy"} className="btn-primary h-12 px-7">Subscribe</button>
      {msg && <p role="status" className={`text-xs sm:absolute sm:mt-14 ${state === "error" ? "text-red-300" : "text-emerald-300"}`}>{msg}</p>}
    </form>
  );
}
