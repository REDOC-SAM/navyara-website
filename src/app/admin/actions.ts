"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { attemptLogin, endSession, requireAdmin } from "@/lib/auth";
import {
  createProduct,
  deleteProduct,
  getProduct,
  isOwnImageUrl,
  updateProduct,
  uploadImage,
} from "@/lib/store";
import type { ProductInput, ProductStatus } from "@/lib/types";

/*
 * Every action re-checks the admin session itself: server actions are public
 * HTTP endpoints, so the page they sit on is not a security boundary.
 * Next.js also rejects action calls whose Origin doesn't match the site (CSRF).
 */

export type FormState = { error?: string } | undefined;

const STATUSES: ProductStatus[] = ["available", "sold_out", "hidden"];
const MAX_IMAGES = 8;

function refreshSite(id?: string) {
  revalidatePath("/");
  revalidatePath("/admin");
  if (id) revalidatePath(`/product/${id}`);
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const password = String(form.get("password") ?? "").slice(0, 256);
  // A short delay on every attempt slows down guessing.
  await new Promise((r) => setTimeout(r, 400));
  const result = await attemptLogin(password);
  if (result === "locked") return { error: "Too many attempts. Try again in 15 minutes." };
  if (result === "wrong") return { error: "Wrong password" };
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

/* ---------- Input parsing ---------- */

function text(form: FormData, key: string, label: string, max: number, required = false) {
  const value = String(form.get(key) ?? "")
    // Strip control characters other than newline and tab.
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "")
    .trim();
  if (required && !value) throw new Error(`${label} is required`);
  if (value.length > max) throw new Error(`${label} must be ${max} characters or fewer`);
  return value;
}

function price(form: FormData, key: string, label: string, required: boolean) {
  const raw = String(form.get(key) ?? "").trim();
  if (!raw) {
    if (required) throw new Error(`${label} is required`);
    return null;
  }
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 0 || n > 10_000_000) {
    throw new Error(`${label} must be a whole number of rupees`);
  }
  return n;
}

function status(form: FormData): ProductStatus {
  const s = String(form.get("status") ?? "") as ProductStatus;
  if (!STATUSES.includes(s)) throw new Error("Pick an availability");
  return s;
}

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}

/* ---------- Product actions ---------- */

/** Create (no id) or update (with id) a product from the full product form. */
export async function saveProduct(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(form.get("id") ?? "") || null;
  let savedId: string;
  try {
    const kept = form.getAll("existingImages").map(String);
    if (!kept.every(isOwnImageUrl)) throw new Error("Unknown photo address");

    const uploads = form
      .getAll("newImages")
      .filter((f): f is File => f instanceof File && f.size > 0);
    if (kept.length + uploads.length > MAX_IMAGES) {
      throw new Error(`Up to ${MAX_IMAGES} photos per product`);
    }

    const input: ProductInput = {
      name: text(form, "name", "Name", 120, true),
      category: text(form, "category", "Category", 60, true),
      price: price(form, "price", "Price", true)!,
      compare_at_price: price(form, "compare_at_price", "Original price", false),
      description: text(form, "description", "Description", 2000),
      images: [...kept, ...(await Promise.all(uploads.map(uploadImage)))],
      status: status(form),
      featured: form.get("featured") === "on",
    };

    if (id) {
      if (!(await getProduct(id))) throw new Error("This product no longer exists");
      await updateProduct(id, input);
      savedId = id;
    } else {
      savedId = (await createProduct(input)).id;
    }
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refreshSite(savedId);
  redirect("/admin?saved=1");
}

/** Price and availability change from the product list. */
export async function quickUpdate(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  try {
    if (!(await getProduct(id))) throw new Error("This product no longer exists");
    await updateProduct(id, {
      price: price(form, "price", "Price", true)!,
      status: status(form),
    });
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refreshSite(id);
  return {};
}

export async function removeProduct(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  await deleteProduct(id);
  refreshSite(id);
  redirect("/admin");
}
