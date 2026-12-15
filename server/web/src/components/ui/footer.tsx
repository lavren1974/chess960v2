"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Github } from "./github-icon";
import { Brand } from "./brand";
import { useTranslation } from "@/app/i18n/client";
import { siteConfig, formatCopyright } from "@/config/site";

export function Footer({ lng }: { lng: string }) {
  const { t } = useTranslation(lng, "common");
  return (
    <footer className="site-footer"><div className="footer-inner"><div className="footer-top"><div className="footer-brand"><Link href={`/${lng}`}><Brand /></Link><p>{t("interface.footerTagline")}</p></div><nav className="footer-links" aria-label={t("footer.quickLinks")}><Link href={`/${lng}/standings`}>{t("nav.standings")}</Link><Link href={`/${lng}/results/all`}>{t("nav.results")}</Link><Link href={`/${lng}/about`}>{t("nav.about")}</Link><Link href={`/${lng}/news`}>{t("nav.news")}</Link></nav><a href="https://github.com/lavren1974/Chess960v2" target="_blank" rel="noopener noreferrer" className="footer-github"><Github className="size-4" />GitHub<ArrowUpRight className="size-3.5" /></a></div><div className="footer-bottom"><span>{formatCopyright(siteConfig.copyright, siteConfig.siteName)}</span><span>{t("interface.openExperiment")}</span></div></div></footer>
  );
}
