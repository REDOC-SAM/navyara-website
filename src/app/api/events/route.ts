import { NextResponse, type NextRequest } from "next/server";
import { batchSchema } from "@/lib/analytics/events";
import { hasSupabase } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";

/**
 * Receives analytics events from the shop. Always answers 204 so tracking can
 * never break a page or tell a visitor anything. Bad input is dropped.
 */

const MAX_BODY_BYTES = 16 * 1024;
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|lighthouse/i;

// Best-effort flood guard per server instance: 120 events per minute per IP.
// The IP is used only here, in memory, and never stored.
const WINDOW_MS = 60_000;
const LIMIT = 120;
const recent = new Map<string, { count: number; reset: number }>();

function allow(ip: string, n: number) {
  const now = Date.now();
  const r = recent.get(ip);
  if (!r || r.reset < now) {
    if (recent.size > 5000) recent.clear();
    recent.set(ip, { count: n, reset: now + WINDOW_MS });
    return true;
  }
  r.count += n;
  return r.count <= LIMIT;
}

const done = () => new NextResponse(null, { status: 204 });

export async function POST(request: NextRequest) {
  // Same-site only: browsers send Origin on POST, including from sendBeacon.
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) return done();
  if (BOT.test(request.headers.get("user-agent") ?? "")) return done();

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return done();

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return done();
  }
  const parsed = batchSchema.safeParse(body);
  if (!parsed.success) return done();

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!allow(ip, parsed.data.length)) return done();

  // Demo mode has nowhere to store events.
  if (!hasSupabase()) return done();

  const { error } = await createPublicClient().from("analytics_events").insert(parsed.data);
  if (error) console.error("analytics insert failed:", error.message);
  return done();
}
