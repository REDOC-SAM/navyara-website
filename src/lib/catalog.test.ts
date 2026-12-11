import { describe, expect, it } from "vitest";
import { applyFilter, availableTiers, categoryCovers, parseFilter } from "./catalog";
import type { Product } from "./types";

const product = (id: string, category: string, price: number, images: string[] = []): Product => ({
  id,
  name: id,
  category,
  price,
  compare_at_price: null,
  description: "",
  images,
  status: "available",
  featured: false,
  created_at: "2026-12-01T00:00:00Z",
});

const products = [
  product("a", "Earrings", 349, ["https://x/a.webp"]),
  product("b", "Earrings", 899),
  product("c", "Necklaces", 1499, ["https://x/c.webp"]),
  product("d", "Rings", 2500),
];

describe("parseFilter", () => {
  const cats = ["Earrings", "Necklaces", "Rings"];

  it("accepts a known category and tier", () => {
    expect(parseFilter({ category: "Earrings", under: "999" }, cats)).toEqual({ category: "Earrings", under: 999 });
  });

  it("ignores unknown categories, odd tiers and junk", () => {
    expect(parseFilter({ category: "<script>", under: "123" }, cats)).toEqual({ category: null, under: null });
    expect(parseFilter({ under: "abc" }, cats)).toEqual({ category: null, under: null });
  });

  it("takes the first value when a key repeats", () => {
    expect(parseFilter({ category: ["Rings", "Earrings"] }, cats).category).toBe("Rings");
  });
});

describe("applyFilter", () => {
  it("filters by category and price together", () => {
    expect(applyFilter(products, { category: "Earrings", under: 499 }).map((p) => p.id)).toEqual(["a"]);
    expect(applyFilter(products, { category: null, under: 999 }).map((p) => p.id)).toEqual(["a", "b"]);
    expect(applyFilter(products, { category: null, under: null })).toHaveLength(4);
  });
});

describe("categoryCovers", () => {
  it("lists each category once with its first photo and a count", () => {
    expect(categoryCovers(products)).toEqual([
      { category: "Earrings", image: "https://x/a.webp", count: 2 },
      { category: "Necklaces", image: "https://x/c.webp", count: 1 },
      { category: "Rings", image: undefined, count: 1 },
    ]);
  });
});

describe("availableTiers", () => {
  it("only offers tiers with pieces in them", () => {
    expect(availableTiers(products)).toEqual([
      { under: 499, count: 1 },
      { under: 999, count: 2 },
      { under: 1999, count: 3 },
    ]);
    expect(availableTiers([product("z", "Rings", 5000)])).toEqual([]);
  });
});
