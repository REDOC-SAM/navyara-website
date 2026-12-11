"use client";

import { MotionConfig } from "motion/react";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

/** Smooth scrolling plus Motion defaults. Both respect the OS "reduce motion" setting. */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
      <ReactLenis root options={{ lerp: 0.1, smoothWheel: true }}>
        {children}
      </ReactLenis>
    </MotionConfig>
  );
}
