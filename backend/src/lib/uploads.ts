import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "../env.js";

export const uploadDir = path.resolve(env.UPLOAD_DIR);
export const MAX_UPLOAD = 8 * 1024 * 1024;

// Only real image files are accepted, checked by their first bytes (not just the name).
const kinds: { ext: string; test: (b: Buffer) => boolean }[] = [
  { ext: "png", test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { ext: "jpg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: "webp", test: (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP" },
  { ext: "gif", test: (b) => b.subarray(0, 4).toString() === "GIF8" },
];

/** Saves an uploaded image and returns its public URL, or null if it isn't a supported image. */
export async function saveImage(data: Buffer): Promise<string | null> {
  const kind = kinds.find((k) => data.length > 12 && k.test(data));
  if (!kind) return null;
  await mkdir(uploadDir, { recursive: true });
  const name = `${Date.now().toString(36)}-${randomBytes(6).toString("hex")}.${kind.ext}`;
  await writeFile(path.join(uploadDir, name), data);
  return `${env.PUBLIC_URL.replace(/\/$/, "")}/uploads/${name}`;
}

/** Deletes an uploaded file by its URL. Ignores anything outside the uploads folder. */
export async function removeImage(url: string): Promise<void> {
  const m = /\/uploads\/([a-z0-9-]+\.(png|jpg|webp|gif))$/.exec(url);
  if (!m) return;
  await unlink(path.join(uploadDir, m[1])).catch(() => undefined);
}
