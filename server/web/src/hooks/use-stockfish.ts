"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { usePropState } from "@/hooks/use-prop-state";
import { getEngine, type EngineEvent } from "@/lib/engine/stockfish-engine";

export type UseStockfishInput = {
  fen: string;
  enabled: boolean;
  is960: boolean;
  depth?: number;
};

export type UseStockfishOutput = {
  isReady: boolean;
  isAnalyzing: boolean;
  depth: number;
  scoreCp: number | null;
  mate: number | null;
  bestMoveUci: string | null;
  pv: string[] | null;
  error: string | null;
};

const initialOutput: UseStockfishOutput = {
  isReady: false,
  isAnalyzing: false,
  depth: 0,
  scoreCp: null,
  mate: null,
  bestMoveUci: null,
  pv: null,
  error: null,
};

export function useStockfish({ fen, enabled, is960, depth = 22 }: UseStockfishInput): UseStockfishOutput {
  const [engine] = useState(getEngine);
  const key = JSON.stringify([fen, enabled, is960, depth]);
  const emptyOutput = useMemo(() => ({ key, value: initialOutput }), [key]);
  const [output, setOutput] = usePropState(emptyOutput);
  const reqIdRef = useRef<number | null>(null);
  const subscribe = useCallback((onChange: () => void) => engine?.subscribe(onChange) ?? (() => {}), [engine]);
  const getReady = useCallback(() => engine?.isReady() ?? false, [engine]);
  const isReady = useSyncExternalStore(subscribe, getReady, () => false);

  useEffect(() => {
    if (!engine) return;
    return engine.subscribe((event: EngineEvent) => {
      if (event.kind === "error") {
        setOutput({ key, value: { ...initialOutput, error: event.message } });
        return;
      }
      if (event.kind === "ready" || event.reqId !== reqIdRef.current) return;
      setOutput((previous) => {
        const value = previous.key === key ? previous.value : initialOutput;
        if (event.kind === "bestmove") {
          return { key, value: { ...value, isAnalyzing: false, bestMoveUci: event.uci ?? value.bestMoveUci } };
        }
        const info = event.info;
        return {
          key,
          value: {
            ...value,
            depth: info.depth ?? value.depth,
            scoreCp: info.scoreCp ?? (info.mate !== undefined ? null : value.scoreCp),
            mate: info.mate ?? (info.scoreCp !== undefined ? null : value.mate),
            pv: info.pv?.length ? info.pv : value.pv,
            bestMoveUci: info.pv?.length ? info.pv[0] : value.bestMoveUci,
          },
        };
      });
    });
  }, [engine, key, setOutput]);

  useEffect(() => {
    if (!engine) return;
    reqIdRef.current = null;
    if (!enabled || !fen) {
      engine.stop();
      return;
    }

    const timer = window.setTimeout(() => {
      setOutput({ key, value: { ...initialOutput, isAnalyzing: true } });
      reqIdRef.current = engine.analyze(fen, { depth, is960 });
    }, 100);

    return () => {
      window.clearTimeout(timer);
      reqIdRef.current = null;
      engine.stop();
    };
  }, [engine, fen, enabled, is960, depth, key, setOutput]);

  // Never display a previous position's evaluation while the next request is
  // being debounced, or after analysis has been switched off.
  const value = !enabled || !fen ? initialOutput
    : output.key === key ? output.value
      : { ...initialOutput, isAnalyzing: true };
  return { ...value, isReady };
}
