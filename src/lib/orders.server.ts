import { supabaseAdmin } from "@/integrations/supabase/client.server";

export const BUCKET = "order-files";
export const QR_PATH = "site/fampay-qr";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

/** Returns the real image type from the file's first bytes, or null if it is not PNG, JPEG or WebP. */
export function sniffImageType(bytes: Uint8Array): string | null {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  )
    return "image/png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
    return "image/jpeg";
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.subarray(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.subarray(8, 12)) === "WEBP"
  )
    return "image/webp";
  return null;
}

/** Decodes a data URL and rejects anything that is not really a PNG, JPEG or WebP within the size limit. */
export function decodeImage(dataUrl: string) {
  const m = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
  if (!m) throw new Error("Invalid image");
  const bytes = Uint8Array.from(atob(m[2]!), (c) => c.charCodeAt(0));
  if (bytes.length > MAX_IMAGE_BYTES) throw new Error("Image is too large");
  const actual = sniffImageType(bytes);
  if (!actual || actual !== m[1]) throw new Error("Invalid image");
  return { bytes, contentType: actual };
}

/** Uploads a validated image and returns its storage path (with the right extension). */
export async function uploadDataUrl(
  dataUrl: string,
  basePath: string,
  opts: { exactPath?: boolean } = {},
) {
  const { bytes, contentType } = decodeImage(dataUrl);
  const path = opts.exactPath ? basePath : `${basePath}.${EXTENSIONS[contentType]}`;
  const { error } = await supabaseAdmin.storage
    .from(BUCKET)
    .upload(path, bytes, { contentType, upsert: true });
  if (error) {
    console.error("[storage] upload failed", error.message);
    throw new Error("Could not save image");
  }
  return path;
}

export async function signed(path: string | null | undefined, expiresIn = 3600) {
  if (!path) return null;
  const { data } = await supabaseAdmin.storage.from(BUCKET).createSignedUrl(path, expiresIn);
  return data?.signedUrl ?? null;
}
