"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ProductImage } from "./ProductCard";
import { ScrollRow } from "./ScrollRow";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2px] border border-line bg-pearl">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={active}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0"
          >
            <ProductImage src={images[active]} alt={name} className="h-full w-full" />
          </motion.div>
        </AnimatePresence>
      </div>
      {images.length > 1 && (
        <ScrollRow className="mt-4">
        <div className="flex w-max gap-3">
          {images.map((src, i) => (
            <button
              key={src}
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === active}
              className={`h-24 w-20 shrink-0 overflow-hidden rounded-[2px] border transition ${
                i === active ? "border-gold" : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              <ProductImage src={src} alt="" className="h-full w-full" />
            </button>
          ))}
        </div>
        </ScrollRow>
      )}
    </div>
  );
}
