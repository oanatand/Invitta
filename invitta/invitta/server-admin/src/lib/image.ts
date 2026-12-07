/** Longest side kept for uploaded pictures: sharp on any screen, small enough to save in the invitation. */
export const MAX_SIDE = 2400;
/** Below this width a picture looks soft when it fills a phone or laptop screen. */
export const SHARP_WIDTH = 1600;

export type PreparedImage = { url: string; width: number; height: number; resized: boolean };

const readAsDataUrl = (f: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(f);
  });

/**
 * Turns a chosen file into the data URL stored in the invitation.
 * - Small files are stored untouched (no quality loss).
 * - Big photos (phone cameras: 4000+ px, several MB) are scaled down to MAX_SIDE and saved as a
 *   high-quality JPEG. Without this a single photo can exceed the request size limit and fail to save.
 * - Orientation from the phone's EXIF data is applied.
 */
export async function prepareImage(
  file: File,
  opts: { maxSide?: number; quality?: number; keepUnderBytes?: number; png?: boolean } = {},
): Promise<PreparedImage> {
  const maxSide = opts.maxSide ?? MAX_SIDE;
  const quality = opts.quality ?? 0.9;
  const keepUnder = opts.keepUnderBytes ?? 1.5 * 1024 * 1024;
  const original = await readAsDataUrl(file);
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // Format the browser cannot decode (e.g. HEIC): store as-is, the picker will say it did not load.
    return { url: original, width: 0, height: 0, resized: false };
  }
  const { width, height } = bmp;
  const scale = Math.min(1, maxSide / Math.max(width, height));
  const heavy = file.size > keepUnder;
  if (scale === 1 && !heavy) {
    bmp.close();
    return { url: original, width, height, resized: false };
  }
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bmp.close();
    return { url: original, width, height, resized: false };
  }
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  // Icons and logos keep their transparent background: a PNG stays a PNG.
  const url = opts.png && file.type === "image/png" ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", quality);
  // Never make a file bigger than it was while keeping its size.
  if (scale === 1 && url.length > original.length) return { url: original, width, height, resized: false };
  return { url, width: w, height: h, resized: true };
}
