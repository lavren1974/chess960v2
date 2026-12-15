"use client";

import Link from "next/link";
import { Brand } from "@/components/ui/brand";

import { register } from "@/lib/actions/auth";
import { useState } from "react";
import { useParams } from "next/navigation";
import { reloadTo } from "@/lib/utils";
import NameInput from "@/components/ui/name-input";
import { AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function RegisterClient() {
  const [errors, setErrors] = useState<string[]>([]);
  const params = useParams();
  const { t } = useTranslation();
  const lng = params.lng as string;

  async function handleSubmit(formData: FormData) {
    setErrors([]);
    formData.append('language', lng);

    const result = await register(formData);

    if (result?.errors) {
      setErrors(result.errors.map(error => t(`auth.errors.${error}`)));
    } else if (result?.redirect) {
      // Full load, not router.push: see reloadTo. The 200 ms sleep that used to
      // sit here was an attempt at the same problem — the session is set by the
      // server action, so the client provider has to be remounted to see it.
      reloadTo(`/${lng}${result.redirect}`);
    }
  }

  return (
    <div className="auth-shell">
      <form action={handleSubmit} className="auth-card">
        <div className="auth-heading"><Brand /><h1>{t("auth.register")}</h1><p>{t("interface.registerIntro")}</p></div>

        {errors.length > 0 && (
          <div className="bg-error/10 border border-error/30 text-error px-4 py-3 rounded-lg mb-6">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span className="font-medium">{t('auth.registrationFailed')}:</span>
            </div>
            <ul className="list-disc ml-5 space-y-1">
              {errors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="space-y-4">
          <NameInput />

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-base-content/80 mb-1">
              {t('auth.email')}
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              name="email"
              placeholder={t('auth.emailPlaceholder')}
              required
              className="input input-bordered w-full bg-base-200 focus:bg-base-100 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-base-content/80 mb-1">
              {t('auth.password')}
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              name="password"
              placeholder={t('auth.passwordPlaceholder')}
              required
              className="input input-bordered w-full bg-base-200 focus:bg-base-100 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="passwordConfirm" className="block text-sm font-medium text-base-content/80 mb-1">
              {t('auth.confirmPassword')}
            </label>
            <input
              id="passwordConfirm"
              type="password"
              autoComplete="new-password"
              name="passwordConfirm"
              placeholder={t('auth.confirmPasswordPlaceholder')}
              required
              className="input input-bordered w-full bg-base-200 focus:bg-base-100 transition-colors"
            />
          </div>

          <button type="submit" className="btn btn-primary w-full">
            {t('auth.register')}
          </button>
        </div>
      <p className="auth-alternative">{t("interface.hasAccount")}<Link href={`/${lng}/login`}>{t("nav.login")}</Link></p>
      </form>
    </div>
  );
}
