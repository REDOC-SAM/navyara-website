"use client";

import { animate, stagger, svg } from "animejs";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef } from "react";
import { ease } from "./motion/Reveal";

const gold = "url(#hero-gold)";

/** Small sprig of baby's breath: thin stems ending in clusters of ivory dots. */
function Sprig({ x, y, rotate, scale = 1 }: { x: number; y: number; rotate: number; scale?: number }) {
  const blooms: [number, number][] = [
    [0, -62], [-14, -70], [12, -74], [-24, -52], [22, -55], [-6, -84], [26, -80],
    [-30, -66], [6, -50], [16, -92], [-18, -88],
  ];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`} opacity="0.85">
      {blooms.map(([bx, by], i) => (
        <path key={`s${i}`} d={`M0 0 Q ${bx * 0.3} ${by * 0.5} ${bx} ${by}`} stroke="#d9cfb4" strokeWidth="0.6" fill="none" />
      ))}
      {blooms.map(([bx, by], i) => (
        <g key={`b${i}`}>
          <circle cx={bx} cy={by} r="2.6" fill="#f4eedf" />
          <circle cx={bx + 2.5} cy={by - 2} r="1.6" fill="#ece3cc" />
          <circle cx={bx - 2.2} cy={by - 1.5} r="1.4" fill="#fbf7ec" />
        </g>
      ))}
    </g>
  );
}

/** A small gold "stone" with a highlight. */
function Stone({ cx, cy, r = 3.2 }: { cx: number; cy: number; r?: number }) {
  return (
    <g className="nv-stone" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
      <circle cx={cx} cy={cy} r={r} fill="#fbf4e2" stroke={gold} strokeWidth="0.8" />
      <circle cx={cx - r * 0.3} cy={cy - r * 0.3} r={r * 0.35} fill="#fff" />
    </g>
  );
}

/** Four-point glint that twinkles on the metal. */
function Sparkle({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      className="nv-sparkle"
      d={`M${x} ${y - 9 * s} Q${x + 1.2 * s} ${y - 1.2 * s} ${x + 9 * s} ${y} Q${x + 1.2 * s} ${y + 1.2 * s} ${x} ${y + 9 * s} Q${x - 1.2 * s} ${y + 1.2 * s} ${x - 9 * s} ${y} Q${x - 1.2 * s} ${y - 1.2 * s} ${x} ${y - 9 * s} Z`}
      fill="#fff8e6"
      opacity="0"
      style={{ transformBox: "fill-box", transformOrigin: "center" }}
    />
  );
}

/**
 * anime.js choreography: the gold outlines draw themselves in, stones pop into
 * their settings, then glints twinkle on the metal. Skipped for reduced motion.
 */
function useFlatLayIntro(ref: React.RefObject<SVGSVGElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const sparkles = root.querySelectorAll<SVGPathElement>(".nv-sparkle");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sparkles.forEach((el) => el.setAttribute("opacity", "0.8"));
      return;
    }
    const outlines = svg.createDrawable(root.querySelectorAll(".nv-draw"));
    const anims = [
      animate(outlines, {
        draw: ["0 0", "0 1"],
        ease: "inOutQuad",
        duration: 1800,
        delay: stagger(160, { start: 250 }),
      }),
      animate(root.querySelectorAll(".nv-stone"), {
        scale: [0, 1],
        opacity: [0, 1],
        ease: "outBack(2)",
        duration: 600,
        delay: stagger(45, { start: 1500 }),
      }),
      animate(sparkles, {
        opacity: [0, 1, 0],
        scale: [0.3, 1.1, 0.3],
        rotate: [0, 45],
        ease: "inOutSine",
        duration: 1600,
        delay: stagger(700, { start: 2600 }),
        loopDelay: 2400,
        loop: true,
      }),
    ];
    return () => anims.forEach((a) => a.revert());
  }, [ref]);
}

/**
 * Jewellery flat-lay drawn in gold line art: a pendant on a chain, a ring and a
 * pair of drop earrings, with dried flowers, as if laid out on silk.
 */
export function FlatLay() {
  const ref = useRef<SVGSVGElement>(null);
  useFlatLayIntro(ref);
  const float = (delay: number) => ({
    animate: { y: [0, -6, 0] },
    transition: { duration: 7, repeat: Infinity, ease: "easeInOut" as const, delay },
  });
  return (
    <svg ref={ref} viewBox="0 0 520 460" className="h-full w-full overflow-visible" aria-hidden>
      <defs>
        <linearGradient id="hero-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3e2b4" />
          <stop offset="45%" stopColor="#d4ad63" />
          <stop offset="100%" stopColor="#9a7230" />
        </linearGradient>
        <filter id="hero-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="6" dy="10" stdDeviation="6" floodColor="#0c1a12" floodOpacity="0.45" />
        </filter>
      </defs>

      <Sprig x={430} y={120} rotate={-35} scale={1.25} />
      <Sprig x={60} y={440} rotate={25} scale={1.1} />
      <Sprig x={470} y={420} rotate={-120} scale={0.9} />

      <Sparkle x={272} y={300} s={1.1} />
      <Sparkle x={432} y={282} />
      <Sparkle x={182} y={360} s={0.8} />
      <Sparkle x={236} y={262} s={0.7} />

      {/* Pendant on a chain */}
      <motion.g filter="url(#hero-shadow)" {...float(0)}>
        <path
          d="M40 10 C 90 170, 210 230, 250 236 C 300 228, 360 150, 380 0"
          fill="none"
          stroke={gold}
          strokeWidth="2.2"
          strokeDasharray="1 4.2"
          strokeLinecap="round"
        />
        <circle className="nv-draw" cx="250" cy="242" r="6" fill="none" stroke={gold} strokeWidth="2.2" />
        <path
          className="nv-draw"
          d="M250 252 C 222 286, 214 318, 232 340 C 242 352, 258 352, 268 340 C 286 318, 278 286, 250 252 Z"
          fill="none"
          stroke={gold}
          strokeWidth="5"
        />
        <path
          className="nv-draw"
          d="M250 274 C 236 294, 233 314, 243 327 C 247 332, 253 332, 257 327 C 267 314, 264 294, 250 274 Z"
          fill="none"
          stroke={gold}
          strokeWidth="2.4"
        />
        {[284, 298, 312].map((y, i) => (
          <Stone key={y} cx={250} cy={y} r={3 - i * 0.2} />
        ))}
      </motion.g>

      {/* Ring */}
      <motion.g filter="url(#hero-shadow)" {...float(1.2)}>
        <ellipse className="nv-draw" cx="400" cy="300" rx="46" ry="30" fill="none" stroke={gold} strokeWidth="7" />
        <ellipse className="nv-draw" cx="400" cy="296" rx="36" ry="21" fill="none" stroke="#7f5d24" strokeOpacity="0.5" strokeWidth="1.5" />
        {[-30, -18, -6, 6, 18, 30].map((dx) => (
          <Stone key={dx} cx={400 + dx} cy={270 + Math.abs(dx) * 0.16} r={3.4} />
        ))}
      </motion.g>

      {/* Drop earrings */}
      {[
        { x: 118, d: 2.4 },
        { x: 168, d: 3.1 },
      ].map(({ x, d }) => (
        <motion.g key={x} filter="url(#hero-shadow)" {...float(d)}>
          <Stone cx={x} cy={318} r={5} />
          <path className="nv-draw" d={`M${x} 324 L${x} 338`} stroke={gold} strokeWidth="2" />
          <path
            className="nv-draw"
            d={`M${x} 338 C ${x - 18} 362, ${x - 18} 392, ${x} 404 C ${x + 18} 392, ${x + 18} 362, ${x} 338 Z`}
            fill="none"
            stroke={gold}
            strokeWidth="4"
          />
          <Stone cx={x} cy={378} r={4} />
        </motion.g>
      ))}
    </svg>
  );
}

/** Featured product photos, laid out like prints on fabric. */
function PhotoLayout({ images }: { images: string[] }) {
  const spots = [
    "left-[6%] top-[8%] w-[48%] rotate-[-4deg]",
    "right-[4%] top-[22%] w-[40%] rotate-[5deg]",
    "left-[24%] bottom-[2%] w-[38%] rotate-[2deg]",
  ];
  return (
    <div className="relative h-full w-full">
      {images.slice(0, 3).map((src, i) => (
        <motion.div
          key={src}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease, delay: 0.3 + i * 0.15 }}
          className={`absolute aspect-[4/5] overflow-hidden rounded-[2px] bg-pearl p-1.5 shadow-[0_24px_50px_-18px_rgba(0,0,0,0.6)] ${spots[i]}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" className="h-full w-full object-cover" />
        </motion.div>
      ))}
    </div>
  );
}

export function Hero({ images = [] }: { images?: string[] }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const artY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section ref={ref} className="bg-silk relative overflow-hidden text-cream">
      <div className="mx-auto grid min-h-[88svh] max-w-7xl items-center gap-6 px-4 pb-14 pt-32 sm:px-8 md:grid-cols-[1.15fr_1fr] md:pt-36">
        <motion.div
          style={{ y: artY }}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.4, ease }}
          className="relative order-2 mx-auto aspect-[520/460] w-full max-w-[560px] md:order-1"
        >
          {images.length >= 2 ? <PhotoLayout images={images} /> : <FlatLay />}
        </motion.div>

        <motion.div style={{ y: textY, opacity: fade }} className="order-1 text-center md:order-2">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.2 }}
            className="flex flex-col items-center"
          >
            <span className="flex items-center gap-3 text-gold-light">
              <span className="h-px w-8 bg-gold-light/60" />
              <span className="font-display text-3xl italic leading-none">N</span>
              <span className="h-px w-8 bg-gold-light/60" />
            </span>
            <p className="mt-3 text-[10px] uppercase tracking-[0.45em] text-cream/75 sm:text-[11px]">
              Navyara presents
            </p>
          </motion.div>

          <h1 className="mt-6 leading-none">
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease, delay: 0.45 }}
              className="block font-display text-[clamp(2.6rem,6.5vw,4.75rem)] font-light"
            >
              The joy of everyday
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, ease, delay: 0.7 }}
              className="text-shimmer -mt-2 block pb-4 font-script text-[clamp(4rem,11vw,8rem)] leading-[1.05]"
            >
              shine
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 1 }}
            className="mx-auto max-w-sm font-display text-lg italic text-cream/85 sm:text-xl"
          >
            Affordable anti-tarnish jewellery, made to be worn every day.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 1.2 }}
            className="mt-9 flex flex-wrap items-center justify-center gap-5"
          >
            <Link href="/#collection" className="btn-light">
              Shop now
            </Link>
            <Link href="/#order" className="link-underline text-xs uppercase tracking-[0.22em] text-cream/85 hover:text-cream">
              How to order
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
