import "server-only";
import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Product, ProductInput } from "./types";

/**
 * Product storage. Uses Supabase when SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
 * are set (required on Vercel). Otherwise falls back to data/products.json and
 * public/uploads so the site runs locally with no accounts.
 */

const BUCKET = "product-images";
const DATA_FILE = path.join(process.cwd(), "data", "products.json");
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

let client: SupabaseClient | null = null;
function supabase(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  client ??= createClient(url, key, { auth: { persistSession: false } });
  return client;
}

export function usingSupabase() {
  return supabase() !== null;
}

async function readLocal(): Promise<Product[]> {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, "utf8")) as Product[];
  } catch {
    return [];
  }
}

async function writeLocal(products: Product[]) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(products, null, 2));
}

function sortProducts(products: Product[]) {
  return products.sort(
    (a, b) =>
      Number(b.featured) - Number(a.featured) ||
      b.created_at.localeCompare(a.created_at),
  );
}

export async function listProducts(opts: { includeHidden?: boolean } = {}) {
  const db = supabase();
  let products: Product[];
  if (db) {
    const { data, error } = await db.from("products").select("*");
    if (error) throw new Error(`Could not load products: ${error.message}`);
    products = data as Product[];
  } else {
    products = await readLocal();
  }
  if (!opts.includeHidden) products = products.filter((p) => p.status !== "hidden");
  return sortProducts(products);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getProduct(id: string): Promise<Product | null> {
  const db = supabase();
  if (db) {
    if (!UUID.test(id)) return null;
    const { data, error } = await db.from("products").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(`Could not load product: ${error.message}`);
    return (data as Product) ?? null;
  }
  return (await readLocal()).find((p) => p.id === id) ?? null;
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const product: Product = { ...input, id: randomUUID(), created_at: new Date().toISOString() };
  const db = supabase();
  if (db) {
    const { error } = await db.from("products").insert(product);
    if (error) throw new Error(`Could not save product: ${error.message}`);
  } else {
    await writeLocal([...(await readLocal()), product]);
  }
  return product;
}

export async function updateProduct(id: string, patch: Partial<ProductInput>) {
  const db = supabase();
  if (db) {
    const { error } = await db.from("products").update(patch).eq("id", id);
    if (error) throw new Error(`Could not update product: ${error.message}`);
    return;
  }
  const products = await readLocal();
  const i = products.findIndex((p) => p.id === id);
  if (i === -1) throw new Error("Product not found");
  products[i] = { ...products[i], ...patch };
  await writeLocal(products);
}

export async function deleteProduct(id: string) {
  const db = supabase();
  if (db) {
    const { error } = await db.from("products").delete().eq("id", id);
    if (error) throw new Error(`Could not delete product: ${error.message}`);
    return;
  }
  await writeLocal((await readLocal()).filter((p) => p.id !== id));
}

/**
 * Works out the image type from the file's first bytes rather than trusting the
 * name or the browser's claim, so a script renamed to .jpg is rejected.
 */
function sniffImage(bytes: Buffer): { ext: string; type: string } | null {
  const ascii = (start: number, end: number) => bytes.subarray(start, end).toString("ascii");
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return { ext: "png", type: "image/png" };
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { ext: "webp", type: "image/webp" };
  if (ascii(4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(8, 12))) return { ext: "avif", type: "image/avif" };
  return null;
}

/** Only photos stored by this site may be attached to a product. */
export function isOwnImageUrl(url: string) {
  if (/^\/uploads\/[0-9a-f-]{36}\.(jpg|png|webp|avif)$/.test(url)) return !usingSupabase();
  const base = process.env.SUPABASE_URL;
  return Boolean(base) && url.startsWith(`${base}/storage/v1/object/public/${BUCKET}/`);
}

/** Saves an uploaded image and returns its public URL. */
export async function uploadImage(file: File): Promise<string> {
  if (file.size > 8 * 1024 * 1024) throw new Error("Each photo must be under 8 MB");
  const bytes = Buffer.from(await file.arrayBuffer());
  const kind = sniffImage(bytes);
  if (!kind) throw new Error("Photos must be JPG, PNG, WebP or AVIF");
  const { ext } = kind;
  const name = `${randomUUID()}.${ext}`;

  const db = supabase();
  if (db) {
    const { error } = await db.storage
      .from(BUCKET)
      .upload(name, bytes, { contentType: kind.type, cacheControl: "31536000" });
    if (error) throw new Error(`Could not upload photo: ${error.message}`);
    return db.storage.from(BUCKET).getPublicUrl(name).data.publicUrl;
  }
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), bytes);
  return `/uploads/${name}`;
}
