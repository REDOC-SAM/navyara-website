"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useMemo, useState } from "react";
import { track } from "@/lib/analytics/tracker";
import { site } from "@/lib/site";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { Reveal, SplitWords } from "./motion/Reveal";

/** Product grid with category filters that animate in place, without a page reload. */
export function Collection({ products }: { products: Product[] }) {
  const categories = useMemo(() => [...new Set(products.map((p) => p.category))], [products]);
  const [active, setActive] = useState<string | null>(null);
  const shown = active ? products.filter((p) => p.category === active) : products;

  return (
    <section id="collection" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-24 sm:px-8 sm:py-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Reveal>
            <p className="eyebrow">The collection</p>
          </Reveal>
          <h2 className="mt-4 font-display text-5xl font-medium leading-none sm:text-7xl">
            <SplitWords text="Pieces to live in." animateOnView />
          </h2>
        </div>
        <Reveal delay={0.2}>
          <p className="text-sm text-muted">
            <motion.span key={shown.length} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {shown.length}
            </motion.span>{" "}
            {shown.length === 1 ? "piece" : "pieces"}
          </p>
        </Reveal>
      </div>

      {categories.length > 1 && (
        <Reveal delay={0.1} className="-mx-4 mt-10 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <LayoutGroup>
            <div className="flex w-max gap-1 rounded-full border border-line bg-white/60 p-1">
              {[null, ...categories].map((cat) => {
                const isActive = cat === active;
                return (
                  <button
                    key={cat ?? "all"}
                    onClick={() => {
                      setActive(cat);
                      track("category_filter", { value: cat ?? "All" });
                    }}
                    className={`relative rounded-full px-5 py-2.5 text-sm transition-colors ${
                      isActive ? "text-cream" : "text-muted hover:text-ink"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="category-pill"
                        className="absolute inset-0 rounded-full bg-ink"
                        transition={{ type: "spring", stiffness: 400, damping: 34 }}
                      />
                    )}
                    <span className="relative">{cat ?? "All"}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </Reveal>
      )}

      {shown.length === 0 ? (
        <p className="mt-20 text-center text-muted">
          New pieces coming soon. Follow{" "}
          <a href={site.instagram} className="text-gold-deep underline">
            {site.instagramHandle}
          </a>{" "}
          for drops.
        </p>
      ) : (
        <motion.div layout className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-8 lg:grid-cols-4">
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
