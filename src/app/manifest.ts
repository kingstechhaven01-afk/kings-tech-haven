import type { MetadataRoute } from "next";

/**
 * The installable King's Tech Haven app (PWA). Customers tap "Install" (Android) or
 * Share → Add to Home Screen (iPhone) and get the KTH icon. The same manifest is used when the
 * app is wrapped for the Google Play Store later (see docs/PLAY-STORE.md).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "King's Tech Haven",
    short_name: "King's Tech",
    description: "Genuine laptops, phones and gadgets with warranty. Big Tech. Big Possibilities.",
    start_url: "/?source=app",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#00084F",
    lang: "en-NG",
    dir: "ltr",
    categories: ["shopping", "business"],
    prefer_related_applications: false,
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/brand/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    screenshots: [
      { src: "/app/screen-home.jpg", sizes: "540x1170", type: "image/jpeg", form_factor: "narrow", label: "Shop genuine gadgets" },
      { src: "/app/screen-product.jpg", sizes: "540x1170", type: "image/jpeg", form_factor: "narrow", label: "Prices in Naira, warranty included" },
      { src: "/app/screen-desktop.jpg", sizes: "1280x800", type: "image/jpeg", form_factor: "wide", label: "King's Tech Haven on a computer" },
    ],
    shortcuts: [
      { name: "Shop all", url: "/shop?source=app", icons: [{ src: "/brand/icon-192.png", sizes: "192x192" }] },
      { name: "My orders", url: "/account/orders?source=app", icons: [{ src: "/brand/icon-192.png", sizes: "192x192" }] },
      { name: "Track an order", url: "/track-order?source=app", icons: [{ src: "/brand/icon-192.png", sizes: "192x192" }] },
      { name: "Wishlist", url: "/wishlist?source=app", icons: [{ src: "/brand/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
