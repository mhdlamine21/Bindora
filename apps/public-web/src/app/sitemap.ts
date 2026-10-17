import type { MetadataRoute } from "next";
import { publicApi } from "@/lib/api-client";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const result = await publicApi.listContents();

  const entries: MetadataRoute.Sitemap = [{ url: "/", changeFrequency: "daily", priority: 1 }];

  if (result !== null) {
    for (const content of result.data) {
      entries.push({
        url: `/articles/${content.slug}`,
        lastModified: content.published_at,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  }

  return entries;
}
