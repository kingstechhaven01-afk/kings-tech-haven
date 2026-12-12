import { ApiError, ok, route } from "@/lib/api";
import { cloudinaryEnabled, saveImage } from "@/lib/storage";

export const POST = route(async (req) => {
  const form = await req.formData();
  const files = form.getAll("files").filter((f): f is File => f instanceof File);
  if (!files.length) throw new ApiError(400, "No image received");
  const urls: string[] = [];
  for (const f of files.slice(0, 10)) {
    try {
      urls.push(await saveImage(f, "PRODUCT"));
    } catch (e) {
      throw new ApiError(400, (e as Error).message);
    }
  }
  // Photos are now always kept (Cloudinary, or the database when Cloudinary isn't set up).
  return ok({ urls, persistent: true, storage: cloudinaryEnabled() ? "cloudinary" : "database" }, 201);
}, { auth: "staff" });
