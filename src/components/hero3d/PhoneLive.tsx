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
const FADE_MS = 700;
const LOAD_BUDGET_MS = 8_000;
const MIN_FPS = 45;
const CHECK_MS = 1_500;
// The first frames compile shaders and upload textures, so they stutter on any
// phone; they say nothing about how the scene will run, so they aren't counted.
const WARMUP_MS = 1_000;

type NetNavigator = Navigator & {
  connection?: { saveData?: boolean; effectiveType?: string };
  deviceMemory?: number;
};

// Add ?debug3d to the address to log why the live scene was or wasn't used.
const debug = (...a: unknown[]) => {
  if (typeof location !== "undefined" && location.search.includes("debug3d")) console.info("[3d]", ...a);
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

/**
 * Runs on the video's clock: it starts from the video's current second, and
 * hands that second back if it gives up, so switching either way is seamless.
 */
export function PhoneLive({
  video,
  onLive,
}: {
  video: React.RefObject<HTMLVideoElement | null>;
  onLive: (live: boolean) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    if (!canTryLive()) return debug("skipped: device or network checks");

    let scene: JewelScene | null = null;
    let done = false, raf = 0, visible = true, live = false, slow = 0;
    let frames = 0, since = 0;
    let t0 = performance.now();
    const loopMs = (now: number) => (((now - t0) % LOOP_MS) + LOOP_MS) % LOOP_MS;
    const syncToVideo = (now: number) => {
      const v = video.current;
      if (v) t0 = now - v.currentTime * 1000;
    };

    const giveUp = (why: unknown) => {
      if (done) return;
      debug("gave up:", why instanceof Error ? `${why.name}: ${why.message}` : why);
      done = true;
      cancelAnimationFrame(raf);
      if (live) {
        // Hand the current moment back to the video, then fade the live scene out over it.
        const v = video.current;
        if (v) v.currentTime = loopMs(performance.now()) / 1000;
        onLive(false);
      }
      setShown(false);
      const s = scene;
      scene = null;
      window.setTimeout(() => s?.dispose(), live ? FADE_MS + 100 : 0);
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      scene?.setLoop(loopMs(now) / LOOP_MS);
      if (!visible || document.hidden || now < since) return;
      frames++;
      if (now - since < CHECK_MS) return;
      const fps = (frames * 1000) / (now - since);
      debug("fps", fps.toFixed(0));
      frames = 0;
      since = now;
      // Two slow checks in a row (3 s) send it back to the video, so a single
      // hiccup never decides it.
      if (fps < MIN_FPS) {
        if (++slow >= 2) giveUp(`slow, ${fps.toFixed(0)} fps`);
        return;
      }
      slow = 0;
      if (!live) {
        syncToVideo(now);
        scene?.setLoop(loopMs(now) / LOOP_MS);
        live = true;
        debug("showing live scene");
        setShown(true);
        onLive(true);
      }
    };

    const timer = window.setTimeout(() => {
      if (!scene) giveUp("not ready in time");
    }, LOAD_BUDGET_MS);

    import("./jewelScene")
      .then((m) => m.createJewelScene(el, { centred: true, maxPixelRatio: 1.5 }))
      .then((s) => {
        debug("scene ready");
        if (done) return s.dispose();
        window.clearTimeout(timer);
        scene = s;
        syncToVideo(performance.now());
        s.setLoop(loopMs(performance.now()) / LOOP_MS);
        s.start();
        since = performance.now() + WARMUP_MS;
        raf = requestAnimationFrame(loop);
      })
      .catch((e) => giveUp(e));

    // Pause rendering while the hero is off screen.
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!scene) return;
      if (visible) {
        scene.start();
        frames = 0;
        since = performance.now() + WARMUP_MS;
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
  }, [onLive, video]);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${shown ? "opacity-100" : "opacity-0"}`}
    />
  );
}
