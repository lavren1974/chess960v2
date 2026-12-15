"use client";

import Link from "next/link";
import { Brand } from "@/components/ui/brand";

import { login } from "@/lib/actions/auth";
import { useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { reloadTo } from "@/lib/utils";
import { useTranslation } from "react-i18next";

export default function LoginClient() {
  const [error, setError] = useState<string | null>(null);
  const params = useParams();
  const searchParams = useSearchParams();
  const { t } = useTranslation();
  const notice = searchParams.get("notice");
  const lng = params.lng as string;

  async function handleSubmit(formData: FormData) {
    setError(null);
    formData.append("language", lng);
    const result = await login(formData);

    if (result?.error) {
      setError(result.error);
    } else if (result?.redirect) {
      // Full load, not router.push — see reloadTo: the session is established by
      // the server action, so the client provider must remount to observe it.
      const redirectTo = searchParams.get("redirect");
      if (redirectTo && redirectTo.startsWith("/")) {
        reloadTo(redirectTo);
      } else {
        reloadTo(`/${lng}${result.redirect}`);
      }
    }
  }

  return (
    <div className="auth-shell">
      <form action={handleSubmit} className="auth-card">
        <div className="auth-heading"><Brand /><h1>{t("auth.login")}</h1><p>{t("interface.loginIntro")}</p></div>

        {notice && (
          <div className="bg-info/10 border border-info/30 text-info px-4 py-3 rounded-lg mb-6">
            {t(`auth.errors.${notice}`)}
          </div>
        )}

        {error && (
          <div className="bg-error/10 border border-error/30 text-error px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-base-content/80 mb-1">
              {t("auth.email")}
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              name="email"
              placeholder={t("auth.email")}
              required
              className="input input-bordered w-full bg-base-200 focus:bg-base-100 transition-colors"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-base-content/80 mb-1">
              {t("auth.password")}
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              name="password"
              placeholder={t("auth.password")}
              required
              className="input input-bordered w-full bg-base-200 focus:bg-base-100 transition-colors"
            />
          </div>
          <button type="submit" className="btn btn-primary w-full">
            {t("auth.login")}
          </button>
        </div>
      <p className="auth-alternative">{t("interface.noAccount")}<Link href={`/${lng}/register`}>{t("nav.register")}</Link></p>
      </form>
    </div>
  );
}
