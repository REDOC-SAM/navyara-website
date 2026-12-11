import Link from "next/link";
import { availableTiers, categoryCovers } from "@/lib/catalog";
import { formatPrice } from "@/lib/site";
import type { Product } from "@/lib/types";
import { ProductCard, ProductImage } from "./ProductCard";
import { ScrollRow } from "./ScrollRow";
import { Reveal } from "./motion/Reveal";

/** "Shop by" in serif with one flowing script word, centred, with a gold flourish. */
export function SectionTitle({
  lead,
  accent,
  sub,
  light = false,
}: {
  lead: string;
  accent: string;
  sub?: string;
  light?: boolean;
}) {
  return (
    <Reveal className="text-center">
      <h2 className={`font-display text-4xl font-light sm:text-5xl ${light ? "text-cream" : "text-ink"}`}>
        {lead}{" "}
        <span className={`font-script text-5xl sm:text-6xl ${light ? "text-gold-light" : "text-gold-deep"}`}>
          {accent}
        </span>
      </h2>
      <div className="mt-3 flex items-center justify-center gap-3" aria-hidden>
        <span className={`h-px w-12 ${light ? "bg-gold-light/50" : "bg-gold/60"}`} />
        <span className={light ? "text-gold-light" : "text-gold"}>✦</span>
        <span className={`h-px w-12 ${light ? "bg-gold-light/50" : "bg-gold/60"}`} />
      </div>
      {sub && <p className={`mx-auto mt-4 max-w-md text-sm ${light ? "text-cream/75" : "text-muted"}`}>{sub}</p>}
    </Reveal>
  );
}

const icon = "h-7 w-7 stroke-gold-deep";

// Only claims the brand makes itself. Edit with the client before adding more.
const promises = [
  {
    title: "Anti-tarnish",
    body: "Pieces made to keep their shine",
    svg: (
      <svg viewBox="0 0 32 32" fill="none" strokeWidth="1.3" className={icon} aria-hidden>
        <path d="M16 3l2.6 7.4L26 13l-7.4 2.6L16 23l-2.6-7.4L6 13l7.4-2.6z" />
        <path d="M25 22l1 2.8 2.8 1-2.8 1-1 2.8-1-2.8-2.8-1 2.8-1z" />
      </svg>
    ),
  },
  {
    title: "Made for every day",
    body: "Light, easy pieces to live in",
    svg: (
      <svg viewBox="0 0 32 32" fill="none" strokeWidth="1.3" className={icon} aria-hidden>
        <circle cx="16" cy="16" r="5.5" />
        <path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M6.8 25.2l2.8-2.8M22.4 9.6l2.8-2.8" />
      </svg>
    ),
  },
  {
    title: "Shipping across India",
    body: "Sent to you wherever you are",
    svg: (
      <svg viewBox="0 0 32 32" fill="none" strokeWidth="1.3" className={icon} aria-hidden>
        <path d="M4 10l12-6 12 6v12l-12 6-12-6z" />
        <path d="M4 10l12 6 12-6M16 16v12M10 7l12 6" />
      </svg>
    ),
  },
  {
    title: "Order on WhatsApp",
    body: "One message, no checkout",
    svg: (
      <svg viewBox="0 0 32 32" fill="none" strokeWidth="1.3" className={icon} aria-hidden>
        <path d="M16 4C9.4 4 4 8.9 4 15c0 2.6 1 5 2.7 6.9L5.5 28l5.8-2.4c1.4.5 3 .8 4.7.8 6.6 0 12-4.9 12-11S22.6 4 16 4z" />
        <path d="M11 13.5h10M11 17.5h6" />
      </svg>
    ),
  },
];

export function PromiseStrip() {
  return (
    <section className="border-b border-line bg-pearl">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-y-8 px-4 py-10 sm:px-8 md:grid-cols-4">
        {promises.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.08} y={16} className="flex flex-col items-center px-2 text-center">
            {p.svg}
            <p className="mt-3 font-display text-lg">{p.title}</p>
            <p className="mt-0.5 text-xs text-muted">{p.body}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/** Arch-topped category tiles, a classic Indian jewellery-shop motif. */
export function ShopByCategory({ products }: { products: Product[] }) {
  const covers = categoryCovers(products);
  if (covers.length < 2) return null;
  return (
    <section id="categories" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-20 sm:px-8 sm:py-28">
      <SectionTitle lead="Shop by" accent="category" />
      <ScrollRow className="mt-14" innerClassName="snap-x">
        <div className="mx-auto flex w-max gap-5 pb-2 sm:gap-8">
        {covers.map((c, i) => (
          <Reveal key={c.category} delay={i * 0.06} className="w-40 shrink-0 snap-start sm:w-48">
            <Link href={`/?category=${encodeURIComponent(c.category)}#collection`} className="group block text-center">
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-full border border-gold/40 bg-sand p-1.5">
                <div className="h-full w-full overflow-hidden rounded-t-full">
                  <ProductImage
                    src={c.image}
                    alt=""
                    className="h-full w-full transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.07]"
                  />
                </div>
              </div>
              <p className="mt-4 font-display text-xl transition-colors group-hover:text-gold-deep">{c.category}</p>
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
                {c.count} {c.count === 1 ? "piece" : "pieces"}
              </p>
            </Link>
          </Reveal>
        ))}
        </div>
      </ScrollRow>
    </section>
  );
}

/** Silk band with price ceilings: affordable is the point, so make it easy to browse by budget. */
export function ShopByPrice({ products }: { products: Product[] }) {
  const tiers = availableTiers(products);
  if (tiers.length === 0) return null;
  return (
    <section className="bg-silk py-20 text-cream sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-8">
        <SectionTitle lead="Shop by" accent="price" sub="Find something lovely for every budget." light />
        <div className={`mt-12 grid gap-4 sm:gap-6 ${tiers.length === 1 ? "sm:grid-cols-1" : tiers.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
          {tiers.map((t, i) => (
            <Reveal key={t.under} delay={i * 0.1}>
              <Link
                href={`/?under=${t.under}#collection`}
                className="group flex flex-col items-center border border-gold-light/35 bg-black/10 px-6 py-9 text-center backdrop-blur-[2px] transition-colors hover:border-gold-light/80 hover:bg-black/20"
              >
                <span className="text-[11px] uppercase tracking-[0.35em] text-cream/70">Under</span>
                <span className="mt-2 font-display text-5xl font-light text-gold-light">{formatPrice(t.under)}</span>
                <span className="mt-4 text-xs uppercase tracking-[0.22em] text-cream/80 transition-colors group-hover:text-cream">
                  {t.count} {t.count === 1 ? "piece" : "pieces"} →
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Pieces the owner marked as featured in the admin. */
export function Handpicked({ products }: { products: Product[] }) {
  const featured = products.filter((p) => p.featured).slice(0, 4);
  if (featured.length < 2) return null;
  return (
    <section className="bg-sand/60 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <SectionTitle lead="Handpicked" accent="for you" />
        <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 lg:grid-cols-4">
          {featured.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
