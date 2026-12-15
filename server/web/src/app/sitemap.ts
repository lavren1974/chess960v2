import type { MetadataRoute } from "next";
import { fallbackLng, languages } from "@/app/i18n/settings";
import { getNewsSummaries } from "@/lib/news";
import { siteConfig } from "@/config/site";

// Skip individual matches to keep the multilingual sitemap bounded.

const BASE = siteConfig.siteUrl;

/** Paths relative to `/{lng}`; the empty string is the locale home page. */
const INDEXABLE_PATHS = [
  "",
  "/about",
  "/news",
  "/standings",
  "/standings960",
  "/ratings",
  "/results/all",
] as const;

/**
 * The hreflang set for one page, including a self-reference and `x-default`.
 *
 * Google asks every language version to list all of them, itself included —
 * omitting the self-reference is the usual way these sets end up ignored.
 * `x-default` points at English because that is what `proxy()` serves a visitor
 * with no locale cookie.
 */
function alternatesFor(path: string): Record<string, string> {
  const languagesMap: Record<string, string> = {};
  for (const lng of languages) {
    languagesMap[lng] = `${BASE}/${lng}${path}`;
  }
  languagesMap["x-default"] = `${BASE}/${fallbackLng}${path}`;
  return languagesMap;
}

/**
 * Published article slugs across every locale, newest first.
 *
 * The union is taken over all locales on purpose: an article translated only
 * into Russian still deserves an entry, and `/en/news/<slug>` resolves for it
 * because the loader falls back to whatever locale exists. Drafts are filtered
 * explicitly rather than trusted to the loader — `getNewsSlugs()` keeps a
 * directory whose fallback-locale file is missing, and a half-written article in
 * the sitemap is an invitation to index it.
 */
function publishedArticles(): Array<{ slug: string; lastModified: Date }> {
  const newest = new Map<string, number>();

  for (const lng of languages) {
    for (const summary of getNewsSummaries(lng, Number.MAX_SAFE_INTEGER)) {
      if (summary.draft) continue;
      const known = newest.get(summary.slug);
      if (known === undefined || summary.timestamp > known) {
        newest.set(summary.slug, summary.timestamp);
      }
    }
  }

  return [...newest.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([slug, timestamp]) => ({ slug, lastModified: new Date(timestamp) }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = INDEXABLE_PATHS.map((path) => ({
    url: `${BASE}/${fallbackLng}${path}`,
    alternates: { languages: alternatesFor(path) },
  }));

  // `lastModified` is set only where a real date exists. Standings and ratings
  // change constantly, but claiming that would just invite crawlers to refetch
  // them forever, and a build timestamp would be a lie about the content.
  for (const { slug, lastModified } of publishedArticles()) {
    const path = `/news/${slug}`;
    entries.push({
      url: `${BASE}/${fallbackLng}${path}`,
      lastModified,
      alternates: { languages: alternatesFor(path) },
    });
  }

  return entries;
}
