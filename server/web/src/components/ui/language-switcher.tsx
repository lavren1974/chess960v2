"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import { languages } from "@/app/i18n/settings";

const names: Record<string, string> = { ru: "Русский", en: "English", de: "Deutsch", fr: "Français", es: "Español" };

export function LanguageSwitcher({ lng }: { lng: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const outside = (event: PointerEvent) => { if (!wrapper.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape" && open) { setOpen(false); trigger.current?.focus(); } };
    window.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", escape);
    return () => { window.removeEventListener("pointerdown", outside); window.removeEventListener("keydown", escape); };
  }, [open]);

  function makePath(language: string) {
    const route = pathname.replace(/^\/[^/]*/, `/${language}`);
    const query = searchParams.toString();
    return `${route}${query ? `?${query}` : ""}`;
  }

  return (
    <div ref={wrapper} className="relative" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false); }}>
      <button ref={trigger} type="button" className="btn btn-ghost preference-button" aria-label={t("interface.language")} aria-expanded={open} aria-controls="language-navigation" onClick={() => setOpen(!open)}>{lng.toUpperCase()}</button>
      {open && <ul id="language-navigation" className="language-panel absolute right-0 top-full z-50 mt-3 w-44 rounded-xl bg-base-100">{languages.map((language) => <li key={language}><Link href={makePath(language)} hrefLang={language} lang={language} className={lng === language ? "active rounded-lg" : "rounded-lg hover:bg-base-200"} aria-current={lng === language ? "true" : undefined} onClick={(event) => { setOpen(false); if (language === lng) { event.preventDefault(); return; } document.cookie = `NEXT_LOCALE=${language}; Path=/; Max-Age=31536000; SameSite=Lax`; }}>{names[language] || language.toUpperCase()}{lng === language && <Check className="size-3.5" />}</Link></li>)}</ul>}
    </div>
  );
}
