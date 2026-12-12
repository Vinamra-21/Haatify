import { put } from "@vercel/blob";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const MAX_IMAGES = 5;
export const MAX_BYTES = 5 * 1024 * 1024;

export class ImageStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageStorageError";
  }
}

export async function saveImage(file: File): Promise<string> {
  const ext = EXT[file.type];
  if (!ext) throw new Error("Only JPG, PNG or WebP images are allowed");
  if (file.size > MAX_BYTES) throw new Error("Each image must be under 5 MB");
  const name = `${randomUUID()}.${ext}`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const blob = await put(`listings/${name}`, file, { access: "public" });
      return blob.url;
    } catch {
      throw new ImageStorageError("Photo storage failed. Check that the Vercel Blob store is connected and BLOB_READ_WRITE_TOKEN is set for this deployment.");
    }
  }
  if (process.env.NODE_ENV === "production") {
    throw new ImageStorageError("Photo uploads are not configured. Set BLOB_READ_WRITE_TOKEN for this deployment.");
  }

  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}
