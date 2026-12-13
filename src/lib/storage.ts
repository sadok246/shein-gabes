import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { MAX_UPLOAD_BYTES, ALLOWED_IMAGE_TYPES } from "@/lib/constants";

export type UploadResult = { url: string; storage: "cloudinary" | "local" };

function detectImageType(buffer: Buffer): string | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return "image/png";
  if (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  if (buffer.toString("ascii", 4, 8) === "ftyp") {
    const brand = buffer.toString("ascii", 8, 12);
    if (brand === "avif" || brand === "avis") return "image/avif";
  }
  return null;
}

function extensionFor(type: string): string {
  switch (type) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/avif":
      return "avif";
    default:
      return "jpg";
  }
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );
}

async function uploadToCloudinary(buffer: Buffer, mime: string): Promise<UploadResult> {
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = process.env.CLOUDINARY_FOLDER || "gabes-fashion-store";
  const signatureBase = `folder=${folder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`;
  const signature = createHash("sha1").update(signatureBase).digest("hex");

  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(buffer)], { type: mime }), `upload.${extensionFor(mime)}`);
  form.append("api_key", process.env.CLOUDINARY_API_KEY as string);
  form.append("timestamp", String(timestamp));
  form.append("folder", folder);
  form.append("signature", signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`,
    { method: "POST", body: form, signal: AbortSignal.timeout(30_000) },
  );
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Cloudinary upload failed (${response.status}): ${text.slice(0, 200)}`);
  }
  const data = (await response.json()) as { secure_url?: string };
  if (!data.secure_url) throw new Error("Cloudinary response did not include a URL.");
  return { url: data.secure_url, storage: "cloudinary" };
}

async function uploadToLocal(buffer: Buffer, mime: string): Promise<UploadResult> {
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const filename = `${Date.now()}-${randomUUID().slice(0, 8)}.${extensionFor(mime)}`;
  await writeFile(path.join(dir, filename), buffer);
  return { url: `/uploads/${filename}`, storage: "local" };
}

export async function saveImageUpload(file: File): Promise<UploadResult> {
  if (!file || typeof file === "string") throw new Error("errors.upload");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("errors.uploadSize");
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) throw new Error("errors.uploadType");
  const buffer = Buffer.from(await file.arrayBuffer());
  const detected = detectImageType(buffer);
  if (!detected || !ALLOWED_IMAGE_TYPES.includes(detected)) throw new Error("errors.uploadType");

  if (isCloudinaryConfigured()) {
    return uploadToCloudinary(buffer, detected);
  }
  return uploadToLocal(buffer, detected);
}

export async function deleteLocalUpload(url: string): Promise<void> {
  if (!url.startsWith("/uploads/")) return;
  const filename = path.basename(url);
  const target = path.join(process.cwd(), "public", "uploads", filename);
  if (!target.startsWith(path.join(process.cwd(), "public", "uploads"))) return;
  await unlink(target).catch(() => undefined);
}
