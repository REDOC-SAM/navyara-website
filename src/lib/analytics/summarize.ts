import type { StoredEvent } from "./events";

/**
 * Turns raw events into the numbers on the admin analytics page. Pure and
 * unit-tested (summarize.test.ts). Runs on the server over the selected date
 * range; fine for a small shop. If volume grows, move the same maths into SQL
 * views (see docs/adr/0006-first-party-analytics.md).
 */

export type ProductRef = { id: string; name: string; category: string; status: string };

export type ProductStats = {
  id: string;
  name: string;
  category: string;
  status: string;
  views: number;
  uniqueViewers: number;
  avgViewMs: number;
  orderStarts: number;
  /** Visitors who started an order ÷ visitors who viewed it. */
  orderRate: number;
};

export type Summary = {
  days: number;
  totals: {
    visitors: number;
    pageViews: number;
    productViews: number;
    orderStarts: number;
    /** Visitors who started at least one order ÷ all visitors. */
    conversion: number;
    avgViewMs: number;
  };
  daily: { date: string; visitors: number; productViews: number; orderStarts: number }[];
  products: ProductStats[];
  viewedTogether: { a: string; b: string; sessions: number }[];
  insights: {
    /** Lots of interest, few orders: check price, photos or description. */
    lookedNotBought: ProductStats[];
    /** Few views but those viewers order: worth featuring. */
    hiddenGems: ProductStats[];
  };
  devices: Record<"mobile" | "desktop", number>;
  sources: { source: string; visitors: number }[];
  categories: { category: string; clicks: number }[];
  orderChannels: { channel: string; count: number }[];
};

const TIME_ZONE = "Asia/Kolkata";
const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }); // YYYY-MM-DD

const ratio = (a: number, b: number) => (b === 0 ? 0 : a / b);
const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((s, x) => s + x, 0) / xs.length) : 0);

function countBy<T>(items: T[], key: (t: T) => string | null | undefined) {
  const m = new Map<string, number>();
  for (const item of items) {
    const k = key(item);
    if (k) m.set(k, (m.get(k) ?? 0) + 1);
  }
  return m;
}

function sortedEntries(m: Map<string, number>) {
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

/** Friendly traffic-source name from a referrer host or utm_source. */
export function sourceName(e: Pick<StoredEvent, "referrer_host" | "utm_source">): string {
  const raw = (e.utm_source || e.referrer_host || "").toLowerCase();
  if (!raw) return "Direct / unknown";
  if (raw.includes("instagram")) return "Instagram";
  if (raw.includes("facebook") || raw === "fb") return "Facebook";
  if (raw.includes("whatsapp") || raw === "wa.me") return "WhatsApp";
  if (raw.includes("google")) return "Google";
  return raw.replace(/^www\./, "");
}

export function summarize(
  events: StoredEvent[],
  products: ProductRef[],
  opts: { days: number; now?: Date },
): Summary {
  const now = opts.now ?? new Date();
  const byId = new Map(products.map((p) => [p.id, p]));
  const sessions = new Set(events.map((e) => e.session_id));
  const of = (type: StoredEvent["event"]) => events.filter((e) => e.event === type);

  const pageViews = of("page_view");
  const productViews = of("product_view");
  const dwells = of("product_dwell");
  const orders = of("order_start");
  const orderingSessions = new Set(orders.map((e) => e.session_id));

  /* Daily trend, including days with no activity. */
  const daily = new Map<string, { visitors: Set<string>; productViews: number; orderStarts: number }>();
  for (let i = opts.days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86_400_000);
    daily.set(dayKey.format(d), { visitors: new Set(), productViews: 0, orderStarts: 0 });
  }
  for (const e of events) {
    const day = daily.get(dayKey.format(new Date(e.created_at)));
    if (!day) continue;
    day.visitors.add(e.session_id);
    if (e.event === "product_view") day.productViews++;
    if (e.event === "order_start") day.orderStarts++;
  }

  /* Per product. */
  const productIds = new Set(
    [...productViews, ...orders, ...dwells].map((e) => e.product_id).filter((id): id is string => !!id),
  );
  const productStats: ProductStats[] = [...productIds].map((id) => {
    const views = productViews.filter((e) => e.product_id === id);
    const viewers = new Set(views.map((e) => e.session_id));
    const orderers = new Set(orders.filter((e) => e.product_id === id).map((e) => e.session_id));
    const ref = byId.get(id);
    return {
      id,
      name: ref?.name ?? "Deleted product",
      category: ref?.category ?? "–",
      status: ref?.status ?? "deleted",
      views: views.length,
      uniqueViewers: viewers.size,
      avgViewMs: avg(dwells.filter((e) => e.product_id === id).map((e) => e.duration_ms ?? 0)),
      orderStarts: orders.filter((e) => e.product_id === id).length,
      orderRate: ratio(orderers.size, viewers.size),
    };
  });
  productStats.sort((a, b) => b.views - a.views || b.orderStarts - a.orderStarts || a.name.localeCompare(b.name));

  /* Products viewed in the same visit: the basis for "you may also like". */
  const viewedBySession = new Map<string, Set<string>>();
  for (const e of productViews) {
    if (!e.product_id) continue;
    if (!viewedBySession.has(e.session_id)) viewedBySession.set(e.session_id, new Set());
    viewedBySession.get(e.session_id)!.add(e.product_id);
  }
  const pairs = new Map<string, number>();
  for (const ids of viewedBySession.values()) {
    const list = [...ids].sort();
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const k = `${list[i]}|${list[j]}`;
        pairs.set(k, (pairs.get(k) ?? 0) + 1);
      }
    }
  }
  const viewedTogether = sortedEntries(pairs)
    .filter(([, n]) => n >= 2)
    .slice(0, 10)
    .map(([k, sessionsCount]) => {
      const [a, b] = k.split("|");
      return { a, b, sessions: sessionsCount };
    });

  /* Insights: compare each product with the shop-wide order rate. */
  const totalViewers = productStats.reduce((s, p) => s + p.uniqueViewers, 0);
  const totalOrderers = productStats.reduce((s, p) => s + p.orderRate * p.uniqueViewers, 0);
  const shopRate = ratio(totalOrderers, totalViewers);
  const lookedNotBought = productStats
    .filter((p) => p.uniqueViewers >= 10 && p.orderRate < shopRate / 2)
    .slice(0, 5);
  const hiddenGems = productStats
    .filter((p) => p.uniqueViewers >= 3 && p.orderRate > 0 && p.orderRate >= shopRate * 2)
    .sort((a, b) => b.orderRate - a.orderRate)
    .slice(0, 5);

  /* Devices and sources are counted per visitor (from their first page view). */
  const firstView = new Map<string, StoredEvent>();
  for (const e of [...pageViews].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    if (!firstView.has(e.session_id)) firstView.set(e.session_id, e);
  }
  const deviceBySession = new Map(events.map((e) => [e.session_id, e.device]));

  return {
    days: opts.days,
    totals: {
      visitors: sessions.size,
      pageViews: pageViews.length,
      productViews: productViews.length,
      orderStarts: orders.length,
      conversion: ratio(orderingSessions.size, sessions.size),
      avgViewMs: avg(dwells.map((e) => e.duration_ms ?? 0)),
    },
    daily: [...daily.entries()].map(([date, d]) => ({
      date,
      visitors: d.visitors.size,
      productViews: d.productViews,
      orderStarts: d.orderStarts,
    })),
    products: productStats,
    viewedTogether,
    insights: { lookedNotBought, hiddenGems },
    devices: {
      mobile: [...deviceBySession.values()].filter((d) => d === "mobile").length,
      desktop: [...deviceBySession.values()].filter((d) => d === "desktop").length,
    },
    sources: sortedEntries(countBy([...firstView.values()], sourceName)).map(([source, visitors]) => ({
      source,
      visitors,
    })),
    categories: sortedEntries(countBy(of("category_filter"), (e) => e.value)).map(([category, clicks]) => ({
      category,
      clicks,
    })),
    orderChannels: sortedEntries(countBy(orders, (e) => e.value)).map(([channel, count]) => ({ channel, count })),
  };
}
