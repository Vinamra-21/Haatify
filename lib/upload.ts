import { put } from "@vercel/blob";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { PRIVATE_BLOB_PREFIX } from "./images";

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
  const hasBlobCredentials = Boolean(
    process.env.BLOB_READ_WRITE_TOKEN ||
    (process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN),
  );
  if (hasBlobCredentials) {
    const access = process.env.BLOB_ACCESS;
    if (access !== "private" && access !== "public") {
      throw new ImageStorageError("Set BLOB_ACCESS to match the Blob store (private or public).");
    }
    try {
      const blob = await put(`listings/${name}`, file, { access });
      return access === "private" ? `${PRIVATE_BLOB_PREFIX}${blob.pathname}` : blob.url;
    } catch {
      throw new ImageStorageError("Photo storage failed. Check that BLOB_ACCESS matches the Blob store and that its credentials are connected to this deployment.");
    }
  }
  if (process.env.NODE_ENV === "production") {
    throw new ImageStorageError("Photo uploads are not configured. Connect the Blob store to this deployment and confirm its credentials are available.");
  }

  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}
