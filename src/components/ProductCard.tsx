"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { formatPrice } from "@/lib/site";
import type { Product } from "@/lib/types";

/** Product photo, or a silk swatch with a gold monogram when there is none yet. */
export function ProductImage({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  if (!src) {
    return (
      <div className={`bg-silk relative flex items-center justify-center overflow-hidden ${className}`}>
        <span className="absolute aspect-square w-[52%] rounded-full border border-gold-light/30" />
        <span className="absolute aspect-square w-[38%] rotate-45 border border-gold-light/20" />
        {/* Pinyon Script draws its N right of and above its letter box; these offsets centre the ink. */}
        <span className="-translate-x-[0.33em] translate-y-[0.11em] font-script text-5xl text-gold-light/80">N</span>
      </div>
    );
  }
  // Plain <img> so photos from any configured storage host work without extra config.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={`object-cover ${className}`} />;
}

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const soldOut = product.status === "sold_out";
  const onSale = product.compare_at_price !== null && product.compare_at_price > product.price;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      viewport={{ once: true, margin: "-5% 0px" }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: (index % 4) * 0.08 }}
    >
      <Link href={`/product/${product.id}`} className="group block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2px] border border-line bg-pearl">
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            className={`h-full w-full transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] ${
              soldOut ? "opacity-55 grayscale" : "group-hover:scale-[1.05]"
            }`}
          />
          {product.images[1] && !soldOut && (
            <ProductImage
              src={product.images[1]}
              alt=""
              className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700 group-hover:opacity-100"
            />
          )}
          <div className="absolute inset-x-0 bottom-0 translate-y-full bg-silk-deep/90 py-3 text-center text-[11px] uppercase tracking-[0.24em] text-cream transition-transform duration-500 group-hover:translate-y-0">
            View piece
          </div>
          {/* Sold out sits mid-photo so it never looks like the Sale corner badge. */}
          {soldOut && (
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-y border-gold/40 bg-pearl/80 py-2.5 text-center text-[11px] font-medium uppercase tracking-[0.32em] text-ink backdrop-blur-sm">
              Sold out
            </div>
          )}
          {!soldOut && onSale && <span className="badge absolute left-3 top-3 bg-gold text-ink">Sale</span>}
        </div>
        <div className={`mt-4 text-center ${soldOut ? "opacity-60" : ""}`}>
          <p className="text-[10px] uppercase tracking-[0.26em] text-muted">{product.category}</p>
          <h3 className="mt-1 truncate font-display text-xl leading-tight">{product.name}</h3>
          <p className="mt-1 flex items-baseline justify-center gap-2">
            <span className={`font-medium ${soldOut ? "text-muted" : "text-gold-deep"}`}>{formatPrice(product.price)}</span>
            {soldOut ? (
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted">· Sold out</span>
            ) : (
              onSale && <span className="text-xs text-muted line-through">{formatPrice(product.compare_at_price!)}</span>
            )}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
