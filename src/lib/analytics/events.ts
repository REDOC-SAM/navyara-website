import { z } from "zod";

/**
 * The analytics event contract, shared by the browser tracker, the /api/events
 * route and the dashboard. Mirrors the checks on public.analytics_events.
 */

export const EVENT_TYPES = [
  "page_view",
  "product_view",
  "product_dwell",
  "order_start",
  "category_filter",
  "instagram_click",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

/** Longest viewing time we record for one product view: 1 hour. */
export const MAX_DWELL_MS = 60 * 60 * 1000;

const shortText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((s) => s || null);

export const eventSchema = z
  .object({
    session_id: z.uuid(),
    event: z.enum(EVENT_TYPES),
    path: z.string().startsWith("/").max(200),
    product_id: shortText(64).nullish(),
    value: shortText(60).nullish(),
    duration_ms: z.number().int().min(0).max(MAX_DWELL_MS).nullish(),
    device: z.enum(["mobile", "desktop"]),
    referrer_host: shortText(100).nullish(),
    utm_source: shortText(60).nullish(),
  })
  .refine((e) => !["product_view", "product_dwell", "order_start"].includes(e.event) || e.product_id, {
    message: "product_id is required for product events",
  })
  .refine((e) => e.event !== "product_dwell" || typeof e.duration_ms === "number", {
    message: "duration_ms is required for product_dwell",
  });

/** A browser may send a few events in one request (sendBeacon on page exit). */
export const batchSchema = z.array(eventSchema).min(1).max(20);

export type AnalyticsEvent = z.output<typeof eventSchema>;

/** Row as stored, with the server-set timestamp. */
export type StoredEvent = AnalyticsEvent & { created_at: string };
