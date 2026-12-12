"use client";
import { useState } from "react";
import { Check, Copy, MessageCircle, Share2 } from "lucide-react";

/** Referral link with copy, WhatsApp and the phone's own share sheet. */
export function ShareInvite({ link, code, giftText }: { link: string; code: string; giftText: string }) {
  const [copied, setCopied] = useState<"link" | "code" | null>(null);
  const message = `I buy my gadgets from King's Tech Haven in Benin City: genuine, with warranty. Join with my link and get ${giftText} to spend: ${link}`;
  const copy = async (text: string, what: "link" | "code") => {
    try { await navigator.clipboard.writeText(text); } catch { /* old browsers */ }
    setCopied(what);
    setTimeout(() => setCopied(null), 1800);
  };
  return (
    <div className="space-y-3">
      <div className="flex items-stretch gap-2">
        <input readOnly value={link} className="input min-w-0 flex-1 font-medium" aria-label="Your invite link" onFocus={(e) => e.currentTarget.select()} />
        <button type="button" onClick={() => copy(link, "link")} className="btn-dark shrink-0">{copied === "link" ? <Check size={16} /> : <Copy size={16} />} {copied === "link" ? "Copied" : "Copy"}</button>
      </div>
      <div className="flex flex-wrap gap-2">
        <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener" className="btn bg-[#25D366] text-white hover:brightness-105"><MessageCircle size={16} /> Share on WhatsApp</a>
        <button type="button" onClick={() => (navigator.share ? navigator.share({ title: "King's Tech Haven", text: message, url: link }).catch(() => {}) : copy(message, "link"))} className="btn-outline"><Share2 size={16} /> More ways to share</button>
        <button type="button" onClick={() => copy(code, "code")} className="btn-ghost">Code: <b className="tracking-wider">{code}</b> {copied === "code" ? <Check size={14} className="text-success" /> : <Copy size={14} />}</button>
      </div>
    </div>
  );
}
