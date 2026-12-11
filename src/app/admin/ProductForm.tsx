"use client";

import { useActionState, useRef, useState } from "react";
import { categories } from "@/lib/site";
import type { Product } from "@/lib/types";
import { removeProduct, saveProduct } from "./actions";
import { statusLabels } from "./QuickEdit";

const MAX_SIDE = 1600;

/** Shrinks a photo to at most 1600px and re-encodes it as WebP, so uploads stay small. */
async function compress(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.85));
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file;
  }
}

const field =
  "mt-1.5 w-full rounded-[2px] border border-line bg-cream px-3 py-2.5 outline-none focus:border-gold";

export function ProductForm({ product }: { product?: Product }) {
  const [state, action, pending] = useActionState(saveProduct, undefined);
  const [existing, setExisting] = useState<string[]>(product?.images ?? []);
  const [previews, setPreviews] = useState<string[]>([]);
  const [preparing, setPreparing] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const files = Array.from(input.files ?? []);
    setPreparing(true);
    const small = await Promise.all(files.map(compress));
    const dt = new DataTransfer();
    small.forEach((f) => dt.items.add(f));
    input.files = dt.files;
    previews.forEach(URL.revokeObjectURL);
    setPreviews(small.map((f) => URL.createObjectURL(f)));
    setPreparing(false);
  }

  const knownCategories = categories as readonly string[];
  const customCategory = product && !knownCategories.includes(product.category) ? product.category : null;

  return (
    <div>
      <form action={action} className="space-y-6 rounded-[4px] border border-line bg-pearl p-6">
        {product && <input type="hidden" name="id" value={product.id} />}

        <div>
          <label className="text-sm font-medium" htmlFor="name">Name</label>
          <input id="name" name="name" required defaultValue={product?.name} className={field} placeholder="e.g. Pearl drop earrings" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium" htmlFor="category">Category</label>
            <select id="category" name="category" required defaultValue={product?.category ?? ""} className={field}>
              <option value="" disabled>Choose…</option>
              {customCategory && <option value={customCategory}>{customCategory}</option>}
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium" htmlFor="status">Availability</label>
            <select id="status" name="status" defaultValue={product?.status ?? "available"} className={field}>
              {Object.entries(statusLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <p className="mt-1 text-xs text-muted">Hidden pieces don&apos;t appear on the website.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium" htmlFor="price">Price (₹)</label>
            <input id="price" name="price" type="number" min={0} step={1} required defaultValue={product?.price} className={field} />
          </div>
          <div>
            <label className="text-sm font-medium" htmlFor="compare_at_price">Original price (₹, optional)</label>
            <input id="compare_at_price" name="compare_at_price" type="number" min={0} step={1} defaultValue={product?.compare_at_price ?? ""} className={field} />
            <p className="mt-1 text-xs text-muted">If higher than the price, shown crossed out with a Sale tag.</p>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium" htmlFor="description">Description</label>
          <textarea id="description" name="description" rows={4} defaultValue={product?.description} className={field} placeholder="Material, size, how to style it…" />
        </div>

        <div>
          <p className="text-sm font-medium">Photos</p>
          <p className="text-xs text-muted">The first photo is the one shown in the shop grid.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {existing.map((src, i) => (
              <div key={src} className="relative">
                <input type="hidden" name="existingImages" value={src} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-28 w-24 rounded-[2px] object-cover" />
                <div className="absolute inset-x-1 bottom-1 flex justify-between">
                  {i > 0 ? (
                    <button type="button" title="Make first" onClick={() => setExisting([src, ...existing.filter((s) => s !== src)])} className="rounded bg-pearl/90 px-1.5 text-xs">★</button>
                  ) : <span />}
                  <button type="button" title="Remove" onClick={() => setExisting(existing.filter((s) => s !== src))} className="rounded bg-pearl/90 px-1.5 text-xs text-red-700">✕</button>
                </div>
              </div>
            ))}
            {previews.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" className="h-28 w-24 rounded-[2px] object-cover ring-2 ring-gold" />
            ))}
          </div>
          <input
            ref={fileInput}
            type="file"
            name="newImages"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            onChange={onFiles}
            className="mt-3 block text-sm file:mr-3 file:rounded-[2px] file:border-0 file:bg-sand file:px-4 file:py-2 file:text-sm file:font-medium"
          />
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="featured" defaultChecked={product?.featured} className="h-4 w-4 accent-[var(--gold-deep)]" />
          Feature this piece (shown first)
        </label>

        {state?.error && <p className="rounded-[2px] bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>}

        <button
          disabled={pending || preparing}
          className="w-full rounded-[2px] bg-silk-deep py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-cream hover:bg-silk disabled:opacity-60"
        >
          {preparing ? "Preparing photos…" : pending ? "Saving…" : product ? "Save changes" : "Add to shop"}
        </button>
      </form>

      {product && (
        <form
          action={removeProduct}
          onSubmit={(e) => {
            if (!confirm(`Delete "${product.name}" permanently?`)) e.preventDefault();
          }}
          className="mt-6 text-center"
        >
          <input type="hidden" name="id" value={product.id} />
          <button className="text-sm text-red-700 hover:underline">Delete this product</button>
        </form>
      )}
    </div>
  );
}
