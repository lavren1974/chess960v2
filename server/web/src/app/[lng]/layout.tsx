import { Navbar } from "@/components/ui/navbar";
import { Footer } from "@/components/ui/footer";
import { SupabaseProvider } from "@/components/supabase-provider";
import { cn } from "@/lib/utils";
import { dir } from "i18next";
import { notFound } from "next/navigation";
import { languages } from "../i18n/settings";
import { Geist, Geist_Mono } from "next/font/google";
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { I18nProvider } from "@/components/providers/i18n-client-provider";
import Script from "next/script";
import "../globals.css";
import { getServerTranslation } from "@/app/i18n";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lng: string }>;
}): Promise<Metadata> {
  const { lng } = await params;
  const currentLng = languages.includes(lng) ? lng : languages[0];
  const { t } = await getServerTranslation(currentLng, "common");
  const description = t("meta.defaultDescription", {
    defaultValue: siteConfig.defaultDescription,
  }) as string;

  return {
    metadataBase: new URL(siteConfig.siteUrl),
    title: {
      default: siteConfig.siteName,
      template: `${siteConfig.siteName} ♟ %s`,
    },
    description,
    openGraph: {
      type: "website",
      url: siteConfig.siteUrl,
      siteName: siteConfig.siteName,
      title: siteConfig.siteName,
      description,
      images: [{ url: siteConfig.defaultOgImage, width: 1200, height: 630, alt: siteConfig.siteName }],
    },
    twitter: {
      card: "summary_large_image",
      title: siteConfig.siteName,
      description,
      images: [siteConfig.defaultOgImage],
    },
  };
}

// Inlined at build time. Empty/unset disables analytics entirely.
const plausibleSrc = process.env.NEXT_PUBLIC_PLAUSIBLE_SRC?.trim() || null;

export async function generateStaticParams() {
  return languages.map((lng) => ({ lng }));
}

interface RootLayoutProps {
  children: React.ReactNode;
  params: Promise<{
    lng: string;
  }>;
}

export default async function RootLayout({
  children,
  params,
}: RootLayoutProps) {
  const { lng } = await params;

  // Validate the dynamic locale before rendering the home page.
  if (!languages.includes(lng)) notFound();

  const { t } = await getServerTranslation(lng, "common");

  // Keep the layout static. Session state is handled on the client.

  return (
    <html
      lang={lng}
      dir={dir(lng)}
      className={cn(geistSans.className, geistSans.variable, geistMono.variable, "antialiased h-full")}
      suppressHydrationWarning // Required for DaisyUI client-side theme switching via data-theme attribute
    >
      <head>
        <meta name="darkreader-lock" />
        <script dangerouslySetInnerHTML={{ __html: `try { var saved = localStorage.getItem('theme'); document.documentElement.dataset.theme = saved === 'dark' || saved === 'lofi' ? saved : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'lofi'; } catch { document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'lofi'; }` }} />

        {/* Plausible. Opt-in via NEXT_PUBLIC_PLAUSIBLE_SRC: when the variable is
            unset no script is emitted at all. `lazyOnload` keeps an unreachable
            analytics host from stalling the page `load` event — the previous
            hardcoded host went dark and blackholed TCP, so every page sat on a
            hanging connection for the full ~21 s SYN timeout. */}
        {plausibleSrc ? (
          <>
            <Script src={plausibleSrc} strategy="lazyOnload" />
            <Script id="plausible-init" strategy="lazyOnload">
              {`
            window.plausible = window.plausible || function () {
              (plausible.q = plausible.q || []).push(arguments);
            };
            plausible.init = plausible.init || function (i) {
              plausible.o = i || {};
            };
            plausible.init();
          `}
            </Script>
          </>
        ) : null}
      </head>
      <body className="app-shell">
        <a href="#main-content" className="skip-link">{t("interface.skip")}</a>
        <I18nProvider lng={lng} namespaces={["common"]}>
          <SupabaseProvider>
            <Navbar lng={lng} />
            <main id="main-content" className="app-main" tabIndex={-1}>
              <div className="app-container">{children}</div>
            </main>
            <Footer lng={lng} />
          </SupabaseProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
