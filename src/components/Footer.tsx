import Link from "next/link";
import { formatPhone, site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="bg-silk-deep text-cream/80">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:grid-cols-[2fr_1fr_1fr] sm:px-8">
        <div>
          <p className="font-display text-3xl tracking-[0.3em] text-cream">NAVYARA</p>
          <p className="mt-2 font-script text-3xl text-gold-light">everyday shine</p>
          <p className="mt-4 max-w-xs text-sm text-cream/65">{site.description}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-gold-light">Shop</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/#collection" className="link-underline hover:text-cream">The collection</Link></li>
            <li><Link href="/#categories" className="link-underline hover:text-cream">Categories</Link></li>
            <li><Link href="/#order" className="link-underline hover:text-cream">How to order</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-gold-light">Contact</p>
          <ul className="mt-4 space-y-2 text-sm">
            {site.whatsappNumber && <li>WhatsApp {formatPhone(site.whatsappNumber)}</li>}
            <li>
              <a href={site.instagram} target="_blank" rel="noreferrer" className="link-underline hover:text-cream">
                Instagram {site.instagramHandle}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <p className="mx-auto max-w-7xl px-4 py-6 text-xs text-cream/50 sm:px-8">
          © {new Date().getFullYear()} {site.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
