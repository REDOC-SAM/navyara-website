import { Collection } from "@/components/Collection";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HeroTour } from "@/components/hero3d/HeroTour";
import { HowToOrder, InstagramCta } from "@/components/Sections";
import { Handpicked, PromiseStrip, ShopByCategory, ShopByPrice } from "@/components/Showcase";
import { parseFilter } from "@/lib/catalog";
import { listVisibleProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Home({ searchParams }: Props) {
  const products = await listVisibleProducts();
  const categories = [...new Set(products.map((p) => p.category))];
  const filter = parseFilter(await searchParams, categories);
  // Featured photos fill the hero; without them it shows the drawn flat-lay.
  const heroImages = products.filter((p) => p.featured && p.images[0]).map((p) => p.images[0]);

  return (
    <>
      <Header overHero />
      <main>
        <HeroTour images={heroImages} />
        <PromiseStrip />
        <ShopByCategory products={products} />
        <ShopByPrice products={products} />
        <Handpicked products={products} />
        <Collection key={`${filter.category}-${filter.under}`} products={products} initial={filter} />
        <HowToOrder />
        <InstagramCta />
      </main>
      <Footer />
    </>
  );
}
