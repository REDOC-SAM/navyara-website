"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useMemo, useState } from "react";
import { track } from "@/lib/analytics/tracker";
import { ScrollRow } from "./ScrollRow";
import { applyFilter, availableTiers, type CatalogFilter, type PriceTier } from "@/lib/catalog";
import { formatPrice, site } from "@/lib/site";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { Reveal } from "./motion/Reveal";

/**
 * The full catalogue with category tabs and price chips that filter in place.
 * `initial` comes from the URL, so "Shop by category / price" tiles land here
 * already filtered.
 */
export function Collection({ products, initial }: { products: Product[]; initial: CatalogFilter }) {
  const categories = useMemo(() => [...new Set(products.map((p) => p.category))], [products]);
  const tiers = useMemo(() => availableTiers(products), [products]);
  const [category, setCategory] = useState<string | null>(initial.category);
  const [under, setUnder] = useState<PriceTier | null>(initial.under);
  const shown = applyFilter(products, { category, under });

  const pickCategory = (cat: string | null) => {
    setCategory(cat);
    track("category_filter", { value: cat ?? "All" });
  };

  return (
    <section id="collection" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-20 sm:px-8 sm:py-28">
      <div className="text-center">
        <Reveal>
          <p className="eyebrow">The collection</p>
          <h2 className="mt-3 font-display text-4xl font-light sm:text-5xl">
            Pieces to <span className="font-script text-5xl text-gold-deep sm:text-6xl">live in</span>
          </h2>
        </Reveal>
      </div>

      {categories.length > 1 && (
        <Reveal delay={0.1} className="-mx-4 mt-10 sm:mx-0">
          <ScrollRow size="sm" innerClassName="px-4 sm:px-0">
          <LayoutGroup>
            <div className="mx-auto flex w-max gap-7 border-b border-line">
              {[null, ...categories].map((cat) => {
                const active = cat === category;
                return (
                  <button
                    key={cat ?? "all"}
                    onClick={() => pickCategory(cat)}
                    aria-pressed={active}
                    className={`relative pb-3 text-xs uppercase tracking-[0.2em] transition-colors ${
                      active ? "text-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    {cat ?? "All"}
                    {active && (
                      <motion.span
                        layoutId="category-underline"
                        className="absolute inset-x-0 -bottom-px h-0.5 bg-gold"
                        transition={{ type: "spring", stiffness: 420, damping: 36 }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
          </ScrollRow>
        </Reveal>
      )}

      {tiers.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {tiers.map((t) => {
            const active = t.under === under;
            return (
              <button
                key={t.under}
                onClick={() => setUnder(active ? null : t.under)}
                aria-pressed={active}
                className={`rounded-[2px] border px-3.5 py-1.5 text-xs transition-colors ${
                  active ? "border-silk-deep bg-silk-deep text-cream" : "border-line bg-pearl text-muted hover:border-gold hover:text-ink"
                }`}
              >
                Under {formatPrice(t.under)}
              </button>
            );
          })}
          <span className="ml-2 text-xs text-muted">
            {shown.length} {shown.length === 1 ? "piece" : "pieces"}
          </span>
        </div>
      )}

      {products.length === 0 ? (
        <p className="mt-16 text-center text-muted">
          New pieces coming soon. Follow{" "}
          <a href={site.instagram} className="text-gold-deep underline">
            {site.instagramHandle}
          </a>{" "}
          for drops.
        </p>
      ) : shown.length === 0 ? (
        <p className="mt-16 text-center text-muted">
          Nothing here right now.{" "}
          <button
            onClick={() => {
              setCategory(null);
              setUnder(null);
            }}
            className="text-gold-deep underline"
          >
            See all pieces
          </button>
        </p>
      ) : (
        <motion.div layout className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {shown.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
