/** Reads a file as a data URL. */
export const readFileAsDataUrl = (f: File) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = rej;
    r.readAsDataURL(f);
  });

/**
 * Re-encodes an image in the browser so uploads stay small (server requests on Vercel
 * are capped at ~4.5 MB). Also strips metadata such as photo location.
 */
export async function compressImage(
  file: File,
  {
    maxSize = 1600,
    type = "image/jpeg",
    quality = 0.82,
  }: { maxSize?: number; type?: "image/jpeg" | "image/webp" | "image/png"; quality?: number } = {},
): Promise<string> {
  const src = await readFileAsDataUrl(file);
  const img = new Image();
  img.src = src;
  await img.decode();
  const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not process image");
  if (type === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
  }
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL(type, quality);
}
