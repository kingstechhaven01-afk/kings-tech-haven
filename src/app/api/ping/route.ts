/**
 * Keep-awake check for the free Render plan.
 *
 * Render puts a free service to sleep after ~15 minutes with no visitors, and the next visitor sees
 * Render's "waking up" screen. A free scheduler (cron-job.org) calls this URL every 10 minutes so the
 * store never falls asleep. It deliberately does NOT touch the database, so the Neon free database
 * can still rest between real visits and its free hours are not used up.
 *
 * URL: https://kings-tech-haven.onrender.com/api/ping
 */
export const dynamic = "force-dynamic";

export function GET() {
  return new Response("ok", { headers: { "content-type": "text/plain", "cache-control": "no-store" } });
}

export function HEAD() {
  return new Response(null, { headers: { "cache-control": "no-store" } });
}
