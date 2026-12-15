import { parseInfo, parseBestMove, type UciInfo } from "./uci-parse";

// Singleton wrapper around the Stockfish Web Worker.
// Lifetime is process-global so the engine survives unmount/remount of the
// PgnViewer (avoiding a 1-2 s reinit on every navigation).
//
// Concurrency model:
//   At most one `go` is active at a time. New analyze() calls during an active
//   search are queued (last-write-wins via pendingDispatch) and a `stop` is
//   issued; the queued request fires only after `bestmove` arrives. This is the
//   pattern Stockfish expects — sending position+go while a previous search is
//   still running can wedge the lite-single WASM build.

const STOCKFISH_URL = "/stockfish/stockfish-19-lite-single.js";

// If `bestmove` doesn't arrive this long after we asked the engine to `stop`,
// assume it got wedged and force-dispatch the queued request anyway.
const STOP_WATCHDOG_MS = 2000;

export type AnalyzeOptions = {
  depth: number;
  is960: boolean;
  multiPv?: number;
};

export type EngineEvent =
  | { kind: "ready" }
  | { kind: "info"; reqId: number; info: UciInfo }
  | { kind: "bestmove"; reqId: number; uci: string | null }
  | { kind: "error"; message: string };

type Subscriber = (ev: EngineEvent) => void;

class StockfishEngine {
  private worker: Worker | null = null;
  private subscribers = new Set<Subscriber>();
  private state: "idle" | "initializing" | "ready" | "error" = "idle";
  private searching = false;
  private currentReqId = 0;
  private activeReqId = 0;
  private pendingDispatch: { reqId: number; fen: string; opts: AnalyzeOptions } | null = null;
  private stopWatchdog: number | null = null;
  private lastChess960: boolean | null = null;
  private lastMultiPv: number | null = null;

  subscribe(cb: Subscriber): () => void {
    this.subscribers.add(cb);
    return () => {
      this.subscribers.delete(cb);
    };
  }

  isReady(): boolean {
    return this.state === "ready";
  }

  analyze(fen: string, opts: AnalyzeOptions): number {
    this.currentReqId += 1;
    const reqId = this.currentReqId;

    this.pendingDispatch = { reqId, fen, opts };

    if (this.state === "idle") {
      this.start();
      return reqId;
    }
    if (this.state !== "ready") {
      return reqId;
    }

    if (this.searching) {
      this.requestStop();
    } else {
      this.flushPending();
    }
    return reqId;
  }

  stop(): void {
    this.pendingDispatch = null;
    if (this.searching) this.requestStop();
  }

  dispose(): void {
    if (this.stopWatchdog != null) {
      clearTimeout(this.stopWatchdog);
      this.stopWatchdog = null;
    }
    if (this.worker) {
      try {
        this.worker.terminate();
      } catch {
        /* ignore */
      }
    }
    this.worker = null;
    this.state = "idle";
    this.searching = false;
    this.pendingDispatch = null;
    this.subscribers.clear();
  }

  private start(): void {
    if (this.state !== "idle") return;
    this.state = "initializing";
    try {
      this.worker = new Worker(STOCKFISH_URL);
    } catch (err) {
      this.state = "error";
      this.emit({ kind: "error", message: err instanceof Error ? err.message : String(err) });
      return;
    }
    this.worker.onmessage = (e: MessageEvent) => {
      const data = typeof e.data === "string" ? e.data : "";
      if (!data) return;
      for (const raw of data.split("\n")) {
        const line = raw.trim();
        if (line) this.handleLine(line);
      }
    };
    this.worker.onerror = (e: ErrorEvent) => {
      this.state = "error";
      this.emit({ kind: "error", message: e.message || "worker error" });
    };
    this.send("uci");
  }

  private send(cmd: string): void {
    if (!this.worker) return;
    this.worker.postMessage(cmd);
  }

  private handleLine(line: string): void {
    if (line === "uciok") {
      this.send("setoption name UCI_AnalyseMode value true");
      this.send("isready");
      return;
    }
    if (line === "readyok") {
      if (this.state !== "ready") {
        this.state = "ready";
        this.emit({ kind: "ready" });
        this.flushPending();
      }
      return;
    }
    if (line.startsWith("info ")) {
      const info = parseInfo(line);
      if (info && this.activeReqId === this.currentReqId) {
        this.emit({ kind: "info", reqId: this.activeReqId, info });
      }
      return;
    }
    if (line.startsWith("bestmove ")) {
      const uci = parseBestMove(line);
      const reqId = this.activeReqId;
      this.searching = false;
      if (this.stopWatchdog != null) {
        clearTimeout(this.stopWatchdog);
        this.stopWatchdog = null;
      }
      if (reqId !== 0) this.emit({ kind: "bestmove", reqId, uci });
      this.flushPending();
      return;
    }
  }

  private requestStop(): void {
    this.send("stop");
    if (this.stopWatchdog != null) clearTimeout(this.stopWatchdog);
    this.stopWatchdog = window.setTimeout(() => {
      this.stopWatchdog = null;
      if (this.searching) {
        this.searching = false;
        this.flushPending();
      }
    }, STOP_WATCHDOG_MS);
  }

  private flushPending(): void {
    if (this.state !== "ready" || this.searching) return;
    const pd = this.pendingDispatch;
    if (!pd) return;
    if (pd.reqId !== this.currentReqId) {
      this.pendingDispatch = null;
      return;
    }
    this.pendingDispatch = null;
    this.dispatch(pd.reqId, pd.fen, pd.opts);
  }

  private dispatch(reqId: number, fen: string, opts: AnalyzeOptions): void {
    if (this.lastChess960 !== opts.is960) {
      this.send(`setoption name UCI_Chess960 value ${opts.is960 ? "true" : "false"}`);
      this.lastChess960 = opts.is960;
    }
    const multiPv = opts.multiPv ?? 1;
    if (this.lastMultiPv !== multiPv) {
      this.send(`setoption name MultiPV value ${multiPv}`);
      this.lastMultiPv = multiPv;
    }
    this.send(`position fen ${fen}`);
    this.send(`go depth ${opts.depth}`);
    this.activeReqId = reqId;
    this.searching = true;
  }

  private emit(ev: EngineEvent): void {
    for (const cb of [...this.subscribers]) {
      try {
        cb(ev);
      } catch {
        /* swallow listener errors */
      }
    }
  }
}

let __engine: StockfishEngine | null = null;

export function getEngine(): StockfishEngine | null {
  if (typeof window === "undefined") return null;
  if (!__engine) __engine = new StockfishEngine();
  return __engine;
}
