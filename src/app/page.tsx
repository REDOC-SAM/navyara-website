import { Collection } from "@/components/Collection";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { HowToOrder, InstagramCta } from "@/components/Sections";
import { listVisibleProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Home() {
  const products = await listVisibleProducts();
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Marquee />
        <Collection products={products} />
        <HowToOrder />
        <InstagramCta />
      </main>
      <Footer />
    </>
  );
}
