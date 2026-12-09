import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// Small free servers (e.g. Render free, 512 MB) run out of memory during the build.
// Type and lint checks are run on a developer computer instead.
const lowMemory = !!process.env.RENDER || process.env.LOW_MEMORY_BUILD === "true";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  ...(lowMemory && {
    typescript: { ignoreBuildErrors: true },
    eslint: { ignoreDuringBuilds: true },
    experimental: { cpus: 1, workerThreads: false, webpackMemoryOptimizations: true },
  }),
  images: {
    // Add your image CDN (e.g. Cloudinary) here when you move product photos off the server.
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
