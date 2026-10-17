import type { MetadataRoute } from "next";

// genere dynamiquement, pointe vers le sitemap deja construit en phase 6
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/cookie-preferences"],
    },
    sitemap: `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://bindora.app"}/sitemap.xml`,
  };
}
