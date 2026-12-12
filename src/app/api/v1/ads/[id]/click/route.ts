import { NextResponse } from "next/server";
import { registerClick } from "@/lib/services/ads";

/** Counts the click, then sends the visitor on to the advertiser's page. */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  let dest: string | null = null;
  try {
    dest = await registerClick(id);
  } catch (e) {
    console.error("[ad-click]", e);
  }
  const target = dest && (dest.startsWith("/") && !dest.startsWith("//") ? new URL(dest, req.url) : /^https?:\/\//i.test(dest) ? new URL(dest) : null);
  return NextResponse.redirect(target ?? new URL("/", req.url), 302);
}

/** Beacon from sponsored product cards (the card links straight to the product page). */
export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    await registerClick(id);
  } catch (e) {
    console.error("[ad-click]", e);
  }
  return new Response(null, { status: 204 });
}
