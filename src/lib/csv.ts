import type { Product } from "./types";

export type CsvValue = string | number | boolean | null | undefined;

/**
 * One spreadsheet cell: always quoted, and text starting with =, +, -, @ (or a
 * tab/return) gets a leading apostrophe so Excel or Sheets never runs it as a
 * formula ("CSV injection").
 */
export function csvCell(v: CsvValue): string {
  if (v === null || v === undefined) return '""';
  const s = String(v);
  const safe = typeof v === "string" && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** Rows to CSV text, with a byte-order mark so Excel reads ₹ and accents correctly. */
export function toCsv(rows: CsvValue[][]): string {
  return `﻿${rows.map((r) => r.map(csvCell).join(",")).join("\r\n")}`;
}

/** The whole catalogue, one product per row, including hidden pieces. */
export function catalogueRows(products: Product[]): CsvValue[][] {
  return [
    [
      "Name",
      "Category",
      "Price (₹)",
      "Original price (₹)",
      "Status",
      "Featured",
      "Description",
      "Photos",
      "Added",
      "ID",
    ],
    ...products.map((p) => [
      p.name,
      p.category,
      p.price,
      p.compare_at_price,
      p.status,
      p.featured ? "yes" : "no",
      p.description,
      p.images.join(" | "),
      p.created_at.slice(0, 10),
      p.id,
    ]),
  ];
}
