"use client";

import type { AnalyticsEvent, EventType } from "./events";

/**
 * Browser side of analytics. Anonymous by design:
 * - a random id per browser tab (sessionStorage), no cookies, nothing personal;
 * - off when the visitor asks not to be tracked (Global Privacy Control or Do
 *   Not Track) and for automated browsers;
 * - never on admin pages.
 * Failures are silent: tracking must never affect the shop.
 */

const ENDPOINT = "/api/events";
const SESSION_KEY = "nv_sid";
let memorySessionId: string | null = null;

function sessionId(): string {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    memorySessionId ??= crypto.randomUUID();
    return memorySessionId;
  }
}

export function trackingAllowed(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.globalPrivacyControl || nav.doNotTrack === "1" || nav.webdriver) return false;
  return !location.pathname.startsWith("/admin");
}

function device(): "mobile" | "desktop" {
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    matchMedia("(pointer: coarse)").matches
    ? "mobile"
    : "desktop";
}

/** Where the visit came from: another site's host name, never the full URL. */
function referrerHost(): string | null {
  try {
    const host = document.referrer ? new URL(document.referrer).host : "";
    return host && host !== location.host ? host.slice(0, 100) : null;
  } catch {
    return null;
  }
}

function utmSource(): string | null {
  return new URLSearchParams(location.search).get("utm_source")?.slice(0, 60) || null;
}

type Extra = Partial<Pick<AnalyticsEvent, "product_id" | "value" | "duration_ms" | "path">>;

function build(event: EventType, extra: Extra = {}): AnalyticsEvent {
  return {
    session_id: sessionId(),
    event,
    // Events sent on leaving a page pass the page they belong to.
    path: (extra.path ?? location.pathname).slice(0, 200),
    device: device(),
    referrer_host: event === "page_view" ? referrerHost() : null,
    utm_source: event === "page_view" ? utmSource() : null,
    product_id: extra.product_id ?? null,
    value: extra.value?.slice(0, 60) ?? null,
    duration_ms: extra.duration_ms ?? null,
  };
}

function send(events: AnalyticsEvent[], leavingPage = false) {
  const body = JSON.stringify(events);
  try {
    // sendBeacon survives the page closing; fetch+keepalive is the fallback.
    if (leavingPage && navigator.sendBeacon?.(ENDPOINT, new Blob([body], { type: "application/json" }))) {
      return;
    }
    void fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* never let tracking throw */
  }
}

// The same event for the same thing within a second is a double render or a
// double click, not a second view.
const DEDUPE_MS = 1000;
const lastSent = new Map<string, number>();

/** Records one event. Safe to call anywhere; does nothing when tracking is off. */
export function track(event: EventType, extra?: Extra, opts: { leavingPage?: boolean } = {}) {
  if (!trackingAllowed()) return;
  const key = `${event}|${extra?.product_id ?? ""}|${extra?.value ?? ""}|${extra?.path ?? location.pathname}`;
  const now = Date.now();
  if (event !== "product_dwell" && now - (lastSent.get(key) ?? 0) < DEDUPE_MS) return;
  lastSent.set(key, now);
  send([build(event, extra)], opts.leavingPage);
}
