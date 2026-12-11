"use client";

import { useEffect, useRef, useState } from "react";
import type { JewelScene } from "./jewelScene";

/*
 * Phone upgrade from the pre-rendered tour video to the live 3D scene.
 *
 * Only tried when the phone looks capable (no reduced motion or data saver,
 * 4G-class connection, enough memory and cores, WebGL2), and only after the
 * video is already playing so it never delays the first impression.
 * The video stays underneath and wins whenever the live scene can't keep up:
 * if the scene isn't ready within LOAD_BUDGET_MS, or renders below MIN_FPS,
 * it is thrown away and the video carries on.
 */

const LOOP_MS = 12_000; // same length and camera path as the video
const LOAD_BUDGET_MS = 8_000;
const MIN_FPS = 45;
const CHECK_MS = 1_500;

type NetNavigator = Navigator & {
  connection?: { saveData?: boolean; effectiveType?: string };
  deviceMemory?: number;
};

export function canTryLive(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as NetNavigator;
  if (nav.connection?.saveData) return false;
  if (nav.connection?.effectiveType && nav.connection.effectiveType !== "4g") return false;
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false;
  if ((nav.hardwareConcurrency || 8) < 4) return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

export function PhoneLive({ onLive }: { onLive: (live: boolean) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el || !canTryLive()) return;

    let scene: JewelScene | null = null;
    let done = false, raf = 0, visible = true, live = false, slow = 0;
    let frames = 0, since = 0;
    const t0 = performance.now();

    const giveUp = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      scene?.dispose();
      scene = null;
      setShown(false);
      if (live) onLive(false);
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      scene?.setProgress(((now - t0) % LOOP_MS) / LOOP_MS);
      if (!visible || document.hidden) return;
      frames++;
      if (now - since < CHECK_MS) return;
      const fps = (frames * 1000) / (now - since);
      frames = 0;
      since = now;
      // One slow check before showing is enough to stay on the video; once
      // shown, two in a row (so a single hiccup doesn't flip it back).
      if (fps < MIN_FPS) {
        if (++slow >= (live ? 2 : 1)) giveUp();
        return;
      }
      slow = 0;
      if (!live) {
        live = true;
        setShown(true);
        onLive(true);
      }
    };

    const timer = window.setTimeout(() => {
      if (!scene) giveUp();
    }, LOAD_BUDGET_MS);

    import("./jewelScene")
      .then((m) => m.createJewelScene(el, { centred: true, maxPixelRatio: 1.5 }))
      .then((s) => {
        if (done) return s.dispose();
        window.clearTimeout(timer);
        scene = s;
        s.start();
        since = performance.now();
        raf = requestAnimationFrame(loop);
      })
      .catch(giveUp);

    // Pause rendering while the hero is off screen.
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!scene) return;
      if (visible) {
        scene.start();
        frames = 0;
        since = performance.now();
      } else scene.stop();
    });
    io.observe(el);
    const ro = new ResizeObserver(() => scene?.resize());
    ro.observe(el);

    return () => {
      done = true;
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      scene?.dispose();
    };
  }, [onLive]);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${shown ? "opacity-100" : "opacity-0"}`}
    />
  );
}
