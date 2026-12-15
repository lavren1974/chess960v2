
import Image from "next/image";
import { PageHeading } from "@/components/ui/page-heading";
import { getServerTranslation } from "@/app/i18n";
import { languages } from "@/app/i18n/settings";
import { getNewsSummaries } from "@/lib/news";
import Link from "next/link";
import type { Metadata } from "next";
import { Newspaper } from "lucide-react";
import { siteConfig } from "@/config/site";

interface NewsPageProps {
  params: Promise<{
    lng: string;
  }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateStaticParams() {
  return languages.map((lng) => ({ lng }));
}

export default async function NewsPage({ params, searchParams }: NewsPageProps) {
  const { lng } = await params;
  const sp = searchParams ? await searchParams : {};
  const currentLng = languages.includes(lng) ? lng : languages[0];
  const { t } = await getServerTranslation(currentLng, "news");
  const { t: tCommon } = await getServerTranslation(currentLng, "common");
  const pageSize = 5;
  const rawPage = Array.isArray(sp.page) ? sp.page[0] : sp.page;
  const parsedPage = rawPage ? Number.parseInt(rawPage, 10) : 1;
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const allNews = getNewsSummaries(currentLng, Number.MAX_SAFE_INTEGER);
  const total = allNews.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const clampedPage = Math.min(page, totalPages);
  const offset = (clampedPage - 1) * pageSize;
  const newsItems = allNews.slice(offset, offset + pageSize);

  const formatter = new Intl.DateTimeFormat(currentLng, { dateStyle: "medium" });
  const formatDate = (value: string) => {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return value;
    return formatter.format(parsed);
  };

  return (
    <div className="data-page news-page">
      <PageHeading icon={<Newspaper />} title={tCommon("nav.news")} description={tCommon("interface.newsDescription")} />

      {newsItems.length === 0 ? (
        <div className="card bg-base-200/50 backdrop-blur-sm border border-base-content/5 p-12 md:p-20 text-center space-y-6 rounded-xl">
          <div className="size-20 bg-base-100 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
            <Newspaper className="size-10 opacity-20" />
          </div>
          <p className="text-xl md:text-2xl font-bold opacity-50">{t("empty")}</p>
        </div>
      ) : (
        <div className="space-y-8">
          {newsItems.map((item) => (
            <Link key={item.slug} href={`/${currentLng}/news/${item.slug}`} className="group block rounded-xl">
              <article className="card md:card-side bg-base-100 shadow-none transition-all duration-500 border border-base-content/5 hover:border-primary/20 overflow-hidden  rounded-xl">
                {item.heroImage ? (
                  <figure className="md:w-[30%] aspect-[16/10] relative overflow-hidden bg-base-200 flex-shrink-0">
                    <Image
                      fill
                      sizes="(min-width: 768px) 30vw, 100vw"
                      unoptimized
                      src={item.heroImage}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </figure>
                ) : (
                  <div className="md:w-[30%] aspect-[16/10] bg-neutral flex items-center justify-center p-12 flex-shrink-0 relative overflow-hidden">
                    <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '20px 20px' }} />
                    <Newspaper className="size-16 text-neutral-content/20 group-hover:scale-110 transition-transform duration-500 relative z-10" />
                  </div>
                )}

                <div className="card-body md:w-2/3 p-6 md:p-7 justify-center gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <time className="text-sm font-semibold uppercase tracking-wide text-base-content/40">
                      {formatDate(item.date)}
                    </time>
                    <div className="flex items-center gap-2">
                      {item.draft && (
                        <span className="badge badge-warning font-bold text-[10px] uppercase border-none shadow-sm">
                          {t("draft", { defaultValue: "Draft" })}
                        </span>
                      )}
                      {item.locale !== currentLng && (
                        <span className="badge badge-outline font-bold text-[10px] uppercase opacity-50">
                          {t("fallback")}
                        </span>
                      )}
                    </div>
                  </div>

                  <h2 className="card-title text-xl md:text-2xl font-semibold group-hover:text-primary transition-colors duration-300 leading-tight">
                    {item.title}
                  </h2>

                  <p className="text-sm text-base-content/70 leading-relaxed line-clamp-3 font-medium">
                    {item.announcement}
                  </p>

                  <div className="card-actions justify-end mt-4">
                    <div className="btn btn-ghost group-hover:bg-primary/10 group-hover:text-primary font-semibold uppercase tracking-wider text-xs rounded-xl shadow-sm transition-all duration-300">
                      {tCommon("interface.readArticle")}
                      <Newspaper className="size-4 ml-2 transition-transform group-hover:rotate-12" />
                    </div>
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      )}

      {/* Modern Pagination */}
      {totalPages > 1 ? (
        <section className="flex flex-col items-center gap-8 py-16 border-t border-base-content/10">
          <div className="text-sm font-semibold uppercase tracking-wide opacity-30">
            {t("pageStatus", {
              page: clampedPage,
              total: totalPages,
              defaultValue: `Page ${clampedPage} of ${totalPages}`,
            })}
          </div>

          <div className="inline-flex flex-wrap justify-center items-center gap-1 bg-base-200/50 backdrop-blur-sm p-2 rounded-2xl border border-base-content/5 shadow-lg">
            <Link
              href={{ pathname: `/${currentLng}/news`, query: { page: 1 } }}
              className={`btn btn-sm sm:btn-md font-bold ${clampedPage === 1 ? "btn-disabled opacity-30" : "btn-ghost hover:bg-base-100 hover:shadow-sm"} transition-all duration-300`}
              aria-label="First page"
            >
              ««
            </Link>
            <Link
              href={{ pathname: `/${currentLng}/news`, query: { page: Math.max(1, clampedPage - 1) } }}
              className={`btn btn-sm sm:btn-md font-bold ${clampedPage === 1 ? "btn-disabled opacity-30" : "btn-ghost hover:bg-base-100 hover:shadow-sm"} transition-all duration-300`}
            >
              {t("previous", { defaultValue: "Prev" })}
            </Link>

            <div className="btn btn-sm sm:btn-md bg-base-100 border-none shadow-md no-animation pointer-events-none font-semibold min-w-[3.5rem]">
              {clampedPage}
            </div>

            <Link
              href={{ pathname: `/${currentLng}/news`, query: { page: Math.min(totalPages, clampedPage + 1) } }}
              className={`btn btn-sm sm:btn-md font-bold ${clampedPage === totalPages ? "btn-disabled opacity-30" : "btn-ghost hover:bg-base-100 hover:shadow-sm"} transition-all duration-300`}
            >
              {t("next", { defaultValue: "Next" })}
            </Link>
            <Link
              href={{ pathname: `/${currentLng}/news`, query: { page: totalPages } }}
              className={`btn btn-sm sm:btn-md font-bold ${clampedPage === totalPages ? "btn-disabled opacity-30" : "btn-ghost hover:bg-base-100 hover:shadow-sm"} transition-all duration-300`}
              aria-label="Last page"
            >
              »»
            </Link>
          </div>
        </section>
      ) : null}
    </div>
  );
}

export async function generateMetadata({ params }: NewsPageProps): Promise<Metadata> {
  const { lng } = await params;
  const currentLng = languages.includes(lng) ? lng : languages[0];
  const { t: tCommon } = await getServerTranslation(currentLng, "common");
  const title = tCommon("nav.news", { defaultValue: "News" }) as string;
  const description = tCommon("meta.defaultDescription", {
    defaultValue: siteConfig.defaultDescription,
  }) as string;
  const url = new URL(`/${currentLng}/news`, siteConfig.siteUrl).toString();
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: siteConfig.siteName,
      images: [{ url: siteConfig.defaultOgImage, width: 1200, height: 630, alt: siteConfig.siteName }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [siteConfig.defaultOgImage],
    },
  };
}
