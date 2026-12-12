import type { Metadata, Viewport } from "next";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "./globals.css";
import { SITE } from "@/lib/site";
import { getCurrentUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { StoreProvider } from "@/components/store/StoreProvider";
import { Toaster } from "@/components/store/Toaster";
import { THEME_SCRIPT } from "@/components/layout/theme-script";
import { AppRegister } from "@/components/app/AppRegister";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(SITE.url),
    title: { default: `${SITE.name} | ${s.tagline}`, template: `%s | ${SITE.name}` },
    description: SITE.description,
    applicationName: SITE.name,
    icons: { icon: [{ url: "/brand/icon-48.png", sizes: "48x48" }, { url: "/brand/icon-192.png", sizes: "192x192" }], apple: "/brand/apple-icon.png" },
    manifest: "/manifest.webmanifest",
    // iPhone home-screen app: full screen, KTH name under the icon.
    appleWebApp: { capable: true, title: "King's Tech", statusBarStyle: "default" },
    formatDetection: { telephone: false },
    other: { "mobile-web-app-capable": "yes" },
    openGraph: { type: "website", siteName: SITE.name, locale: "en_NG", images: ["/brand/icon-512.png"] },
    twitter: { card: "summary" },
  };
}

export const viewport: Viewport = { themeColor: "#00084F", width: "device-width", initialScale: 1, viewportFit: "cover" };

/** Catches Chrome's install offer before the page finishes loading (used by the Install button). */
const EARLY_INSTALL_SCRIPT = `;window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__kthBIP=e;});`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="en-NG" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + EARLY_INSTALL_SCRIPT }} /></head>
      <body>
        <StoreProvider initialUser={user ? { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role } : null}>
          {children}
          <Toaster />
          <AppRegister />
        </StoreProvider>
      </body>
    </html>
  );
}
