import { getSheetRows } from "../lib/data/excel";
import type { MetadataRoute } from "next";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ispot-web-lilac.vercel.app";
  const products = getSheetRows("Products");
  return [
    { url: baseUrl, changeFrequency: "weekly" as const, priority: 1 },
    ...products.map((product) => ({
      url: `${baseUrl}/product/${encodeURIComponent(product.slug)}`,
      changeFrequency: "monthly" as const,
      priority: 0.6
    }))
  ];
}
