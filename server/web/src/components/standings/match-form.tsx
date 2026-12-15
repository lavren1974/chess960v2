"use client";

import { useTranslation } from "react-i18next";
import type { FormOutcome } from "@/lib/services/match-form";

// Shared by both standings tables so the two stay identical.

const STYLES: Record<FormOutcome, string> = {
  win: "bg-success text-success-content",
  draw: "bg-warning text-warning-content",
  loss: "bg-error text-error-content",
};

export function MatchForm({ strip, lng }: { strip?: FormOutcome[]; lng?: string }) {
  const { t } = useTranslation();

  if (!strip || strip.length === 0) {
    return <span className="opacity-40">—</span>;
  }

  return (
    <div className="flex justify-center gap-1" lang={lng}>
      {strip.map((outcome, index) => (
        <span
          key={index}
          // The letter differs per language (W/D/L, В/Н/П, S/U/N…), so the box is
          // sized rather than fitted to its content — otherwise the strips in one
          // column come out ragged.
          className={`inline-flex size-6 items-center justify-center rounded text-xs font-bold ${STYLES[outcome]}`}
          title={t(`standings.form.${outcome}Title`)}
        >
          {t(`standings.form.${outcome}`)}
        </span>
      ))}
    </div>
  );
}
