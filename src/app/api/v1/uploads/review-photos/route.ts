import { ApiError, ok, rateLimit, route } from "@/lib/api";
import { saveImage } from "@/lib/storage";

/** Customers upload up to 3 photos for a review (resized on the phone first). Returns URLs to send with the review. */
export const POST = route(async (req, { user }) => {
  rateLimit(`review-photo:${user!.id}`, 15, 60 * 60_000);
  const form = await req.formData();
  const files = form.getAll("files").filter((f): f is File => f instanceof File);
  if (!files.length) throw new ApiError(400, "No photo received");
  if (files.length > 3) throw new ApiError(400, "You can add up to 3 photos.");
  const urls: string[] = [];
  for (const f of files) {
    try {
      urls.push(await saveImage(f, "REVIEW"));
    } catch (e) {
      throw new ApiError(400, (e as Error).message);
    }
  }
  return ok({ urls }, 201);
}, { auth: "user" });
