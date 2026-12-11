"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A horizontally scrolling row without a visible scrollbar. Swipe or
 * trackpad-scroll as usual; round gold arrows appear on whichever side has
 * more to see, and the edges fade softly so it's clear the row continues.
 * When everything fits, there are no arrows and no fade.
 */
export function ScrollRow({
  children,
  className = "",
  innerClassName = "",
  size = "md",
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  size?: "sm" | "md";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ left: false, right: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () =>
      setEdge({
        left: el.scrollLeft > 8,
        right: el.scrollLeft + el.clientWidth < el.scrollWidth - 8,
      });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);

  const go = (dir: -1 | 1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const fade = 40;
  const mask = `linear-gradient(to right, ${edge.left ? "transparent" : "#000"} 0, #000 ${fade}px, #000 calc(100% - ${fade}px), ${edge.right ? "transparent" : "#000"} 100%)`;

  return (
    <div className={`relative ${className}`}>
      <div
        ref={ref}
        className={`no-scrollbar overflow-x-auto overflow-y-hidden overscroll-x-contain ${innerClassName}`}
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      >
        {children}
      </div>
      <Arrow dir={-1} show={edge.left} size={size} onClick={() => go(-1)} />
      <Arrow dir={1} show={edge.right} size={size} onClick={() => go(1)} />
    </div>
  );
}

function Arrow({ dir, show, size, onClick }: { dir: -1 | 1; show: boolean; size: "sm" | "md"; onClick: () => void }) {
  const dims = size === "sm" ? "h-7 w-7" : "h-10 w-10";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir < 0 ? "Scroll left" : "Scroll right"}
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      className={`absolute top-1/2 z-10 flex -translate-y-1/2 items-center justify-center rounded-full border border-gold/50 bg-pearl/90 text-gold-deep shadow-[0_6px_18px_-8px_rgba(0,0,0,0.35)] backdrop-blur-sm transition duration-300 hover:border-gold hover:bg-pearl ${dims} ${
        dir < 0 ? "left-1" : "right-1"
      } ${show ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <svg viewBox="0 0 16 16" className={size === "sm" ? "h-3 w-3" : "h-4 w-4"} aria-hidden>
        <path
          d={dir < 0 ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
