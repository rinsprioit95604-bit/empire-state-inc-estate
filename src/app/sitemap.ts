import type { MetadataRoute } from "next";
import { services } from "@/content/services";
import { cities, localServices } from "@/content/locations";
import { getPublishedPosts } from "@/lib/public-data";
import { publicEnv } from "@/lib/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = publicEnv.siteUrl.replace(/\/$/, "");
  const staticPaths = [
    "", "/about", "/services", "/projects", "/gallery", "/before-after", "/process", "/why-choose-us", "/contact",
    "/estimate", "/consultation", "/locations", "/blog", "/faq", "/privacy-policy", "/terms", "/accessibility", "/cookie-policy",
  ];
  const posts = await getPublishedPosts();
  return [
    ...staticPaths.map((p) => ({ url: `${base}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.6 })),
    ...services.map((s) => ({ url: `${base}/services/${s.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...cities.map((c) => ({ url: `${base}/locations/${c.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...cities.flatMap((c) => Object.keys(localServices).map((k) => ({ url: `${base}/locations/${c.slug}/${k}`, changeFrequency: "monthly" as const, priority: 0.7 }))),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.published_at, changeFrequency: "yearly" as const, priority: 0.5 })),
  ];
}
