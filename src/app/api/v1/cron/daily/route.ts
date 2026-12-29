import { ApiError, ok, route } from "@/lib/api";
import { runDailyJobsOnce } from "@/lib/services/celebrations";

/**
 * Daily birthday wishes and monthly welcome emails. The store also runs this by itself on the first
 * visit of each day, so this URL is optional: a free scheduler (e.g. cron-job.org) can call
 * /api/v1/cron/daily?key=CRON_SECRET every morning to make it fully automatic.
 */
export const GET = route(async (req) => {
  const secret = process.env.CRON_SECRET;
  // Vercel Cron sends the secret as a Bearer header; other schedulers use ?key=.
  const given = req.headers.get("authorization")?.replace(/^Bearer /, "") ?? new URL(req.url).searchParams.get("key");
  if (!secret || given !== secret) throw new ApiError(401, "Not allowed.");
  return ok(await runDailyJobsOnce());
});
