"use client";

import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Chess } from "chess.js";
import type { UseStockfishOutput } from "@/hooks/use-stockfish";

type Props = {
  analysisOn: boolean;
  onToggle: () => void;
  sf: UseStockfishOutput;
  fen: string;
  is960: boolean;
};

function uciPvToSan(fen: string, pvUci: string[] | null, is960: boolean): string[] {
  if (!fen || !pvUci || pvUci.length === 0) return [];
  let chess: Chess;
  try {
    chess = new (Chess as unknown as new (fen: string, opts?: { chess960?: boolean }) => Chess)(
      fen,
      { chess960: is960 },
    );
  } catch {
    return [];
  }
  const out: string[] = [];
  for (const uci of pvUci) {
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const promotion = uci.length === 5 ? (uci[4].toLowerCase() as "q" | "r" | "b" | "n") : undefined;
    try {
      const m = chess.move({ from, to, promotion });
      if (!m) break;
      out.push(m.san);
    } catch {
      break;
    }
  }
  return out;
}

function formatPvWithMoveNumbers(sans: string[], sideToMove: "white" | "black", startMoveNumber: number): string {
  const parts: string[] = [];
  let moveNumber = startMoveNumber;
  let onBlack = sideToMove === "black";
  for (let i = 0; i < sans.length; i++) {
    if (!onBlack) {
      parts.push(`${moveNumber}.`);
      parts.push(sans[i]);
      onBlack = true;
    } else {
      if (i === 0) parts.push(`${moveNumber}...`);
      parts.push(sans[i]);
      onBlack = false;
      moveNumber += 1;
    }
  }
  return parts.join(" ");
}

function ScoreBadge({
  scoreCp,
  mate,
  sideToMove,
  isReady,
}: {
  scoreCp: number | null;
  mate: number | null;
  sideToMove: "white" | "black";
  isReady: boolean;
}) {
  if (mate != null) {
    const mateWhitePov = sideToMove === "white" ? mate : -mate;
    const cls = mateWhitePov > 0 ? "text-success" : "text-error";
    const sign = mateWhitePov > 0 ? "" : "-";
    return <span className={`text-2xl font-black tabular-nums ${cls}`}>#{sign}{Math.abs(mateWhitePov)}</span>;
  }
  if (scoreCp == null) {
    return <span className="text-2xl font-black tabular-nums opacity-30">{isReady ? "…" : "—"}</span>;
  }
  const cpWhitePov = sideToMove === "white" ? scoreCp : -scoreCp;
  const sign = cpWhitePov >= 0 ? "+" : "−";
  const value = (Math.abs(cpWhitePov) / 100).toFixed(1);
  const cls = cpWhitePov >= 50 ? "text-success" : cpWhitePov <= -50 ? "text-error" : "";
  return <span className={`text-2xl font-black tabular-nums ${cls}`}>{sign}{value}</span>;
}

export function PgnAnalysisPanel({ analysisOn, onToggle, sf, fen, is960 }: Props) {
  const { t } = useTranslation();
  const sideToMove: "white" | "black" = fen.split(" ")[1] === "b" ? "black" : "white";

  const pvSan = useMemo(() => uciPvToSan(fen, sf.pv, is960), [fen, sf.pv, is960]);
  const moveNumberStart = useMemo(() => {
    const fullMoveStr = fen.split(" ")[5];
    const n = Number(fullMoveStr);
    return Number.isFinite(n) && n > 0 ? n : 1;
  }, [fen]);

  const pvText = useMemo(
    () => formatPvWithMoveNumbers(pvSan.slice(0, 16), sideToMove, moveNumberStart),
    [pvSan, sideToMove, moveNumberStart],
  );

  return (
    <div className="rounded-xl border border-base-300 bg-base-100 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            className="toggle toggle-sm toggle-primary"
            checked={analysisOn}
            onChange={onToggle}
            aria-label={t("analysis.tooltipToggle", "Toggle engine analysis")}
          />
          <span className="text-sm font-bold uppercase tracking-wider">
            {t("analysis.title", "Engine analysis")}
          </span>
        </label>
        {analysisOn ? (
          <ScoreBadge scoreCp={sf.scoreCp} mate={sf.mate} sideToMove={sideToMove} isReady={sf.isReady} />
        ) : (
          <span className="text-2xl font-black tabular-nums opacity-30">—</span>
        )}
      </div>

      <div className="text-xs opacity-70">
        {analysisOn
          ? sf.error
            ? t("analysis.error", "Engine error: {{message}}", { message: sf.error })
            : sf.isReady
              ? sf.depth > 0
                ? `${t("analysis.engineLine", "Stockfish 19 NNUE")} · ${t("analysis.depth", "Depth {{n}}", { n: sf.depth })}`
                : t("analysis.thinking", "Thinking…")
              : t("analysis.loading", "Loading engine…")
          : t("analysis.disabled", "Analysis is off. Enable to evaluate.")}
      </div>

      {analysisOn ? (
        <div className="font-mono text-xs sm:text-sm break-words leading-relaxed h-16 sm:h-20 overflow-y-auto">
          {pvText || <span className="opacity-30">—</span>}
        </div>
      ) : null}
    </div>
  );
}
