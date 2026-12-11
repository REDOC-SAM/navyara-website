"use client";

import { useState } from "react";
import { niceMax } from "@/lib/analytics/axis";
import type { Summary } from "@/lib/analytics/summarize";

type Day = Summary["daily"][number];

const num = (n: number) => n.toLocaleString("en-IN");
const label = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });

/**
 * Visitors per day. Tap or hover a bar (or tab to it) to see that day's numbers;
 * the latest day is shown to start with. Short ranges also print the count on each bar.
 */
export function DailyChart({ daily }: { daily: Day[] }) {
  const [selected, setSelected] = useState(daily.length - 1);
  const top = Math.max(0, ...daily.map((d) => d.visitors));

  if (top === 0) {
    return (
      <p className="text-sm text-muted">
        No visits recorded in this period yet. Visits show up here a few seconds
        after someone opens the shop.
      </p>
    );
  }

  const max = niceMax(top);
  const showCounts = daily.length <= 14;
  const day = daily[selected];
  const ticks = [max, max / 2, 0];

  return (
    <div>
      <p className="mb-6 text-sm" aria-live="polite">
        <span className="font-medium">{label(day.date)}</span>
        <span className="text-muted"> · </span>
        {num(day.visitors)} visitors
        <span className="text-muted"> · </span>
        {num(day.productViews)} product views
        <span className="text-muted"> · </span>
        <span className={day.orderStarts > 0 ? "text-gold-deep" : undefined}>
          {num(day.orderStarts)} order clicks
        </span>
      </p>

      <div className="flex gap-2">
        <div
          className="relative h-44 w-8 shrink-0 text-right text-xs tabular-nums text-muted"
          aria-hidden
        >
          {ticks.map((t) => (
            <span
              key={t}
              className="absolute right-0 -translate-y-1/2"
              style={{ top: `${(1 - t / max) * 100}%` }}
            >
              {num(t)}
            </span>
          ))}
        </div>

        <div className="relative h-44 flex-1">
          {ticks.map((t) => (
            <div
              key={t}
              className="absolute inset-x-0 border-t border-line"
              style={{ top: `${(1 - t / max) * 100}%` }}
              aria-hidden
            />
          ))}
          <div className="relative flex h-full items-end gap-[2px]">
            {daily.map((d, i) => (
              <button
                key={d.date}
                type="button"
                onClick={() => setSelected(i)}
                onMouseEnter={() => setSelected(i)}
                onFocus={() => setSelected(i)}
                aria-label={`${label(d.date)}: ${d.visitors} visitors, ${d.productViews} product views, ${d.orderStarts} order clicks`}
                aria-pressed={i === selected}
                className="group relative flex h-full flex-1 flex-col justify-end focus:outline-none"
              >
                <span
                  className={`relative block rounded-t ${i === selected ? "bg-silk-deep" : "bg-silk-mid group-hover:bg-silk-deep"} group-focus-visible:ring-2 group-focus-visible:ring-gold`}
                  style={{ height: `${(d.visitors / max) * 100}%` }}
                >
                  {showCounts && d.visitors > 0 && (
                    <span className="absolute inset-x-0 -top-4 text-center text-xs tabular-nums text-muted">
                      {d.visitors}
                    </span>
                  )}
                  {d.orderStarts > 0 && (
                    <span className="block h-1 rounded-t bg-gold" />
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-2 flex justify-between pl-10 text-xs text-muted">
        <span>{label(daily[0].date)}</span>
        <span>{label(daily.at(-1)!.date)}</span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 pl-10 text-xs text-muted">
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm bg-silk-mid" /> visitors
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm bg-gold" /> had order clicks
        </span>
        <span>Tap or hover a bar to see that day.</span>
      </div>
    </div>
  );
}
