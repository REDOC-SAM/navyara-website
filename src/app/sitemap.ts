import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { listVisibleProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await listVisibleProducts();
  return [
    { url: site.siteUrl, changeFrequency: "daily", priority: 1 },
    ...products.map((p) => ({
      url: `${site.siteUrl}/product/${p.id}`,
      lastModified: p.created_at,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
