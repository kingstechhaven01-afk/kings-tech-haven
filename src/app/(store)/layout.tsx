import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { CartDrawer } from "@/components/store/CartDrawer";
import { CompareBar } from "@/components/store/CompareBar";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { AssistantWidget } from "@/components/assistant/AssistantWidget";
import { Interactions } from "@/components/motion/Interactions";
import { getSettings } from "@/lib/settings";
import { getCategories } from "@/lib/services/catalog";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [s, categories] = await Promise.all([getSettings(), getCategories()]);
  return (
    <div className="kth-store">
      <Interactions />
      <Header tagline={s.tagline} announcement={s.announcement} phone={s.phone} whatsapp={s.whatsapp} categories={categories.map((c) => ({ name: c.name, slug: c.slug, children: c.children.map((k) => ({ name: k.name, slug: k.slug })) }))} />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <Footer s={s} />
      <CartDrawer />
      <CompareBar />
      <WhatsAppButton number={s.whatsapp} />
      <AssistantWidget />
      <MobileTabBar />
    </div>
  );
}
