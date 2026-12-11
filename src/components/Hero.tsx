"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { canTryLive, PhoneLive } from "./hero3d/PhoneLive";
import { CAPTIONS, stopBlend } from "./hero3d/tour";
import { ease } from "./motion/Reveal";

export const TOUR_VIDEO = "/hero/tour.mp4";
export const TOUR_POSTER = "/hero/tour-poster.webp";

/**
 * The 3D jewellery tour as a short pre-rendered loop (60 fps): the same scene,
 * camera moves and lighting as the desktop hero, without shipping any 3D code.
 * Starts as the poster image; becomes the video only when it's on screen, motion
 * is allowed and the visitor hasn't asked to save data. With `live`, capable
 * phones then upgrade to the real-time scene (see PhoneLive). With `progress`,
 * it shows the poster while the live scene loads and follows the scroll; if the
 * scene can't run well, `onFallback` is called (the caller switches to the video).
 */
export function TourVideo({
  className = "",
  live = false,
  progress,
  onFallback,
}: {
  className?: string;
  live?: boolean;
  progress?: () => number;
  onFallback?: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [play, setPlay] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    // A hidden copy (e.g. this hero on desktop, where the live tour shows) keeps the poster: no video download.
    if (!box.current?.offsetParent) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    setPlay(!reduce && !saveData);
  }, []);
  // While the live scene is up, pause the video underneath to save battery
  // (after the cross-fade, so both stay in step while blended).
  const pauseTimer = useRef(0);
  const onLive = useCallback((on: boolean) => {
    const v = video.current;
    if (!v) return;
    window.clearTimeout(pauseTimer.current);
    if (on) pauseTimer.current = window.setTimeout(() => v.pause(), 800);
    else void v.play().catch(() => {});
  }, []);
  const onScrollLive = useCallback((on: boolean) => !on && onFallback?.(), [onFallback]);

  const frame = `relative overflow-hidden rounded-t-full rounded-b-[4px] bg-[#2c4538] shadow-[0_30px_60px_-24px_rgba(0,0,0,0.65)] ring-1 ring-gold-light/25 ${className}`;
  return (
    <div ref={box} className={frame}>
      {play && !progress ? (
        <video
          ref={video}
          className="h-full w-full object-cover"
          src={TOUR_VIDEO}
          poster={TOUR_POSTER}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onPlaying={() => setPlaying(true)}
          aria-label="A gold chain on a velvet bust, a diamond ring and a bangle"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="h-full w-full object-cover"
          src={TOUR_POSTER}
          alt="A gold chain on a velvet bust, a diamond ring and a bangle"
          fetchPriority="high"
        />
      )}
      {progress ? (
        <PhoneLive progress={progress} onLive={onScrollLive} />
      ) : (
        live && playing && <PhoneLive video={video} onLive={onLive} />
      )}
    </div>
  );
}

/** Phones (narrower than the md breakpoint) can get the scroll-driven tour. */
const PHONE_QUERY = "(max-width: 767px)";
/** The arch's height on phones: full width less padding, at most 420px, 4:5. */
const ARCH_H = "min(100vw - 2rem, 420px) * 1.25";

/**
 * Captions under the pinned arch, following the scroll (same lines as the
 * desktop tour). Updated on scroll events only, not every frame.
 */
function ScrollCaptions({ progress }: { progress: () => number }) {
  const caps = useRef<(HTMLDivElement | null)[]>([]);
  const hint = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const p = progress();
      const { from, k } = stopBlend(p);
      const s = from + k;
      caps.current.forEach((el, i) => el && (el.style.opacity = String(Math.max(0, 1 - Math.abs(s - (i + 1)) * 2.2))));
      if (hint.current) hint.current.style.opacity = p < 0.02 ? "1" : "0";
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [progress]);

  return (
    <div className="pointer-events-none absolute inset-x-0 top-full mt-5 h-14 text-center" aria-hidden>
      <p ref={hint} className="text-[10px] uppercase tracking-[0.35em] text-gold-light transition-opacity duration-500">
        Scroll
      </p>
      {CAPTIONS.map((c, i) => (
        <div
          key={c.k}
          ref={(el) => {
            caps.current[i] = el;
          }}
          className="absolute inset-x-0 top-0 opacity-0"
        >
          <p className="text-[10px] uppercase tracking-[0.4em] text-gold-light">{c.k}</p>
          <p className="mt-1 font-display text-2xl italic">{c.t}</p>
        </div>
      ))}
    </div>
  );
}

/**
 * Phone, tablet and reduced-motion hero: headline plus the tour.
 * Capable phones get the scroll tour: the arch pins in place while the camera
 * moves from piece to piece as you scroll. Everything else (and any phone the
 * live scene turns out too slow for) gets the looping video.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const [scroll, setScroll] = useState(false);
  const [fellBack, setFellBack] = useState(false);
  useEffect(() => {
    if (window.matchMedia(PHONE_QUERY).matches && canTryLive()) setScroll(true);
  }, []);

  // How far the pinned arch has travelled through its track, 0..1.
  const progress = useCallback(() => {
    const t = track.current?.getBoundingClientRect(), p = pin.current?.getBoundingClientRect();
    if (!t || !p) return 0;
    const travel = t.height - p.height;
    return travel > 0 ? Math.min(1, Math.max(0, (p.top - t.top) / travel)) : 0;
  }, []);

  // Falling back shrinks the track. If the visitor is already scrolling through
  // it, keep the arch exactly where it is on screen so nothing jumps.
  const pinBefore = useRef<number | null>(null);
  const onFallback = useCallback(() => {
    const t = track.current?.getBoundingClientRect();
    pinBefore.current = t && t.top < 0 ? (pin.current?.getBoundingClientRect().top ?? null) : null;
    setScroll(false);
    setFellBack(true);
  }, []);
  useLayoutEffect(() => {
    if (pinBefore.current === null || !pin.current) return;
    window.scrollBy({ top: pin.current.getBoundingClientRect().top - pinBefore.current, behavior: "instant" });
    pinBefore.current = null;
  }, [scroll]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const artY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section ref={ref} className={`bg-silk relative text-cream ${scroll ? "overflow-clip [overflow-anchor:none]" : "overflow-hidden"}`}>
      <div className="mx-auto grid min-h-[88svh] max-w-7xl items-center gap-10 px-4 pb-14 pt-32 sm:px-8 md:grid-cols-[1fr_1fr] md:pt-36">
        <motion.div
          style={{ y: scroll || fellBack ? 0 : artY }}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.4, ease }}
          className="order-2 mx-auto w-full max-w-[420px] md:order-1"
        >
          <div ref={track} style={scroll ? { height: `calc(${ARCH_H} + 200svh)` } : undefined}>
            <div
              ref={pin}
              className={scroll ? "sticky" : "relative"}
              style={scroll ? { top: `max(6rem, calc(6rem + (100svh - 10rem - ${ARCH_H}) / 2))` } : undefined}
            >
              {scroll ? (
                <>
                  <TourVideo className="aspect-[4/5] w-full" progress={progress} onFallback={onFallback} />
                  <ScrollCaptions progress={progress} />
                </>
              ) : (
                <TourVideo className="aspect-[4/5] w-full" live={!fellBack} />
              )}
            </div>
          </div>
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
