"use client";

import { usePropState } from "@/hooks/use-prop-state";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function RoundJump({
  lng,
  scope,
  champId,
  favoritesOnly = false,
  initialRound,
}: {
  lng: string;
  scope: "latest" | "all";
  champId: number | null;
  favoritesOnly?: boolean;
  initialRound?: number;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const inputId = useId();
  const [roundInput, setRoundInput] = usePropState<string>(initialRound ? String(initialRound) : "");


  const params = new URLSearchParams();
  if (scope === "all") params.set("scope", "all");
  if (champId) params.set("champ", String(champId));
  if (favoritesOnly) params.set("favorites", "1");
  const qs = params.toString();
  // A plain string href, so <Link> gets a stable value instead of a fresh
  // object on every render.
  const href = roundInput
    ? `/${lng}/results/round/${roundInput}${qs ? `?${qs}` : ""}`
    : null;

  return (
    // A <form> is what makes Enter work: with a single field the browser
    // submits implicitly, so keyboard and click share one code path.
    <form
      className="flex items-center gap-2 text-sm"
      onSubmit={(e) => {
        e.preventDefault();
        if (href) router.push(href);
      }}
    >
      <label className="opacity-70" htmlFor={inputId}>
        {t("standings.viewRound")}
      </label>
      <input
        id={inputId}
        type="number"
        min={1}
        className="input input-bordered input-sm w-28"
        value={roundInput}
        onChange={(e) => setRoundInput(e.target.value)}
        placeholder="e.g. 1"
      />
      {href ? (
        <Link className="btn btn-sm btn-outline" href={href}>
          {t("standings.open")}
        </Link>
      ) : (
        <button type="button" className="btn btn-sm btn-disabled" aria-disabled>
          {t("standings.open")}
        </button>
      )}
    </form>
  );
}
