import type { Product } from "./types";

/** Price ceilings offered as "Shop by price" tiles, in rupees. */
export const PRICE_TIERS = [499, 999, 1999] as const;
export type PriceTier = (typeof PRICE_TIERS)[number];

export type CatalogFilter = { category: string | null; under: PriceTier | null };

/**
 * Reads filters from the URL (`?category=Earrings&under=999`). Anything that
 * isn't a real category or one of the offered tiers is ignored, so links can't
 * produce odd states.
 */
export function parseFilter(
  params: Record<string, string | string[] | undefined>,
  categories: readonly string[],
): CatalogFilter {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const category = one(params.category);
  const under = Number(one(params.under));
  return {
    category: category && categories.includes(category) ? category : null,
    under: (PRICE_TIERS as readonly number[]).includes(under) ? (under as PriceTier) : null,
  };
}

export function applyFilter(products: Product[], { category, under }: CatalogFilter): Product[] {
  return products.filter(
    (p) => (!category || p.category === category) && (under === null || p.price <= under),
  );
}

/** Categories in first-seen order, each with a cover photo (its first product photo, if any). */
export function categoryCovers(products: Product[]): { category: string; image?: string; count: number }[] {
  const map = new Map<string, { image?: string; count: number }>();
  for (const p of products) {
    const entry = map.get(p.category) ?? { count: 0 };
    entry.count += 1;
    entry.image ??= p.images[0];
    map.set(p.category, entry);
  }
  return [...map].map(([category, v]) => ({ category, ...v }));
}

/** Tiers that would show at least one piece. */
export function availableTiers(products: Product[]): { under: PriceTier; count: number }[] {
  return PRICE_TIERS.map((under) => ({ under, count: products.filter((p) => p.price <= under).length })).filter(
    (t) => t.count > 0,
  );
}
