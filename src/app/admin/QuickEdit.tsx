"use client";

import { useActionState, useEffect, useState } from "react";
import type { ProductStatus } from "@/lib/types";
import { quickUpdate } from "./actions";

export const statusLabels: Record<ProductStatus, string> = {
  available: "In stock",
  sold_out: "Sold out",
  hidden: "Hidden",
};

export function QuickEdit({ id, price, status }: { id: string; price: number; status: ProductStatus }) {
  const [state, action, pending] = useActionState(quickUpdate, undefined);
  const [dirty, setDirty] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (state && !state.error) {
      setDirty(false);
      setJustSaved(true);
      const t = setTimeout(() => setJustSaved(false), 2000);
      return () => clearTimeout(t);
    }
  }, [state]);

  return (
    <form action={action} onChange={() => setDirty(true)} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <label className="flex items-center rounded-[2px] border border-line bg-cream px-2 focus-within:border-gold">
        <span className="text-sm text-muted">₹</span>
        <input
          name="price"
          type="number"
          min={0}
          step={1}
          defaultValue={price}
          aria-label="Price in rupees"
          className="w-20 bg-transparent px-1 py-2 text-sm outline-none"
        />
      </label>
      <select
        name="status"
        defaultValue={status}
        aria-label="Availability"
        className="rounded-[2px] border border-line bg-cream px-2 py-2 text-sm outline-none focus:border-gold"
      >
        {Object.entries(statusLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <button
        disabled={!dirty || pending}
        className="w-16 rounded-[2px] bg-silk-deep py-2 text-sm font-medium text-ivory hover:bg-silk disabled:bg-line disabled:text-muted"
      >
        {pending ? "…" : justSaved ? "Saved" : "Save"}
      </button>
      {state?.error && <span className="text-xs text-red-700">{state.error}</span>}
    </form>
  );
}
