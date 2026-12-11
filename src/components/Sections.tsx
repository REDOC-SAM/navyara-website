"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { site } from "@/lib/site";
import { Reveal, SplitWords, ease } from "./motion/Reveal";

const steps = [
  {
    title: "Pick a piece",
    body: "Browse the collection and open anything you love to see photos and the price.",
  },
  {
    title: "Tap “Order on WhatsApp”",
    body: "Your message is written for you: the piece, its price and a link. Just press send.",
  },
  {
    title: "Pay and relax",
    body: "We confirm availability, share payment details, and ship it to you anywhere in India.",
  },
];

/** Three-step explainer with a gold line that draws itself as you scroll. */
export function HowToOrder() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const line = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="order" className="scroll-mt-24 bg-sand py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <Reveal>
          <p className="eyebrow">How to order</p>
        </Reveal>
        <h2 className="mt-4 max-w-3xl font-display text-5xl font-medium leading-none sm:text-7xl">
          <SplitWords text="Three taps, no checkout." animateOnView />
        </h2>

        <div ref={ref} className="relative mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
          <motion.div
            style={{ scaleX: line }}
            className="absolute left-0 right-0 top-7 hidden h-px origin-left bg-gold md:block"
          />
          {steps.map((step, i) => (
            <Reveal key={step.title} delay={i * 0.15} className="relative">
              <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-gold bg-cream font-display text-2xl italic text-gold-deep">
                {i + 1}
              </span>
              <h3 className="mt-6 font-display text-3xl font-medium">{step.title}</h3>
              <p className="mt-3 max-w-xs leading-relaxed text-muted">{step.body}</p>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2}>
          <ul className="mt-16 flex flex-wrap gap-3">
            {site.policies.map((p) => (
              <li key={p} className="rounded-full border border-ink/15 px-4 py-2 text-sm text-muted">
                {p}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

/** Big closing call-to-action pointing to Instagram. */
export function InstagramCta() {
  return (
    <section className="relative overflow-hidden bg-ink py-28 text-cream sm:py-40">
      <motion.div
        className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[120vw] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/20 sm:w-[70vw]"
        animate={{ scale: [1, 1.06, 1], opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[90vw] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/10 sm:w-[50vw]" />
      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-8">
        <Reveal>
          <p className="eyebrow text-gold">New drops first</p>
        </Reveal>
        <h2 className="mt-6 font-display text-5xl font-medium leading-[0.95] sm:text-8xl">
          <SplitWords text="See it styled on" animateOnView />{" "}
          <em className="text-shimmer italic">
            <SplitWords text="Instagram" animateOnView delay={0.3} />
          </em>
        </h2>
        <Reveal delay={0.3}>
          <motion.a
            href={site.instagram}
            target="_blank"
            rel="noreferrer"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.3, ease }}
            className="mt-12 inline-flex items-center gap-3 rounded-full bg-gold px-8 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-ink"
          >
            Follow {site.instagramHandle}
          </motion.a>
        </Reveal>
      </div>
    </section>
  );
}
