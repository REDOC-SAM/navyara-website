/** Upload checks that don't depend on the server, so they can be unit tested. */

export const PRODUCT_BUCKET = "product-images";
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

export type ImageKind = { ext: "jpg" | "png" | "webp" | "avif"; type: string };

/**
 * Works out the image type from the file's first bytes rather than trusting its
 * name or the browser's claim, so a script renamed to .jpg is rejected.
 */
export function sniffImage(bytes: Uint8Array): ImageKind | null {
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((b, i) => bytes[i] === b)) return { ext: "png", type: "image/png" };
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { ext: "webp", type: "image/webp" };
  if (ascii(4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(8, 12))) return { ext: "avif", type: "image/avif" };
  return null;
}

/** Only photos stored in this project's bucket (or the bundled samples) may be attached to a product. */
export function isOwnImageUrl(url: string, supabaseUrl: string | undefined) {
  // Bundled placeholder photos for the sample products (public/samples).
  if (/^\/samples\/sample-\d{2}\.jpg$/.test(url)) return true;
  if (!supabaseUrl) return false;
  const prefix = `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/${PRODUCT_BUCKET}/`;
  if (!url.startsWith(prefix)) return false;
  return /^[0-9a-f-]{36}\.(jpg|png|webp|avif)$/.test(url.slice(prefix.length));
}
