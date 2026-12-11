"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { SplitWords, ease } from "./motion/Reveal";

/** Concentric gold rings that slowly turn: an abstract nod to a ring and its shine. */
function Rings() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f6d38a" />
          <stop offset="50%" stopColor="#e8a21a" />
          <stop offset="100%" stopColor="#9a6a0b" />
        </linearGradient>
      </defs>
      <motion.g
        style={{ originX: "200px", originY: "200px" }}
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
      >
        <circle cx="200" cy="200" r="190" fill="none" stroke="url(#gold)" strokeWidth="0.75" strokeDasharray="2 10" />
        <circle cx="200" cy="10" r="5" fill="#e8a21a" />
      </motion.g>
      <motion.g
        style={{ originX: "200px", originY: "200px" }}
        animate={{ rotate: -360 }}
        transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
      >
        <circle cx="200" cy="200" r="150" fill="none" stroke="url(#gold)" strokeWidth="1" />
        <circle cx="350" cy="200" r="3" fill="#9a6a0b" />
      </motion.g>
      <motion.circle
        cx="200"
        cy="200"
        r="110"
        fill="none"
        stroke="url(#gold)"
        strokeWidth="14"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 2.4, ease, delay: 0.6 }}
      />
      <motion.circle
        cx="200"
        cy="200"
        r="110"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeDasharray="40 651"
        strokeLinecap="round"
        style={{ originX: "200px", originY: "200px", mixBlendMode: "soft-light" }}
        animate={{ rotate: 360 }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear", delay: 3 }}
      />
    </svg>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const ringsY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const ringsScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="relative flex min-h-[100svh] items-center overflow-hidden bg-grain">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(232,162,26,0.18),transparent_60%)]" />

      <motion.div
        style={{ y: ringsY, scale: ringsScale }}
        className="pointer-events-none absolute -right-[20vw] top-1/2 aspect-square w-[95vw] -translate-y-1/2 opacity-70 sm:-right-[8vw] sm:w-[62vw] lg:w-[48vw]"
      >
        <Rings />
      </motion.div>

      <motion.div
        style={{ y: textY, opacity: fade }}
        className="relative mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-8"
      >
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.2 }}
          className="text-[11px] font-semibold uppercase tracking-[0.35em] text-gold-deep sm:text-xs"
        >
          Anti-tarnish jewellery · Made for every day
        </motion.p>

        <h1 className="mt-6 max-w-4xl font-display text-[clamp(3.25rem,10vw,8.5rem)] font-medium leading-[0.92] tracking-[-0.02em]">
          <SplitWords text="Jewellery that" delay={0.35} />
          <br />
          <SplitWords text="keeps its" delay={0.55} />{" "}
          <span className="inline-block overflow-hidden pb-[0.12em] align-bottom">
            <motion.em
              className="text-shimmer inline-block pr-2 italic"
              initial={{ y: "110%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 1, ease, delay: 0.75 }}
            >
              shine.
            </motion.em>
          </span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease, delay: 1.1 }}
          className="mt-8 max-w-md text-base leading-relaxed text-muted sm:text-lg"
        >
          Affordable anti-tarnish pieces made for everyday wear. Pick what you love and order in
          one WhatsApp message.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease, delay: 1.3 }}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <Link href="/#collection" className="btn-primary group">
            Shop the collection
            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
          <Link href="/#order" className="link-underline text-sm font-medium text-ink">
            How ordering works
          </Link>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-muted sm:flex"
      >
        Scroll
        <span className="relative h-10 w-px overflow-hidden bg-line">
          <motion.span
            className="absolute inset-x-0 top-0 h-4 bg-gold-deep"
            animate={{ y: [-16, 40] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </motion.div>
    </section>
  );
}
