import { createHash } from "crypto";
import { db } from "./db";

const ALLOWED = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
]);
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
/** Photos kept in the database are resized on the phone first; this stops a huge file filling the free database. */
const MAX_DB_BYTES = 3 * 1024 * 1024;

export type ImageKind = "PRODUCT" | "REVIEW";

export const cloudinaryEnabled = () =>
  !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

/** Checks the real file bytes, not just the name/type the browser claims. */
function sniff(bytes: Buffer): string | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  if (bytes.subarray(4, 12).toString("ascii").startsWith("ftypavi")) return "image/avif";
  return null;
}

/**
 * Saves an uploaded photo and returns its public URL.
 * - With CLOUDINARY_* env vars set: uploads to Cloudinary (free plan, fast CDN).
 * - Otherwise: stores the photo in the database (free, survives redeploys on Render) and serves it
 *   from /api/v1/images/<id>. Move to Cloudinary when the catalogue grows; old links keep working.
 */
export async function saveImage(file: File, kind: ImageKind = "PRODUCT"): Promise<string> {
  if (!ALLOWED.has(file.type)) throw new Error("Only JPG, PNG, WebP or AVIF images are allowed.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Image is larger than 10MB.");
  const bytes = Buffer.from(await file.arrayBuffer());
  const mime = sniff(bytes);
  if (!mime) throw new Error("That file doesn't look like a photo. Please choose a JPG or PNG image.");

  if (cloudinaryEnabled()) {
    const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const folder = kind === "REVIEW" ? "kings-tech-haven/reviews" : "kings-tech-haven/products";
    const signature = createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest("hex");
    const form = new FormData();
    form.append("file", new Blob([bytes], { type: mime }));
    form.append("api_key", key!);
    form.append("timestamp", timestamp);
    form.append("folder", folder);
    form.append("signature", signature);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body: form });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.error?.message ?? "Image upload failed");
    return json.secure_url as string;
  }

  if (bytes.length > MAX_DB_BYTES) throw new Error("Photo is too large (max 3MB). Please choose a smaller photo.");
  const row = await db.storedImage.create({ data: { mime, data: bytes, size: bytes.length, kind } });
  return `/api/v1/images/${row.id}`;
}
