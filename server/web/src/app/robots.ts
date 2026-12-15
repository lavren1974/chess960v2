import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

// Keep public assets and the robots file accessible without a locale prefix.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/*/results/game/",
          "/*/results/round/",
          "/*/results/player/",
          "/api/",
        ],
      },
    ],
    // Points crawlers at the pages that are worth their time. Without it they
    // discover the site only by following links, which is how they end up
    // walking the game archive.
    sitemap: `${siteConfig.siteUrl}/sitemap.xml`,
  };
}
