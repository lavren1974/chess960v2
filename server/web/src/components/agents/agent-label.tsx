"use client";

import Image from "next/image";

import type { AgentRow } from "@/components/agents/agent-utils";
import { FavoriteToggle } from "./favorite-toggle";

export function AgentLabel({ agent, onFavoriteChange, isFavorited, fit = false }: { agent: AgentRow; fit?: boolean; onFavoriteChange?: (agentId: number, isFav: boolean) => void; isFavorited?: boolean }) {
  const fenName = agent.color === "w" ? agent.mini_fen.toUpperCase() : agent.mini_fen.toLowerCase();
  const imgSrc = `/img/${agent.color}/${fenName}.png`;
  const spId = Number(agent.sp_id);
  const spLabel =
    Number.isFinite(spId) && spId >= 0 && spId <= 9
      ? `00${spId}`
      : Number.isFinite(spId) && spId >= 10 && spId <= 99
        ? `0${spId}`
        : String(agent.sp_id);

  // Use a unified brown-ish badge background for all players for readability
  const wrapperClass = "badge badge-md bg-emerald-700 text-emerald-50";

  const size = fit
    ? "w-full max-w-72 min-w-0 justify-center gap-1 px-1 sm:gap-2 sm:px-3"
    : "shrink-0 min-w-fit w-auto gap-2 px-3";

  return (
    <span className={`inline-flex items-center align-middle whitespace-nowrap ${size} ${wrapperClass}`}>
      <FavoriteToggle agentId={agent.id} initialFavorited={isFavorited} onChange={(isFav) => onFavoriteChange?.(agent.id, isFav)} />
      <Image
        width={160}
        height={20}
        unoptimized
        src={imgSrc}
        alt={`FEN ${agent.mini_fen} (${agent.color})`}
        className={fit
          ? "h-5 w-40 min-w-0 shrink object-contain"
          : "h-5 w-40 min-w-[160px] flex-none max-w-none object-contain inline-block"}
        loading="lazy"
      />
      <span className="font-mono">{agent.color}-{spLabel}</span>
    </span>
  );
}
