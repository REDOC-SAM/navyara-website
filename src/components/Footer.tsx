import Link from "next/link";
import { formatPhone, site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="bg-cream">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:grid-cols-[2fr_1fr_1fr] sm:px-8">
        <div>
          <p className="font-display text-4xl font-semibold tracking-[0.08em]">NAVYARA</p>
          <p className="mt-3 max-w-xs text-sm text-muted">{site.description}</p>
        </div>
        <div>
          <p className="eyebrow">Shop</p>
          <ul className="mt-4 space-y-2 text-sm text-muted">
            <li><Link href="/#collection" className="link-underline hover:text-ink">The collection</Link></li>
            <li><Link href="/#order" className="link-underline hover:text-ink">How to order</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow">Contact</p>
          <ul className="mt-4 space-y-2 text-sm text-muted">
            {site.whatsappNumber && <li>WhatsApp {formatPhone(site.whatsappNumber)}</li>}
            <li>
              <a href={site.instagram} target="_blank" rel="noreferrer" className="link-underline hover:text-ink">
                Instagram {site.instagramHandle}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-7xl px-4 py-6 text-xs text-muted sm:px-8">
          © {new Date().getFullYear()} {site.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
