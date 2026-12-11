"use client";

import Link from "next/link";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { site } from "@/lib/site";

// Only claims the brand makes itself. Edit with the client before adding more.
const announcement = "Order on WhatsApp · Shipping across India";

/**
 * Thin announcement bar, then a centred serif logo with links either side.
 * `overHero`: starts transparent with light text on top of the silk banner,
 * turning ivory once the page scrolls. Other pages get the solid version.
 */
export function Header({ overHero = false }: { overHero?: boolean }) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  // Slides away when scrolling down, back when scrolling up.
  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > 400 && y > previous);
  });

  const solid = !overHero || scrolled;
  const link = `link-underline transition-colors ${solid ? "text-muted hover:text-ink" : "text-cream/80 hover:text-cream"}`;

  return (
    <motion.header
      initial={{ y: -110 }}
      animate={{ y: hidden ? -110 : 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-40"
    >
      <div className="bg-silk-deep px-3 py-2 text-center text-[9px] uppercase tracking-[0.16em] text-gold-light sm:text-[11px] sm:tracking-[0.3em]">
        {announcement}
      </div>
      <div
        className={`transition-colors duration-500 ${
          solid ? "border-b border-line/80 bg-cream/90 backdrop-blur-md" : "bg-transparent"
        }`}
      >
        <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-4 sm:h-[72px] sm:px-8">
          <nav className="flex items-center gap-6 text-[11px] font-medium uppercase tracking-[0.22em]">
            <Link href="/#collection" className={link}>
              Shop
            </Link>
            <Link href="/#categories" className={`${link} hidden md:inline`}>
              Categories
            </Link>
          </nav>
          <Link
            href="/"
            className={`text-center font-display text-[22px] tracking-[0.3em] transition-colors sm:text-[26px] ${
              solid ? "text-ink" : "text-cream"
            }`}
          >
            NAVYARA
          </Link>
          <nav className="flex items-center justify-end gap-6 text-[11px] font-medium uppercase tracking-[0.22em]">
            <Link href="/#order" className={`${link} hidden md:inline`}>
              How to order
            </Link>
            <a href={site.instagram} target="_blank" rel="noreferrer" className={link}>
              Instagram
            </a>
          </nav>
        </div>
      </div>
    </motion.header>
  );
}
