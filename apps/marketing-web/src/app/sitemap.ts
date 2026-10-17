import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { solutions } from "@/content/solutions";

const staticRoutes = [
  "",
  "/product",
  "/solutions",
  "/workflow",
  "/security",
  "/developers",
  "/pricing",
  "/about",
  "/resources",
  "/contact",
  "/privacy",
  "/cookies",
  "/terms",
  "/legal-notice",
  "/status",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = staticRoutes.map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.6,
  }));

  for (const solution of solutions) {
    entries.push({
      url: `${SITE_URL}/solutions/${solution.slug}`,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  return entries;
}
