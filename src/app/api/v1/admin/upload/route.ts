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
  return ok({ urls }, 201);
}, { auth: "staff" });
