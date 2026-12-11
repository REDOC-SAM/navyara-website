"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { site } from "@/lib/site";
import { Reveal } from "./motion/Reveal";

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

const numerals = ["I", "II", "III"];

/** Three-step explainer with a gold line that draws itself as you scroll. */
export function HowToOrder() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const line = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="order" className="scroll-mt-28 border-y border-line bg-pearl py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <Reveal className="text-center">
          <p className="eyebrow">How to order</p>
          <h2 className="mt-3 font-display text-4xl font-light sm:text-5xl">
            Three taps, <span className="font-script text-5xl text-gold-deep sm:text-6xl">no checkout</span>
          </h2>
        </Reveal>

        <div ref={ref} className="relative mt-16 grid gap-12 text-center md:grid-cols-3 md:gap-8">
          <motion.div
            style={{ scaleX: line }}
            className="absolute left-[16%] right-[16%] top-8 hidden h-px origin-left bg-gold/70 md:block"
          />
          {steps.map((step, i) => (
            <Reveal key={step.title} delay={i * 0.15} className="relative flex flex-col items-center">
              <span className="relative z-10 flex h-16 w-16 rotate-45 items-center justify-center border border-gold bg-pearl">
                <span className="-rotate-45 font-display text-xl text-gold-deep">{numerals[i]}</span>
              </span>
              <h3 className="mt-8 font-display text-2xl">{step.title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">{step.body}</p>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2}>
          <ul className="mt-14 flex flex-wrap justify-center gap-x-8 gap-y-3 text-xs uppercase tracking-[0.18em] text-muted">
            {site.policies.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <span className="text-gold">✦</span>
                {p}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

/** Closing silk banner pointing to Instagram. */
export function InstagramCta() {
  return (
    <section className="bg-silk relative overflow-hidden py-24 text-cream sm:py-32">
      <div className="pointer-events-none absolute inset-6 border border-gold-light/20 sm:inset-10" />
      <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-8">
        <Reveal>
          <p className="text-[11px] uppercase tracking-[0.4em] text-gold-light">New drops first</p>
          <h2 className="mt-5 font-display text-4xl font-light leading-tight sm:text-6xl">
            See every piece
            <span className="text-shimmer block pb-3 font-script text-6xl leading-[1.15] sm:text-8xl">styled</span>
            on Instagram
          </h2>
        </Reveal>
        <Reveal delay={0.25}>
          <a href={site.instagram} target="_blank" rel="noreferrer" className="btn-light mt-10">
            Follow {site.instagramHandle}
          </a>
        </Reveal>
      </div>
    </section>
  );
}
