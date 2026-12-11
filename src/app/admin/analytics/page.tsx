import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { hasSupabase } from "@/lib/env";
import type { ProductStats, Summary } from "@/lib/analytics/summarize";
import { AdminBar } from "../AdminBar";
import { NotConfigured } from "../NotConfigured";
import { ScrollRow } from "@/components/ScrollRow";
import { RANGES, loadSummary, parseRange } from "./data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Analytics", robots: { index: false } };

const pct = (x: number) => `${(x * 100).toFixed(x > 0 && x < 0.1 ? 1 : 0)}%`;
const secs = (ms: number) => (ms >= 60_000 ? `${(ms / 60_000).toFixed(1)} min` : `${Math.round(ms / 1000)} s`);
const num = (n: number) => n.toLocaleString("en-IN");

const channelLabels: Record<string, string> = {
  whatsapp_mobile: "WhatsApp (phone)",
  whatsapp_app: "WhatsApp desktop app",
  whatsapp_web: "WhatsApp Web",
  copy_number: "Copied the number",
};

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  if (!hasSupabase()) return <NotConfigured />;
  await requireAdmin();
  const days = parseRange((await searchParams).days);
  const { summary: s, truncated } = await loadSummary(days);
  const nameOf = new Map(s.products.map((p) => [p.id, p.name]));

  return (
    <>
      <AdminBar />
      <main className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-light">Analytics</h1>
            <p className="text-sm text-muted">Anonymous shop activity · India time</p>
          </div>
          <div className="flex items-center gap-3">
            <nav className="flex rounded-[2px] border border-line bg-pearl p-1 text-sm" aria-label="Date range">
              {RANGES.map((r) => (
                <Link
                  key={r}
                  href={`/admin/analytics?days=${r}`}
                  aria-current={r === days ? "page" : undefined}
                  className={`rounded-[2px] px-4 py-1.5 ${r === days ? "bg-silk-deep text-ivory" : "text-muted hover:text-ink"}`}
                >
                  {r} days
                </Link>
              ))}
            </nav>
            <a
              href={`/admin/analytics/export?days=${days}`}
              className="rounded-[2px] border border-line bg-pearl px-4 py-2 text-sm hover:bg-sand"
            >
              Download CSV
            </a>
          </div>
        </div>

        {truncated && (
          <p className="rounded-[2px] bg-silk/10 px-4 py-3 text-sm">
            Showing the most recent 50,000 events only. Choose a shorter range for exact numbers.
          </p>
        )}

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Stat label="Visitors" value={num(s.totals.visitors)} />
          <Stat label="Product views" value={num(s.totals.productViews)} />
          <Stat label="Order clicks" value={num(s.totals.orderStarts)} />
          <Stat label="Visitor → order" value={pct(s.totals.conversion)} hint="Visitors who clicked to order" />
          <Stat label="Avg. viewing time" value={secs(s.totals.avgViewMs)} hint="Per product page" />
        </section>

        <Card title="Daily activity">
          <DailyChart daily={s.daily} />
        </Card>

        <Card title="Products" subtitle="Most viewed first. Order rate = viewers who clicked to order.">
          {s.products.length === 0 ? (
            <Empty />
          ) : (
            <ScrollRow size="sm" className="-mx-4" innerClassName="px-4">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="text-left text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="py-2 font-medium">Product</th>
                    <th className="py-2 text-right font-medium">Views</th>
                    <th className="py-2 text-right font-medium">Viewers</th>
                    <th className="py-2 text-right font-medium">Avg. time</th>
                    <th className="py-2 text-right font-medium">Order clicks</th>
                    <th className="py-2 text-right font-medium">Order rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {s.products.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5">
                        <span className="font-medium">{p.name}</span>
                        <span className="block text-xs text-muted">
                          {p.category}
                          {p.status !== "available" && ` · ${p.status.replace("_", " ")}`}
                        </span>
                      </td>
                      <td className="py-2.5 text-right tabular-nums">{num(p.views)}</td>
                      <td className="py-2.5 text-right tabular-nums">{num(p.uniqueViewers)}</td>
                      <td className="py-2.5 text-right tabular-nums">{secs(p.avgViewMs)}</td>
                      <td className="py-2.5 text-right tabular-nums">{num(p.orderStarts)}</td>
                      <td className="py-2.5 text-right tabular-nums">{pct(p.orderRate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollRow>
          )}
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          <Card title="Looked at, not ordered" subtitle="10+ viewers, under half the shop's order rate. Check price, photos or description.">
            <ProductList items={s.insights.lookedNotBought} empty="Nothing stands out yet." />
          </Card>
          <Card title="Hidden gems" subtitle="Few views, but viewers order at twice the shop rate. Worth featuring.">
            <ProductList items={s.insights.hiddenGems} empty="Nothing stands out yet." />
          </Card>
        </div>

        <Card title="Viewed together" subtitle="Pieces looked at in the same visit (2+ visits): a basis for “You may also like”.">
          {s.viewedTogether.length === 0 ? (
            <Empty />
          ) : (
            <ul className="divide-y divide-line text-sm">
              {s.viewedTogether.map((pair) => (
                <li key={`${pair.a}|${pair.b}`} className="flex justify-between gap-4 py-2">
                  <span>
                    {nameOf.get(pair.a) ?? "Deleted product"} <span className="text-muted">+</span>{" "}
                    {nameOf.get(pair.b) ?? "Deleted product"}
                  </span>
                  <span className="shrink-0 tabular-nums text-muted">{pair.sessions} visits</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          <Card title="Where visitors come from">
            <Breakdown rows={s.sources.map((r) => [r.source, r.visitors])} />
          </Card>
          <Card title="Devices">
            <Breakdown rows={[["Phone", s.devices.mobile], ["Desktop", s.devices.desktop]]} />
          </Card>
          <Card title="Category filter clicks">
            <Breakdown rows={s.categories.map((r) => [r.category, r.clicks])} />
          </Card>
          <Card title="How people start orders">
            <Breakdown rows={s.orderChannels.map((r) => [channelLabels[r.channel] ?? r.channel, r.count])} />
          </Card>
        </div>

        <p className="text-xs text-muted">
          No cookies, IP addresses or personal details are stored. Visitors with “Do Not Track” or Global Privacy
          Control turned on aren&apos;t counted, so real numbers are slightly higher.
        </p>
      </main>
    </>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-[4px] border border-line bg-pearl p-4" title={hint}>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[4px] border border-line bg-pearl p-5">
      <h2 className="font-medium">{title}</h2>
      {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Empty() {
  return <p className="text-sm text-muted">No data for this period yet.</p>;
}

function ProductList({ items, empty }: { items: ProductStats[]; empty: string }) {
  if (items.length === 0) return <p className="text-sm text-muted">{empty}</p>;
  return (
    <ul className="divide-y divide-line text-sm">
      {items.map((p) => (
        <li key={p.id} className="flex justify-between gap-4 py-2">
          <span>{p.name}</span>
          <span className="shrink-0 tabular-nums text-muted">
            {p.uniqueViewers} viewers · {pct(p.orderRate)} order
          </span>
        </li>
      ))}
    </ul>
  );
}

function Breakdown({ rows }: { rows: [string, number][] }) {
  const total = rows.reduce((s, [, n]) => s + n, 0);
  if (total === 0) return <Empty />;
  return (
    <ul className="space-y-2.5 text-sm">
      {rows.map(([label, n]) => (
        <li key={label}>
          <div className="flex justify-between">
            <span>{label}</span>
            <span className="tabular-nums text-muted">
              {num(n)} · {pct(n / total)}
            </span>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-sand">
            <div className="h-full rounded-full bg-silk-mid" style={{ width: `${(n / total) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Bars for visitors per day, with order clicks marked in each bar. */
function DailyChart({ daily }: { daily: Summary["daily"] }) {
  const max = Math.max(1, ...daily.map((d) => d.visitors));
  const label = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  return (
    <div>
      <div className="flex h-40 items-end gap-[2px]" role="img" aria-label="Visitors per day">
        {daily.map((d) => (
          <div
            key={d.date}
            className="group relative flex h-full flex-1 flex-col justify-end"
            title={`${label(d.date)}: ${d.visitors} visitors, ${d.productViews} product views, ${d.orderStarts} order clicks`}
          >
            <div className="rounded-t bg-silk-mid group-hover:bg-silk-deep" style={{ height: `${(d.visitors / max) * 100}%` }}>
              {d.orderStarts > 0 && <div className="h-1 rounded-t bg-gold" />}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted">
        <span>{label(daily[0].date)}</span>
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-silk-mid" /> visitors</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-gold" /> had order clicks</span>
        </span>
        <span>{label(daily.at(-1)!.date)}</span>
      </div>
    </div>
  );
}
