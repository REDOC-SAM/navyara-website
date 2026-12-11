import "server-only";
import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { env, hasSupabase } from "./env";
import { MAX_UPLOAD_BYTES, PRODUCT_BUCKET, isOwnImageUrl, sniffImage } from "./images";
import { createPublicClient, createSessionClient } from "./supabase/server";
import type { StoredEvent } from "./analytics/events";
import type { Product, ProductInput } from "./types";

/**
 * Product data access.
 *
 * - Shop reads use the anonymous client: RLS returns only non-hidden products.
 * - Admin reads and all writes use the signed-in user's client: RLS allows them
 *   only for admins with a two-factor session.
 * - Without Supabase configured, the shop shows data/products.json read-only
 *   (demo mode) and the admin is unavailable.
 */

const DEMO_FILE = path.join(process.cwd(), "data", "products.json");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function readDemo(): Promise<Product[]> {
  return JSON.parse(await fs.readFile(DEMO_FILE, "utf8")) as Product[];
}

function sortProducts(products: Product[]) {
  return products.sort(
    (a, b) => Number(b.featured) - Number(a.featured) || b.created_at.localeCompare(a.created_at),
  );
}

function fail(action: string, message: string): never {
  throw new Error(`Could not ${action}: ${message}`);
}

/* ---------- Shop (public) ---------- */

export async function listVisibleProducts(): Promise<Product[]> {
  if (!hasSupabase()) return sortProducts((await readDemo()).filter((p) => p.status !== "hidden"));
  const { data, error } = await createPublicClient().from("products").select("*");
  if (error) fail("load products", error.message);
  return sortProducts(data as Product[]);
}

export async function getVisibleProduct(id: string): Promise<Product | null> {
  if (!hasSupabase()) {
    return (await readDemo()).find((p) => p.id === id && p.status !== "hidden") ?? null;
  }
  if (!UUID.test(id)) return null;
  const { data, error } = await createPublicClient().from("products").select("*").eq("id", id).maybeSingle();
  if (error) fail("load product", error.message);
  return (data as Product | null) ?? null;
}

/* ---------- Admin (session, RLS-enforced) ---------- */

export async function listAllProducts(): Promise<Product[]> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.from("products").select("*");
  if (error) fail("load products", error.message);
  return sortProducts(data as Product[]);
}

export async function getProduct(id: string): Promise<Product | null> {
  if (!UUID.test(id)) return null;
  const supabase = await createSessionClient();
  const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  if (error) fail("load product", error.message);
  return (data as Product | null) ?? null;
}

export async function createProduct(input: ProductInput): Promise<string> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.from("products").insert(input).select("id").single();
  if (error) fail("save product", error.message);
  return data.id as string;
}

export async function updateProduct(id: string, patch: Partial<ProductInput>) {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.from("products").update(patch).eq("id", id).select("id");
  if (error) fail("update product", error.message);
  // RLS hides rows you may not change, so "no rows" means missing or not allowed.
  if (!data?.length) fail("update product", "it doesn't exist or you don't have access");
}

export async function deleteProduct(id: string) {
  const supabase = await createSessionClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) fail("delete product", error.message);
}

/* ---------- Analytics (admin read, RLS-enforced) ---------- */

/** Most events loaded into one dashboard view; beyond this, move to SQL views. */
export const MAX_EVENTS = 50_000;

export async function listEvents(days: number): Promise<{ events: StoredEvent[]; truncated: boolean }> {
  const since = new Date(Date.now() - days * 86_400_000).toISOString();
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("analytics_events")
    .select("session_id,event,path,product_id,value,duration_ms,device,referrer_host,utm_source,created_at")
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(MAX_EVENTS);
  if (error) fail("load analytics", error.message);
  return { events: data as StoredEvent[], truncated: data.length >= MAX_EVENTS };
}

export function ownsImage(url: string) {
  return isOwnImageUrl(url, env().NEXT_PUBLIC_SUPABASE_URL);
}

/** Checks and stores an uploaded photo, returning its public URL. */
export async function uploadImage(file: File): Promise<string> {
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Each photo must be under 8 MB");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = sniffImage(bytes);
  if (!kind) throw new Error("Photos must be JPG, PNG, WebP or AVIF");

  const name = `${randomUUID()}.${kind.ext}`;
  const supabase = await createSessionClient();
  const { error } = await supabase.storage
    .from(PRODUCT_BUCKET)
    .upload(name, bytes, { contentType: kind.type, cacheControl: "31536000", upsert: false });
  if (error) fail("upload photo", error.message);
  return supabase.storage.from(PRODUCT_BUCKET).getPublicUrl(name).data.publicUrl;
}
