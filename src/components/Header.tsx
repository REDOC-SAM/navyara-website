"use client";

import Link from "next/link";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { site } from "@/lib/site";

export function Header() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  // Solid background once scrolled; slides away when scrolling down, back when scrolling up.
  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > 400 && y > previous);
  });

  return (
    <motion.header
      initial={{ y: -80 }}
      animate={{ y: hidden ? -80 : 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${
        scrolled ? "border-b border-line/70 bg-cream/80 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-8">
        <Link href="/" className="font-display text-2xl font-semibold tracking-[0.08em] sm:text-[28px]">
          NAVYARA
        </Link>
        <nav className="flex items-center gap-6 text-[13px] font-medium uppercase tracking-[0.18em] text-muted">
          <Link href="/#collection" className="link-underline hover:text-ink">
            Shop
          </Link>
          <Link href="/#order" className="link-underline hidden hover:text-ink sm:inline">
            How to order
          </Link>
          <a href={site.instagram} target="_blank" rel="noreferrer" className="link-underline hover:text-ink">
            Instagram
          </a>
        </nav>
      </div>
    </motion.header>
  );
}
