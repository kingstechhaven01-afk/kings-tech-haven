import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { CartDrawer } from "@/components/store/CartDrawer";
import { CompareBar } from "@/components/store/CompareBar";
import { QuickView } from "@/components/product/QuickView";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { AssistantWidget } from "@/components/assistant/AssistantWidget";
import { Interactions } from "@/components/motion/Interactions";
import { getSettings } from "@/lib/settings";
import { getCategories } from "@/lib/services/catalog";
import { getCurrentUser } from "@/lib/auth";
import { getGreeting, runDailyJobsOnce } from "@/lib/services/celebrations";
import { giftPhrase, lagosToday } from "@/lib/campaigns";
import { PromoProvider } from "@/components/celebrations/PromoContext";
import { CelebrationBanner } from "@/components/celebrations/CelebrationBanner";
import { SeasonDecor } from "@/components/celebrations/SeasonDecor";
import { after } from "next/server";
import { InstallPrompt } from "@/components/app/InstallPrompt";

// Birthday wishes + monthly emails run once a day, started by the first visit of the day (free, no cron needed).
let lastDailyCheck = "";
function scheduleDailyJobs() {
  const today = lagosToday().iso;
  if (lastDailyCheck === today) return;
  lastDailyCheck = today;
  after(() => runDailyJobsOnce().catch((e) => console.error("[daily-jobs]", e)));
}

/** During a season, the top bar carries the season greeting and the gift promo. */
function festiveAnnouncement(g: Awaited<ReturnType<typeof getGreeting>>, normal: string) {
  if (!g.season && !g.promo) return normal;
  const icon = g.season?.theme === "christmas" ? "🎄 " : "✨ ";
  const parts = [g.season?.greeting, g.promo && `${g.promo.title}: ${giftPhrase(g.promo.gifts)} with every laptop`].filter(Boolean);
  return icon + parts.join(" · ");
}

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const [s, categories, greeting] = await Promise.all([getSettings(), getCategories(), getGreeting(user)]);
  scheduleDailyJobs();
  return (
    <div className="kth-store" data-season={greeting.season?.theme}>
      <Interactions />
      {greeting.season && <SeasonDecor theme={greeting.season.theme} />}
      <Header tagline={s.tagline} announcement={festiveAnnouncement(greeting, s.announcement)} phone={s.phone} whatsapp={s.whatsapp} categories={categories.map((c) => ({ name: c.name, slug: c.slug, children: c.children.map((k) => ({ name: k.name, slug: k.slug })) }))} />
      <CelebrationBanner greeting={{ monthly: greeting.monthly, birthday: greeting.birthday }} />
      <PromoProvider promo={greeting.promo}>
        <main id="main" className="min-h-[60vh]">{children}</main>
      </PromoProvider>
      <Footer s={s} />
      <CartDrawer />
      <CompareBar />
      <QuickView />
      <WhatsAppButton number={s.whatsapp} />
      <AssistantWidget />
      <MobileTabBar />
      <InstallPrompt />
    </div>
  );
}
