"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/analytics/tracker";
import { formatPhone, formatPrice } from "@/lib/site";

type Props = {
  productId: string;
  number: string;
  productName: string;
  price: number;
  productUrl: string;
  disabled?: boolean;
};

function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M12.04 2C6.57 2 2.13 6.43 2.13 11.9c0 1.75.46 3.46 1.33 4.97L2 22l5.27-1.38a9.86 9.86 0 0 0 4.76 1.21h.01c5.46 0 9.9-4.43 9.9-9.9A9.86 9.86 0 0 0 12.04 2Zm5.8 14.03c-.24.68-1.42 1.32-1.96 1.37-.5.05-.97.24-3.27-.68-2.76-1.09-4.5-3.91-4.64-4.09-.13-.18-1.1-1.47-1.1-2.8 0-1.33.7-1.99.95-2.26.24-.27.53-.34.71-.34h.51c.16 0 .38-.06.6.46.23.54.77 1.87.84 2 .07.14.11.3.02.48-.09.18-.14.3-.27.45-.14.16-.29.36-.41.48-.14.13-.28.28-.12.55.16.27.7 1.16 1.51 1.88 1.04.93 1.91 1.21 2.18 1.35.27.13.43.11.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.23.6-.14.25.09 1.57.74 1.84.88.27.13.45.2.52.31.07.11.07.66-.17 1.34Z" />
    </svg>
  );
}

/**
 * Phones: opens WhatsApp directly with the order message filled in.
 * Desktop: shows the number, with buttons for the WhatsApp app or WhatsApp Web.
 */
export function OrderButton({ productId, number, productName, price, productUrl, disabled }: Props) {
  const [isMobile, setIsMobile] = useState(true);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setIsMobile(
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
        window.matchMedia("(pointer: coarse)").matches,
    );
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!number) {
    return (
      <p className="rounded-lg border border-dashed border-line p-4 text-sm text-muted">
        Ordering is not set up yet: add NEXT_PUBLIC_WHATSAPP_NUMBER.
      </p>
    );
  }

  if (disabled) {
    return (
      <button
        disabled
        className="w-full cursor-not-allowed rounded-[2px] bg-line px-6 py-4 text-sm font-semibold text-muted"
      >
        Sold out
      </button>
    );
  }

  const message = `Hi Navyara! I'd like to order:\n${productName} (${formatPrice(price)})\n${productUrl}`;
  const text = encodeURIComponent(message);
  const waMe = `https://wa.me/${number}?text=${text}`;
  const appLink = `whatsapp://send?phone=${number}&text=${text}`;
  const webLink = `https://web.whatsapp.com/send?phone=${number}&text=${text}`;

  /** order_start = the visitor actually reached out; value says which way. */
  const orderStarted = (channel: string) =>
    track("order_start", { product_id: productId, value: channel }, { leavingPage: true });

  const buttonClass =
    "flex w-full items-center justify-center gap-2 rounded-[2px] bg-whatsapp px-6 py-4 tracking-wide text-sm font-semibold text-white transition hover:brightness-95";

  if (isMobile) {
    return (
      <a href={waMe} onClick={() => orderStarted("whatsapp_mobile")} className={buttonClass}>
        <WhatsAppIcon /> Order on WhatsApp
      </a>
    );
  }

  async function copy() {
    try {
      orderStarted("copy_number"); // count the intent even if the clipboard is blocked
      await navigator.clipboard.writeText(`+${number}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the number is still visible */
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className={buttonClass}>
        <WhatsAppIcon /> Order on WhatsApp
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-title"
        >
          <div
            className="w-full max-w-sm rounded-[4px] bg-cream p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <h2 id="order-title" className="font-display text-2xl font-semibold">
                Order on WhatsApp
              </h2>
              <button onClick={() => setOpen(false)} aria-label="Close" className="-mr-1 flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-sand hover:text-ink">
                <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
                  <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <p className="mt-2 text-sm text-muted">
              Message us about <span className="font-medium text-ink">{productName}</span> and we&apos;ll
              confirm availability and share payment details.
            </p>

            <div className="mt-5 flex items-center justify-between rounded-xl border border-line bg-white px-4 py-3">
              <span className="text-lg font-semibold tracking-wide">{formatPhone(number)}</span>
              <button onClick={copy} className="text-sm font-medium text-gold-deep hover:underline">
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <div className="mt-4 grid gap-2">
              <a href={appLink} onClick={() => orderStarted("whatsapp_app")} className={buttonClass}>
                <WhatsAppIcon /> Open WhatsApp app
              </a>
              <a
                href={webLink}
                target="_blank"
                rel="noreferrer"
                onClick={() => orderStarted("whatsapp_web")}
                className="flex w-full items-center justify-center rounded-[2px] border border-line bg-white px-6 py-3.5 text-sm font-semibold text-ink hover:bg-sand"
              >
                Use WhatsApp Web
              </a>
            </div>
            <p className="mt-4 text-center text-xs text-muted">
              Or message the number from your phone.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
