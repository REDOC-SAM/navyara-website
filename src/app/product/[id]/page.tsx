import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductViewTracker } from "@/components/analytics/Trackers";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { OrderButton } from "@/components/OrderButton";
import { ProductGallery } from "@/components/ProductGallery";
import { Reveal } from "@/components/motion/Reveal";
import { getVisibleProduct } from "@/lib/store";
import { formatPrice, site } from "@/lib/site";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const product = await getVisibleProduct((await params).id);
  if (!product) return {};
  return {
    title: product.name,
    description: product.description || site.description,
    openGraph: { images: product.images.slice(0, 1) },
  };
}

export default async function ProductPage({ params }: Params) {
  const { id } = await params;
  const product = await getVisibleProduct(id);
  if (!product) notFound();

  const soldOut = product.status === "sold_out";
  const onSale = product.compare_at_price !== null && product.compare_at_price > product.price;

  return (
    <>
      <Header />
      <ProductViewTracker productId={product.id} />
      <main className="mx-auto max-w-7xl px-4 pb-24 pt-32 sm:px-8 sm:pt-40">
        <Reveal y={8}>
          <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[0.2em] text-muted">
            <Link href="/" className="link-underline hover:text-ink">Home</Link>
            <span className="mx-2 text-gold">/</span>
            <Link
              href={`/?category=${encodeURIComponent(product.category)}#collection`}
              className="link-underline hover:text-ink"
            >
              {product.category}
            </Link>
          </nav>
        </Reveal>
        <div className="mt-8 grid gap-10 md:grid-cols-[1.1fr_1fr] md:gap-16">
          <Reveal>
            <ProductGallery images={product.images} name={product.name} />
          </Reveal>
          <div className="md:sticky md:top-36 md:self-start">
            <Reveal delay={0.1}>
              <p className="eyebrow">{product.category}</p>
              <h1 className="mt-4 font-display text-4xl font-light leading-[1.05] sm:text-5xl">
                {product.name}
              </h1>
              <div className="mt-5 flex items-center gap-3" aria-hidden>
                <span className="h-px w-10 bg-gold/60" />
                <span className="text-gold">✦</span>
                <span className="h-px w-10 bg-gold/60" />
              </div>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="mt-5 flex items-baseline gap-3">
                <span className="font-display text-4xl text-gold-deep">{formatPrice(product.price)}</span>
                {onSale && (
                  <span className="text-lg text-muted line-through">
                    {formatPrice(product.compare_at_price!)}
                  </span>
                )}
              </div>
              <p className={`mt-3 flex items-center gap-2 text-sm font-medium ${soldOut ? "text-red-700" : "text-whatsapp"}`}>
                <span className={`h-2 w-2 rounded-full ${soldOut ? "bg-red-700" : "animate-pulse bg-whatsapp"}`} />
                {soldOut ? "Sold out" : "In stock"}
              </p>
            </Reveal>

            {product.description && (
              <Reveal delay={0.3}>
                {/* Rendered as text: React escapes it, so HTML or scripts typed here never run. */}
                <p className="mt-8 whitespace-pre-line leading-relaxed text-muted">{product.description}</p>
              </Reveal>
            )}

            <Reveal delay={0.35} className="mt-10">
              <OrderButton
                productId={product.id}
                number={site.whatsappNumber}
                productName={product.name}
                price={product.price}
                productUrl={`${site.siteUrl}/product/${product.id}`}
                disabled={soldOut}
              />
            </Reveal>

            <Reveal delay={0.4}>
              <ul className="mt-10 space-y-3 border-t border-line pt-8 text-sm text-muted">
                {["Anti-tarnish finish", ...site.policies].map((p) => (
                  <li key={p} className="flex items-center gap-3">
                    <span className="text-gold">✦</span>
                    {p}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
