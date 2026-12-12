"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff, Gift, Loader2 } from "lucide-react";
import { api, ClientError } from "@/lib/client";
import { useStore } from "../store/StoreProvider";
import { BirthdayPicker, birthdayPayload, emptyBirthday } from "../celebrations/BirthdayPicker";

type U = { id: string; email: string; firstName: string; lastName: string; role: string };

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const sp = useSearchParams();
  const { setUser, toast } = useStore();
  const [f, setF] = useState({ firstName: "", lastName: "", email: "", phone: "", password: "", referralCode: "" });
  const [showRef, setShowRef] = useState(false);
  // Invite link (?ref=CODE or the cookie set by /r/CODE) fills in the referral code.
  useEffect(() => {
    if (mode !== "register") return;
    const fromCookie = document.cookie.split(/;\s*/).find((c) => c.startsWith("kth_ref="))?.slice(8);
    const code = (sp.get("ref") || (fromCookie ? decodeURIComponent(fromCookie) : "")).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20);
    if (code) { setF((x) => ({ ...x, referralCode: code })); setShowRef(true); }
  }, [mode, sp]);
  const [show, setShow] = useState(false);
  const [birthday, setBirthday] = useState(emptyBirthday);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErr, setFieldErr] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const next = sp.get("next");
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFieldErr({});
    try {
      const payload = mode === "login" ? { email: f.email, password: f.password } : { ...f, birthday: birthdayPayload(birthday) };
      const { user, rewards } = await api<{ user: U; rewards?: { signupBonus: number; friendReward: number } }>(`/auth/${mode}`, { method: "POST", json: payload });
      setUser(user);
      const bonus = (rewards?.signupBonus ?? 0) + (rewards?.friendReward ?? 0);
      toast({ title: mode === "login" ? `Welcome back, ${user.firstName}!` : `Welcome to King's Tech Haven, ${user.firstName}!`, body: bonus ? `${bonus} King Points have been added to your account.` : undefined, tone: "success" });
      router.replace(safeNext ?? (user.role === "CUSTOMER" ? "/account" : "/admin"));
      router.refresh();
    } catch (err) {
      const ce = err as ClientError;
      if (Array.isArray(ce.details)) setFieldErr(Object.fromEntries((ce.details as { path: string; message: string }[]).map((d) => [d.path, d.message])));
      setError(ce.message);
      setBusy(false);
    }
  }
  const fe = (k: string) => fieldErr[k] && <p className="mt-1 text-xs text-danger">{fieldErr[k]}</p>;

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {mode === "register" && (
        <div className="grid grid-cols-2 gap-3">
          <div><label htmlFor="fn" className="label">First name</label><input id="fn" className="input" value={f.firstName} onChange={set("firstName")} autoComplete="given-name" required />{fe("firstName")}</div>
          <div><label htmlFor="ln" className="label">Last name</label><input id="ln" className="input" value={f.lastName} onChange={set("lastName")} autoComplete="family-name" required />{fe("lastName")}</div>
        </div>
      )}
      <div><label htmlFor="em" className="label">Email address</label><input id="em" type="email" className="input" value={f.email} onChange={set("email")} autoComplete="email" required />{fe("email")}</div>
      {mode === "register" && <div><label htmlFor="ph" className="label">Phone / WhatsApp (optional)</label><input id="ph" type="tel" className="input" value={f.phone} onChange={set("phone")} autoComplete="tel" />{fe("phone")}</div>}
      {mode === "register" && (
        <div>
          <label htmlFor="rg-bday-day" className="label">Birthday (optional) 🎂 <span className="font-normal text-muted">so we can celebrate you</span></label>
          <BirthdayPicker idPrefix="rg-bday" value={birthday} onChange={setBirthday} />
        </div>
      )}
      {mode === "register" && (showRef ? (
        <div><label htmlFor="rc" className="label">Referral code (optional)</label><input id="rc" className="input uppercase tracking-wider" value={f.referralCode} onChange={(e) => setF((x) => ({ ...x, referralCode: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20) }))} autoComplete="off" />{f.referralCode && <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-violet"><Gift size={12} /> Your welcome gift will be added when you join.</p>}{fe("referralCode")}</div>
      ) : (
        <button type="button" onClick={() => setShowRef(true)} className="flex items-center gap-1.5 text-xs font-semibold text-blue"><Gift size={13} /> Have a referral code?</button>
      ))}
      <div>
        <label htmlFor="pw" className="label">Password</label>
        <div className="relative">
          <input id="pw" type={show ? "text" : "password"} className="input pr-11" value={f.password} onChange={set("password")} autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={mode === "register" ? 8 : 1} />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute top-1/2 right-3 -translate-y-1/2 text-muted hover:text-navy">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
        </div>
        {mode === "register" && <p className="mt-1 text-xs text-muted">At least 8 characters.</p>}
        {fe("password")}
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-danger">{error}</p>}
      <button disabled={busy} className="btn-primary btn-lg w-full">{busy && <Loader2 size={16} className="animate-spin" />} {mode === "login" ? "Sign in" : "Create account"}</button>
      <p className="text-center text-sm text-muted">
        {mode === "login" ? <>New to King&apos;s Tech Haven? <Link href={`/register${safeNext ? `?next=${encodeURIComponent(safeNext)}` : ""}`} className="font-semibold text-blue">Create an account</Link></> : <>Already have an account? <Link href={`/login${safeNext ? `?next=${encodeURIComponent(safeNext)}` : ""}`} className="font-semibold text-blue">Sign in</Link></>}
      </p>
      {mode === "login" && <p className="text-center text-xs text-muted">Forgot your password? WhatsApp or call us and we&apos;ll help you reset it.</p>}
    </form>
  );
}
