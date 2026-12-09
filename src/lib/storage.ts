import { createHash, randomBytes } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const ALLOWED = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
]);
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/**
 * Saves an uploaded product image and returns its public URL.
 * - With CLOUDINARY_* env vars set: uploads to Cloudinary (recommended for live hosting).
 * - Otherwise: saves into /public/uploads on this server (fine for a single server / testing).
 */
export async function saveImage(file: File): Promise<string> {
  const ext = ALLOWED.get(file.type);
  if (!ext) throw new Error("Only JPG, PNG, WebP or AVIF images are allowed.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Image is larger than 10MB.");
  const bytes = Buffer.from(await file.arrayBuffer());

  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
  if (cloud && key && secret) {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const folder = "kings-tech-haven/products";
    const signature = createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest("hex");
    const form = new FormData();
    form.append("file", new Blob([bytes], { type: file.type }));
    form.append("api_key", key);
    form.append("timestamp", timestamp);
    form.append("folder", folder);
    form.append("signature", signature);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body: form });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.error?.message ?? "Image upload failed");
    return json.secure_url as string;
  }

  const name = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), bytes);
  return `/uploads/${name}`;
}
