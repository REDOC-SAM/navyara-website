import { describe, expect, it } from "vitest";
import { catalogueRows, csvCell, toCsv } from "./csv";
import type { Product } from "./types";

describe("csvCell", () => {
  it("quotes and escapes quotes", () => {
    expect(csvCell('Ring "Aria"')).toBe('"Ring ""Aria"""');
    expect(csvCell(499)).toBe('"499"');
    expect(csvCell(null)).toBe('""');
  });

  it("neutralises spreadsheet formulas in text", () => {
    expect(csvCell('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"');
    expect(csvCell("+91")).toBe('"\'+91"');
    expect(csvCell("@sum")).toBe('"\'@sum"');
    expect(csvCell("-5")).toBe('"\'-5"');
  });

  it("leaves negative numbers alone", () => {
    expect(csvCell(-5)).toBe('"-5"');
  });
});

describe("toCsv", () => {
  it("adds a byte-order mark and uses Windows line endings", () => {
    expect(toCsv([["a"], ["b"]])).toBe('\uFEFF"a"\r\n"b"');
  });
});

describe("catalogueRows", () => {
  const product: Product = {
    id: "0b7c3a0e-1d5f-4f6a-9a51-6d2f7f0c9b11",
    name: "Pearl drop earrings",
    category: "Earrings",
    price: 499,
    compare_at_price: null,
    description: "Anti-tarnish",
    images: ["https://x.supabase.co/a.jpg", "https://x.supabase.co/b.jpg"],
    status: "hidden",
    featured: true,
    created_at: "2026-12-10T08:00:00Z",
  };

  it("has a header and one row per product, hidden ones included", () => {
    const rows = catalogueRows([product]);
    expect(rows).toHaveLength(2);
    expect(rows[1]).toEqual([
      "Pearl drop earrings",
      "Earrings",
      499,
      null,
      "hidden",
      "yes",
      "Anti-tarnish",
      "https://x.supabase.co/a.jpg | https://x.supabase.co/b.jpg",
      "2026-12-10",
      product.id,
    ]);
    expect(rows[0]).toHaveLength(rows[1].length);
  });
});
