"use client";

import { logout } from "@/lib/actions/auth";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSupabase, useUser } from "../supabase-provider";
import { ThemeToggle } from "./theme-toggle";
import { LanguageSwitcher } from "./language-switcher";
import { Brand } from "./brand";
import { Menu, X, ChevronDown, ArrowUpRight, Trophy, ChartNoAxesColumnIncreasing, Grid2X2 } from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

export function Navbar({ lng }: { lng: string }) {
  const user = useUser();
  const { ready: authReady } = useSupabase();
  const pathname = usePathname();
  const router = useRouter();
  const [openMenu, setOpenMenu] = useState<{ kind: "mobile" | "tournament"; path: string } | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const tournamentRef = useRef<HTMLButtonElement>(null);
  const mobileRef = useRef<HTMLButtonElement>(null);
  const { t } = useTranslation();
  const menu = openMenu?.path === pathname ? openMenu.kind : null;

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpenMenu(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (menu === "tournament") tournamentRef.current?.focus();
        if (menu === "mobile") mobileRef.current?.focus();
        setOpenMenu(null);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => { window.removeEventListener("pointerdown", onPointerDown); window.removeEventListener("keydown", onKeyDown); };
  }, [menu]);

  const closeMenu = () => setOpenMenu(null);
  const toggle = (kind: "mobile" | "tournament") => setOpenMenu(menu === kind ? null : { kind, path: pathname });
  const isActive = (route: string) => route === "" ? pathname === `/${lng}` || pathname === `/${lng}/` : pathname === `/${lng}/${route}` || pathname.startsWith(`/${lng}/${route}/`);
  const displayName = (user?.user_metadata?.name as string | undefined)?.trim() || user?.email || "";
  const tournamentLinks = [
    { route: "standings", label: t("nav.standings"), icon: Trophy },
    { route: "ratings", label: t("nav.ratings"), icon: ChartNoAxesColumnIncreasing },
    { route: "standings960", label: t("nav.standings960"), icon: Grid2X2 },
  ];
  const navLink = (route: string, label: string) => <Link href={`/${lng}${route ? `/${route}` : ""}`} className={`nav-link ${isActive(route) ? "is-active" : ""}`} aria-current={isActive(route) ? "page" : undefined} onClick={closeMenu}>{label}</Link>;

  async function handleLogout() {
    closeMenu();
    const result = await logout();
    if (result?.redirect) router.push(`/${lng}${result.redirect}`);
  }

  const authLinks = authReady ? user ? <><Link href={`/${lng}/dashboard`} className="nav-account" onClick={closeMenu} title={displayName}><span className="account-avatar">{displayName.slice(0, 1).toUpperCase()}</span><span>{displayName}</span></Link><button type="button" className="nav-link" onClick={handleLogout}>{t("nav.logout")}</button></> : <>{navLink("login", t("nav.login"))}<Link href={`/${lng}/register`} className="btn btn-primary nav-register" onClick={closeMenu}>{t("nav.register")}<ArrowUpRight className="size-4" /></Link></> : <span className="skeleton h-10 w-28" />;

  return (
    <header className="site-header" ref={headerRef}>
      <nav className="header-inner" aria-label={t("interface.navigation")}>
        <Link href={`/${lng}`} className="brand-link" onClick={closeMenu}><Brand /></Link>
        <div className="desktop-nav">
          {navLink("", t("nav.home"))}
          <div className="nav-dropdown" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) closeMenu(); }}>
            <button type="button" ref={tournamentRef} className={`nav-link ${tournamentLinks.some(({ route }) => isActive(route)) ? "is-active" : ""}`} onClick={() => toggle("tournament")} aria-expanded={menu === "tournament"} aria-controls="tournament-navigation">{t("interface.tournament")}<ChevronDown className={`size-3.5 ${menu === "tournament" ? "rotate-180" : ""}`} /></button>
            {menu === "tournament" && <div id="tournament-navigation" className="nav-dropdown-panel">{tournamentLinks.map(({ route, label, icon: Icon }) => <Link key={route} href={`/${lng}/${route}`} onClick={closeMenu} className={isActive(route) ? "is-active" : ""}><Icon className="size-4" />{label}</Link>)}</div>}
          </div>
          {navLink("results", t("nav.results"))}
          {navLink("news", t("nav.news"))}
          {navLink("about", t("nav.about"))}
        </div>
        <div className="header-actions"><div className="header-preferences"><Suspense fallback={<span className="preference-button">{lng.toUpperCase()}</span>}><LanguageSwitcher lng={lng} /></Suspense><ThemeToggle /></div><div className="desktop-auth">{authLinks}</div><button type="button" ref={mobileRef} className="btn btn-ghost btn-square mobile-menu-toggle" onClick={() => toggle("mobile")} aria-label={t(menu === "mobile" ? "interface.closeMenu" : "interface.openMenu")} aria-expanded={menu === "mobile"} aria-controls="mobile-navigation">{menu === "mobile" ? <X className="size-5" /> : <Menu className="size-5" />}</button></div>
      </nav>
      {menu === "mobile" && <nav id="mobile-navigation" className="mobile-navigation" aria-label={t("interface.navigation")}>{navLink("", t("nav.home"))}{tournamentLinks.map(({ route, label }) => <div key={route}>{navLink(route, label)}</div>)}{navLink("results", t("nav.results"))}{navLink("news", t("nav.news"))}{navLink("about", t("nav.about"))}<div className="mobile-auth">{authLinks}</div></nav>}
    </header>
  );
}
