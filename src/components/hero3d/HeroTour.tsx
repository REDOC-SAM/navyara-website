"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FlatLay, Hero } from "../Hero";
import type { JewelScene } from "./jewelScene";
import { sectionProgress, stopBlend } from "./tour";

/** Captions for stops 1-3 (stop 0 is the headline, stop 4 the closing call). Mood lines, not product claims. */
const CAPTIONS = [
  { k: "I", t: "Layer it" },
  { k: "II", t: "Stack it" },
  { k: "III", t: "Wear it every day" },
];

/** Desktop with motion allowed: the only place the 3D tour runs. */
const TOUR_QUERY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Home hero. Phones, tablets and reduced-motion visitors get the drawn hero
 * (no 3D download at all). Desktop gets a scroll tour: the camera glides from
 * the full display to each piece and back, while the headline and captions fade
 * in and out over it.
 */
export function HeroTour({ images = [] }: { images?: string[] }) {
  return (
    <>
      <div className="lg:motion-safe:hidden">
        <Hero images={images} />
      </div>
      <div className="hidden lg:motion-safe:block">
        <Tour />
      </div>
    </>
  );
}

function Tour() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const capRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "fallback">("loading");

  useEffect(() => {
    const section = sectionRef.current, canvas = canvasRef.current;
    if (!section || !canvas || !window.matchMedia(TOUR_QUERY).matches) return;
    if (!webglAvailable()) {
      setState("fallback");
      return;
    }

    let jewels: JewelScene | null = null;
    let cancelled = false;
    let raf = 0;

    // Text layers follow scroll every frame, whether or not the 3D has loaded.
    const update = () => {
      raf = requestAnimationFrame(update);
      const r = section.getBoundingClientRect();
      const p = sectionProgress(r.top, r.height, window.innerHeight);
      jewels?.setProgress(p);
      const { nearest, from, k } = stopBlend(p);
      const s = from + k; // continuous stop position
      const near = (i: number) => Math.max(0, 1 - Math.abs(s - i) * 2.2);
      if (introRef.current) introRef.current.style.opacity = String(near(0));
      if (outroRef.current) {
        outroRef.current.style.opacity = String(near(4));
        outroRef.current.style.pointerEvents = nearest === 4 ? "auto" : "none";
      }
      if (hintRef.current) hintRef.current.style.opacity = p < 0.02 ? "1" : "0";
      capRefs.current.forEach((el, i) => el && (el.style.opacity = String(near(i + 1))));
    };
    update();

    const onPointer = (e: PointerEvent) => jewels?.setPointer(e.clientX / window.innerWidth - 0.5);
    const onResize = () => jewels?.resize();
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("resize", onResize);

    // Only render while the hero is on screen.
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? jewels?.start() : jewels?.stop()));

    import("./jewelScene")
      .then(({ createJewelScene }) => createJewelScene(canvas))
      .then((scene) => {
        if (cancelled) return scene.dispose();
        jewels = scene;
        io.observe(section);
        setState("ready");
      })
      .catch(() => !cancelled && setState("fallback"));

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", onResize);
      jewels?.dispose();
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative h-[460vh] bg-[#22362c] text-cream" aria-label="Navyara">
      <div className="bg-silk sticky top-0 h-svh overflow-hidden">
        <canvas
          ref={canvasRef}
          aria-hidden
          className={`absolute inset-0 h-full w-full transition-opacity duration-[1400ms] ${state === "ready" ? "opacity-100" : "opacity-0"}`}
        />
        {state === "fallback" && (
          <div className="absolute left-[6%] top-1/2 aspect-[520/460] w-[44%] max-w-[620px] -translate-y-1/2">
            <FlatLay />
          </div>
        )}
        {state === "loading" && (
          <div className="absolute left-[28%] top-1/2 -translate-x-1/2 -translate-y-1/2 font-script text-6xl text-gold-light/40 animate-pulse" aria-hidden>
            N
          </div>
        )}

        {/* Headline (stop 0), on the right of the display */}
        <div ref={introRef} className="absolute right-[5%] top-1/2 w-[40%] max-w-xl -translate-y-1/2 pt-16 text-center">
          <span className="flex items-center justify-center gap-3 text-gold-light">
            <span className="h-px w-8 bg-gold-light/60" />
            <span className="font-display text-3xl italic leading-none">N</span>
            <span className="h-px w-8 bg-gold-light/60" />
          </span>
          <p className="mt-3 text-[11px] uppercase tracking-[0.45em] text-cream/75">Navyara presents</p>
          <h1 className="mt-6 leading-none">
            <span className="block font-display text-[clamp(2.6rem,5vw,4.75rem)] font-light">The joy of everyday</span>
            <span className="text-shimmer -mt-2 block pb-4 font-script text-[clamp(4rem,8.5vw,8rem)] leading-[1.05]">shine</span>
          </h1>
          <p className="mx-auto max-w-sm font-display text-xl italic text-cream/85">
            Affordable anti-tarnish jewellery, made to be worn every day.
          </p>
          <div className="mt-9 flex items-center justify-center gap-5">
            <Link href="/#collection" className="btn-light">
              Shop now
            </Link>
            <Link href="/#order" className="link-underline text-xs uppercase tracking-[0.22em] text-cream/85 hover:text-cream">
              How to order
            </Link>
          </div>
        </div>

        {/* Soft band so captions read over the jewellery */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[32vh] bg-gradient-to-t from-[#14201a]/75 to-transparent" />

        {CAPTIONS.map((c, i) => (
          <div
            key={c.k}
            ref={(el) => {
              capRefs.current[i] = el;
            }}
            className="pointer-events-none absolute inset-x-0 bottom-[9vh] text-center opacity-0"
            aria-hidden
          >
            <p className="text-[11px] uppercase tracking-[0.4em] text-gold-light">{c.k}</p>
            <p className="mt-2 font-display text-4xl italic">{c.t}</p>
          </div>
        ))}

        <div ref={outroRef} className="pointer-events-none absolute inset-x-0 bottom-[8vh] text-center opacity-0">
          <p className="font-display text-4xl font-light">
            Find your everyday <span className="text-shimmer font-script text-6xl">shine</span>
          </p>
          <Link href="/#collection" className="btn-light mt-6 inline-flex">
            Shop the collection
          </Link>
        </div>

        <div ref={hintRef} className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.35em] text-gold-light transition-opacity duration-500" aria-hidden>
          Scroll
        </div>
      </div>
    </section>
  );
}
