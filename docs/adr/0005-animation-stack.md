# 0005. Motion + Lenis for animation

**Status:** Accepted · 2026-12-11 · UI polish deferred: foundation first

## Context

The brand wants a premium, editorial feel. Options considered: anime.js, GSAP (with ScrollTrigger),
Motion (formerly Framer Motion), and Lenis for smooth scrolling.

## Decision

- **Motion** for component animation: reveals, layout transitions (the category filter) and
  scroll-linked values. It is React-native and declarative, and honours `prefers-reduced-motion`
  through `MotionConfig`.
- **Lenis** for smooth scrolling.
- **GSAP ScrollTrigger** is the candidate if we later build pinned, scrubbed scroll scenes. Check its
  current licence before adopting it.
- **anime.js** isn't needed: it overlaps Motion without React integration.

## Consequences

- Animation stays in small client components (`src/components/motion/`). Data loading stays on the
  server.
- All motion turns off for users who ask for reduced motion.
- The CSP allows inline styles, which animation libraries need, but scripts stay nonce-only.

## Update 2026-12-11: anime.js for SVG line drawing

The Tanishq-style redesign adds **anime.js** (v5) for one job Motion does less neatly: drawing SVG outlines in sequence (`svg.createDrawable`), with staggered stone and sparkle timing in the hero flat-lay. Motion stays for scroll, layout and page animations. Both respect `prefers-reduced-motion`.

## Update 2026-12-12: three.js for the desktop 3D hero

The desktop hero is a scroll-driven 3D tour (**three.js**): the camera glides from the full display to each piece and back. It is lazy-loaded only for screens 1024px+ with motion allowed, so phones never download it; the shared first-load JS is unchanged. Lighting is a studio generated in code (no HDR downloads), and the scroll choreography lives in a small tested module (`src/components/hero3d/tour.ts`). The compressed models need WebAssembly, so the CSP adds `'wasm-unsafe-eval'`, which allows WebAssembly compilation only. See `docs/3d-models.md`.

## Update 2026-12-12: anime.js removed

The 2D line-art flat-lay, the only thing anime.js drew, is replaced by a pre-rendered video of the 3D tour on phones, so `animejs` is uninstalled. Motion handles the remaining UI animation; three.js handles the desktop 3D.
