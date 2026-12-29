import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// Small free servers (e.g. Render free, 512 MB) run out of memory during the build.
// Type and lint checks are run on a developer computer instead.
const lowMemory = !!process.env.RENDER || process.env.LOW_MEMORY_BUILD === "true";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Vercel previews carry their own sample database file (scripts/vercel-build.mjs).
  ...(process.env.VERCEL && process.env.DATABASE_URL?.startsWith("file:") && { outputFileTracingIncludes: { "/**": ["./prisma/*.db"] } }),
  ...(lowMemory && {
    typescript: { ignoreBuildErrors: true },
    eslint: { ignoreDuringBuilds: true },
    experimental: { cpus: 1, workerThreads: false, webpackMemoryOptimizations: true },
  }),
  images: {
    // Add your image CDN (e.g. Cloudinary) here when you move product photos off the server.
    // Cloudinary = photos you upload in Admin. The rest = official product photos used by the catalogue
    // (keep in step with PHOTO_HOSTS in prisma/data/market-prices.ts).
    remotePatterns: [
      "res.cloudinary.com",
      "store.storeimages.cdn-apple.com",
      "fdn2.gsmarena.com",
      "psref.lenovo.com",
      "upload.wikimedia.org",
      "dlcdnwebimgs.asus.com",
      "images.ctfassets.net",
      "i.dell.com",
      "gmedia.playstation.com",
      "cms-assets.xboxservices.com",
      "resource.logitech.com",
      "resource.logitechg.com",
      "cdn.shopify.com",
      "static.tp-link.com",
      "ng.jumia.is",
    ].map((hostname) => ({ protocol: "https" as const, hostname })),
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      // The app's service worker must always be checked for updates.
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }, { key: "Service-Worker-Allowed", value: "/" }, { key: "Content-Type", value: "application/javascript; charset=utf-8" }] },
    ];
  },
  async rewrites() {
    // Google Play app link check (docs/PLAY-STORE.md).
    return [{ source: "/.well-known/assetlinks.json", destination: "/api/v1/app/assetlinks" }];
  },
};

export default nextConfig;
