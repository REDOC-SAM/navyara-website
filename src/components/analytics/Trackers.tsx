"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track } from "@/lib/analytics/tracker";
import { MAX_DWELL_MS } from "@/lib/analytics/events";

/**
 * Site-wide: a page_view on every route change, and a click listener for
 * Instagram links (they live in server-rendered markup). Mounted once in the
 * root layout.
 */
export function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    track("page_view");
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[href*='instagram.com']");
      if (link) track("instagram_click");
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}

/**
 * On a product page: one product_view on arrival, then product_dwell with the
 * time the page was actually visible (paused while the tab is in the
 * background), sent when the visitor leaves.
 */
export function ProductViewTracker({ productId }: { productId: string }) {
  useEffect(() => {
    const path = location.pathname;
    track("product_view", { product_id: productId });

    let visibleMs = 0;
    let since: number | null = document.visibilityState === "visible" ? performance.now() : null;
    let sent = false;

    const pause = () => {
      if (since !== null) visibleMs += performance.now() - since;
      since = null;
    };
    const flush = () => {
      if (sent) return;
      pause();
      sent = true;
      // Under half a second is a bounce or a misclick, not a view.
      if (visibleMs >= 500) {
        track(
          "product_dwell",
          { product_id: productId, duration_ms: Math.min(Math.round(visibleMs), MAX_DWELL_MS), path },
          { leavingPage: true },
        );
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") since = performance.now();
      else pause();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      flush(); // client-side navigation away from the product
    };
  }, [productId]);

  return null;
}
