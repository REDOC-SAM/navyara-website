"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { formatPrice } from "@/lib/site";
import type { Product } from "@/lib/types";

/** Product photo, or a gold monogram when there is none yet. */
export function ProductImage({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  if (!src) {
    return (
      <div className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-sand to-[#ecdcc0] ${className}`}>
        <span className="absolute aspect-square w-[55%] rounded-full border border-gold/40" />
        <span className="absolute aspect-square w-[40%] rounded-full border border-gold/25" />
        <span className="font-display text-5xl italic text-gold-deep/50">N</span>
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
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      viewport={{ once: true, margin: "-5% 0px" }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: (index % 4) * 0.08 }}
    >
      <Link href={`/product/${product.id}`} className="group block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-sand">
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            className={`h-full w-full transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06] ${
              soldOut ? "opacity-60 grayscale-[40%]" : ""
            }`}
          />
          {product.images[1] && (
            <ProductImage
              src={product.images[1]}
              alt=""
              className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700 group-hover:opacity-100"
            />
          )}
          <div className="absolute inset-x-3 bottom-3 translate-y-3 rounded-full bg-cream/90 py-2.5 text-center text-xs font-semibold uppercase tracking-[0.18em] opacity-0 backdrop-blur transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
            {soldOut ? "Sold out" : "View piece"}
          </div>
          {soldOut && <span className="badge absolute left-3 top-3 bg-ink text-cream">Sold out</span>}
          {!soldOut && onSale && <span className="badge absolute left-3 top-3 bg-gold text-ink">Sale</span>}
        </div>
        <div className="mt-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted">{product.category}</p>
            <h3 className="mt-1 truncate font-display text-xl font-medium leading-tight">{product.name}</h3>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-semibold">{formatPrice(product.price)}</p>
            {onSale && (
              <p className="text-xs text-muted line-through">{formatPrice(product.compare_at_price!)}</p>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
