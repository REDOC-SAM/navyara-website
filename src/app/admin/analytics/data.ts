import "server-only";
import { summarize } from "@/lib/analytics/summarize";
import { listAllProducts, listEvents } from "@/lib/store";

export const RANGES = [7, 30, 90] as const;

export function parseRange(value: string | undefined): (typeof RANGES)[number] {
  const n = Number(value);
  return (RANGES as readonly number[]).includes(n) ? (n as (typeof RANGES)[number]) : 30;
}

/** Loads events and products, and summarises them. Caller must be an admin. */
export async function loadSummary(days: number) {
  const [{ events, truncated }, products] = await Promise.all([listEvents(days), listAllProducts()]);
  return { summary: summarize(events, products, { days }), truncated };
}
