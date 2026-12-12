import { NextResponse } from "next/server";

/**
 * Served at /.well-known/assetlinks.json (see next.config.ts). Google Play uses it to prove that the
 * Play Store app and this website belong together, so the app opens full screen with no browser bar.
 *
 * Fill in after creating the Play Store app (docs/PLAY-STORE.md):
 *   ANDROID_PACKAGE_NAME          e.g. com.kingstechhaven.app
 *   ANDROID_SHA256_FINGERPRINTS   one or more, comma separated, from Play Console → App integrity → App signing
 * Until then it returns an empty list, which is valid and harmless.
 */
export const dynamic = "force-dynamic";

export function GET() {
  const pkg = process.env.ANDROID_PACKAGE_NAME?.trim();
  const prints = (process.env.ANDROID_SHA256_FINGERPRINTS ?? "").split(",").map((s) => s.trim().toUpperCase()).filter(Boolean);
  const body = pkg && prints.length
    ? [{ relation: ["delegate_permission/common.handle_all_urls"], target: { namespace: "android_app", package_name: pkg, sha256_cert_fingerprints: prints } }]
    : [];
  return NextResponse.json(body, { headers: { "Cache-Control": "public, max-age=3600" } });
}
