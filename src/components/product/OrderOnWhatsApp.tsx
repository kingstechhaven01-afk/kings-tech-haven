import { MessageCircle } from "lucide-react";
import { SITE } from "@/lib/site";
import { formatNaira } from "@/lib/format";

/** "Order on WhatsApp" button: opens a chat with the shop, pre-filled with the product, price and link. */
export function OrderOnWhatsApp({ whatsapp, name, price, slug, className = "" }: { whatsapp: string; name: string; price: number; slug: string; className?: string }) {
  const text = price > 0 ? `Hello King's Tech Haven, I want to order:\n${name}\nPrice shown: ${formatNaira(price)}\n${SITE.url}/product/${slug}\n\nMy name:\nDelivery address:` : `Hello King's Tech Haven, please confirm your current selling price and availability for:\n${name}\n${SITE.url}/product/${slug}\n\nMy name:`;
  return (
    <a
      href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`}
      target="_blank"
      rel="noopener"
      className={`inline-flex w-full items-center justify-center gap-2 h-12 rounded-full bg-[#25D366] px-5 font-semibold text-white hover:bg-[#1ebe5b] ${className}`}
    >
      <MessageCircle size={18} /> {price > 0 ? "Order on WhatsApp" : "Ask for current price"}
    </a>
  );
}
