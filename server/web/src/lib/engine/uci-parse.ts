// Pure parsers for UCI protocol output. No DOM, no React — easy to unit-test.

export type UciInfo = {
  depth?: number;
  seldepth?: number;
  multipv?: number;
  scoreCp?: number;
  mate?: number;
  nodes?: number;
  nps?: number;
  time?: number;
  pv?: string[];
};

export function parseInfo(line: string): UciInfo | null {
  if (!line.startsWith("info ")) return null;
  const tokens = line.split(/\s+/).slice(1);
  const out: UciInfo = {};
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    switch (t) {
      case "depth":
        out.depth = Number(tokens[++i]);
        break;
      case "seldepth":
        out.seldepth = Number(tokens[++i]);
        break;
      case "multipv":
        out.multipv = Number(tokens[++i]);
        break;
      case "score": {
        const kind = tokens[++i];
        const val = Number(tokens[++i]);
        if (kind === "cp") out.scoreCp = val;
        else if (kind === "mate") out.mate = val;
        break;
      }
      case "nodes":
        out.nodes = Number(tokens[++i]);
        break;
      case "nps":
        out.nps = Number(tokens[++i]);
        break;
      case "time":
        out.time = Number(tokens[++i]);
        break;
      case "pv":
        out.pv = tokens.slice(i + 1).filter((x) => /^[a-h][1-8][a-h][1-8][qrbnQRBN]?$/.test(x));
        i = tokens.length;
        break;
      default:
        break;
    }
  }
  return out;
}

export function parseBestMove(line: string): string | null {
  if (!line.startsWith("bestmove ")) return null;
  const m = /^bestmove\s+(\S+)/.exec(line);
  if (!m) return null;
  const move = m[1];
  if (move === "(none)" || move === "0000") return null;
  return move;
}
