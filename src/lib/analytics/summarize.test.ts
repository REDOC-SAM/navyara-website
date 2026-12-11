import { describe, expect, it } from "vitest";
import { batchSchema, type StoredEvent } from "./events";
import { sourceName, summarize, type ProductRef } from "./summarize";

const NOW = new Date("2026-12-11T12:00:00+05:30");
const S = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

let clock = NOW.getTime() - 3_600_000;
function ev(session: number, event: StoredEvent["event"], extra: Partial<StoredEvent> = {}): StoredEvent {
  clock += 1000;
  return {
    session_id: S(session),
    event,
    path: "/",
    device: "mobile",
    product_id: null,
    value: null,
    duration_ms: null,
    referrer_host: null,
    utm_source: null,
    created_at: new Date(clock).toISOString(),
    ...extra,
  };
}

const products: ProductRef[] = [
  { id: "ring", name: "Ring", category: "Rings", status: "available" },
  { id: "chain", name: "Chain", category: "Necklaces", status: "available" },
];

describe("summarize", () => {
  const events: StoredEvent[] = [
    ev(1, "page_view", { referrer_host: "l.instagram.com" }),
    ev(1, "product_view", { product_id: "ring" }),
    ev(1, "product_dwell", { product_id: "ring", duration_ms: 30_000 }),
    ev(1, "product_view", { product_id: "chain" }),
    ev(1, "order_start", { product_id: "ring", value: "whatsapp_mobile" }),
    ev(2, "page_view", { device: "desktop" }),
    ev(2, "product_view", { product_id: "ring", device: "desktop" }),
    ev(2, "product_dwell", { product_id: "ring", duration_ms: 10_000, device: "desktop" }),
    ev(2, "product_view", { product_id: "chain", device: "desktop" }),
    ev(2, "category_filter", { value: "Rings", device: "desktop" }),
    ev(3, "page_view", { utm_source: "instagram" }),
    ev(3, "product_view", { product_id: "gone" }),
  ];
  const s = summarize(events, products, { days: 7, now: NOW });

  it("counts totals per visitor and event", () => {
    expect(s.totals).toEqual({
      visitors: 3,
      pageViews: 3,
      productViews: 5,
      orderStarts: 1,
      conversion: 1 / 3,
      avgViewMs: 20_000,
    });
  });

  it("ranks products with views, viewers, time and order rate", () => {
    const ring = s.products.find((p) => p.id === "ring")!;
    expect(s.products[0].id).toBe("ring");
    expect(ring).toMatchObject({ views: 2, uniqueViewers: 2, avgViewMs: 20_000, orderStarts: 1, orderRate: 0.5 });
    expect(s.products.find((p) => p.id === "gone")?.name).toBe("Deleted product");
  });

  it("finds products viewed in the same visit", () => {
    expect(s.viewedTogether).toEqual([{ a: "chain", b: "ring", sessions: 2 }]);
  });

  it("fills every day in the range, in India time", () => {
    expect(s.daily).toHaveLength(7);
    expect(s.daily.at(-1)).toMatchObject({ date: "2026-12-11", visitors: 3, productViews: 5, orderStarts: 1 });
    expect(s.daily[0]).toMatchObject({ visitors: 0 });
  });

  it("splits devices, sources, categories and order channels", () => {
    expect(s.devices).toEqual({ mobile: 2, desktop: 1 });
    expect(s.sources).toEqual([
      { source: "Instagram", visitors: 2 },
      { source: "Direct / unknown", visitors: 1 },
    ]);
    expect(s.categories).toEqual([{ category: "Rings", clicks: 1 }]);
    expect(s.orderChannels).toEqual([{ channel: "whatsapp_mobile", count: 1 }]);
  });

  it("handles no data", () => {
    const empty = summarize([], products, { days: 30, now: NOW });
    expect(empty.totals.conversion).toBe(0);
    expect(empty.products).toEqual([]);
    expect(empty.daily).toHaveLength(30);
  });

  it("flags looked-not-bought products and hidden gems", () => {
    const many: StoredEvent[] = [];
    for (let i = 0; i < 20; i++) many.push(ev(100 + i, "product_view", { product_id: "chain" }));
    for (let i = 0; i < 4; i++) {
      many.push(ev(200 + i, "product_view", { product_id: "ring" }));
      many.push(ev(200 + i, "order_start", { product_id: "ring" }));
    }
    const r = summarize(many, products, { days: 7, now: NOW });
    expect(r.insights.lookedNotBought.map((p) => p.id)).toEqual(["chain"]);
    expect(r.insights.hiddenGems.map((p) => p.id)).toEqual(["ring"]);
  });
});

describe("sourceName", () => {
  it.each([
    [{ referrer_host: "l.instagram.com", utm_source: null }, "Instagram"],
    [{ referrer_host: null, utm_source: "fb" }, "Facebook"],
    [{ referrer_host: "www.example.com", utm_source: null }, "example.com"],
    [{ referrer_host: null, utm_source: null }, "Direct / unknown"],
  ])("%o → %s", (input, expected) => expect(sourceName(input)).toBe(expected));
});

describe("event schema", () => {
  const base = { session_id: S(1), path: "/", device: "mobile" };

  it("accepts a valid batch", () => {
    expect(batchSchema.safeParse([{ ...base, event: "page_view" }]).success).toBe(true);
  });

  it.each([
    ["unknown event", { ...base, event: "purchase" }],
    ["product event without product", { ...base, event: "product_view" }],
    ["dwell without duration", { ...base, event: "product_dwell", product_id: "x" }],
    ["absurd duration", { ...base, event: "product_dwell", product_id: "x", duration_ms: 99_999_999 }],
    ["external path", { ...base, event: "page_view", path: "https://evil.example" }],
    ["bad session id", { ...base, session_id: "me", event: "page_view" }],
  ])("rejects %s", (_, event) => {
    expect(batchSchema.safeParse([event]).success).toBe(false);
  });

  it("caps batch size", () => {
    expect(batchSchema.safeParse(Array(21).fill({ ...base, event: "page_view" })).success).toBe(false);
  });
});
