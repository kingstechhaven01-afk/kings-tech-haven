import { ApiError, ok, route } from "@/lib/api";
import { saveImage } from "@/lib/storage";

export const POST = route(async (req) => {
  const form = await req.formData();
  const files = form.getAll("files").filter((f): f is File => f instanceof File);
  if (!files.length) throw new ApiError(400, "No image received");
  const urls: string[] = [];
  for (const f of files.slice(0, 10)) {
    try {
      urls.push(await saveImage(f));
    } catch (e) {
      throw new ApiError(400, (e as Error).message);
    }
  }
  // persistent=false warns the admin that photos live on the server disk (lost on free hosts after restarts).
  const persistent = !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
  return ok({ urls, persistent }, 201);
}, { auth: "staff" });
