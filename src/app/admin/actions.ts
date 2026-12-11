"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import {
  createProduct,
  deleteProduct,
  ownsImage,
  updateProduct,
  uploadImage,
} from "@/lib/store";
import {
  formToObject,
  idSchema,
  parse,
  productSchema,
  quickUpdateSchema,
} from "@/lib/validation";

/*
 * Product actions. Server actions are public HTTP endpoints, so each one checks
 * the session itself, and the database checks again with Row Level Security.
 * Next.js rejects action calls whose Origin doesn't match the site (CSRF).
 */

export type FormState = { error?: string } | undefined;

function refreshSite(id?: string) {
  revalidatePath("/");
  revalidatePath("/admin");
  if (id) revalidatePath(`/product/${id}`);
}

function message(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}

/** Create (no id) or update (with id) a product from the full product form. */
export async function saveProduct(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();

  const uploads = form
    .getAll("newImages")
    .filter((f): f is File => f instanceof File && f.size > 0);
  const input = parse(productSchema, {
    ...formToObject(form, ["existingImages"]),
    newImageCount: uploads.length,
  });
  if (!input.ok) return { error: input.error };

  const { id, existingImages, newImageCount, ...fields } = input.data;
  void newImageCount; // only used by the schema's photo-count check
  if (!existingImages.every(ownsImage)) return { error: "Unknown photo address" };

  let savedId: string;
  try {
    const uploaded = await Promise.all(uploads.map(uploadImage));
    const product = { ...fields, images: [...existingImages, ...uploaded] };
    if (id) {
      await updateProduct(id, product);
      savedId = id;
    } else {
      savedId = await createProduct(product);
    }
  } catch (e) {
    return { error: message(e) };
  }
  refreshSite(savedId);
  redirect("/admin?saved=1");
}

/** Price and availability change from the product list. */
export async function quickUpdate(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const input = parse(quickUpdateSchema, formToObject(form));
  if (!input.ok) return { error: input.error };
  const { id, ...patch } = input.data;
  try {
    await updateProduct(id, patch);
  } catch (e) {
    return { error: message(e) };
  }
  refreshSite(id);
  return {};
}

export async function removeProduct(form: FormData) {
  await requireAdmin();
  const input = parse(idSchema, formToObject(form));
  if (!input.ok) return;
  await deleteProduct(input.data.id);
  refreshSite(input.data.id);
  redirect("/admin");
}
