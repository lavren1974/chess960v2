import "server-only";
import { getServiceRoleClient } from "@/lib/supabase/service";

// Recent form for the standings tables — the last few results of each agent,
// rendered as a strip of W/D/L badges the way a football table does it.
//
// The whole feature rests on one property of this tournament: every agent plays
// exactly once per round. "The last five matches" is therefore "the last five
// rounds", which turns a per-player windowed query into one range scan.
//
// That scan covers every agent at once, so it is loaded process-wide instead of
// per request. A page showing 30 rows would otherwise add ~170 ms of database
// time — more than the rest of the standings page costs together, on a page a
// crawler prefetches thousands of times an hour.

export type FormOutcome = "win" | "draw" | "loss";

/** Newest last, so the strip reads left to right like a football table. */
export type FormMap = Map<number, FormOutcome[]>;

/** How many results a strip shows. */
export const FORM_LENGTH = 5;

// One more round is fetched than shown. The newest round is normally still in
// progress — 105 of 960 games at the time of writing — so agents that have
// already played it would otherwise push an older result out of a strip their
// neighbours still show, and the column would compare different rounds row to
// row.
const ROUNDS_FETCHED = FORM_LENGTH + 1;

// A round takes roughly ten hours to complete at the current pace (489 rounds
// since 22 January). Ten minutes is far finer than the data can change.
const TTL_MS = 10 * 60 * 1000;

// PostgREST caps a response at 1 000 rows; six rounds are 5 760 matches.
const PAGE_SIZE = 1000;

type MatchRow = {
  round: number;
  player_white: number;
  player_black: number;
  result: string | null;
};

type Entry = {
  expiresAt: number;
  promise: Promise<FormMap>;
  /** Last successful load, kept so an expired entry can still be served. */
  settled: FormMap | null;
  refreshing: boolean;
};

const cache = new Map<number, Entry>();

function outcomeFor(result: string | null, isWhite: boolean): FormOutcome | null {
  switch ((result ?? "").trim()) {
    case "1-0":
      return isWhite ? "win" : "loss";
    case "0-1":
      return isWhite ? "loss" : "win";
    case "1/2-1/2":
    case "½-½":
      return "draw";
    default:
      return null;
  }
}

async function load(championshipId: number): Promise<FormMap> {
  const supabase = getServiceRoleClient();

  const { data: latest, error: latestError } = await supabase
    .from("sf_matches")
    .select("round")
    .eq("championship_id", championshipId)
    .eq("status", true)
    .order("round", { ascending: false })
    .limit(1);

  if (latestError) throw new Error(`failed to find latest round: ${latestError.message}`);

  const lastRound = latest?.[0]?.round;
  if (typeof lastRound !== "number") return new Map();

  const firstRound = Math.max(1, lastRound - ROUNDS_FETCHED + 1);
  const matches: MatchRow[] = [];

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("sf_matches")
      .select("round, player_white, player_black, result")
      .eq("championship_id", championshipId)
      .eq("status", true)
      .gte("round", firstRound)
      .lte("round", lastRound)
      .order("round", { ascending: true })
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (error) throw new Error(`failed to load recent matches: ${error.message}`);

    const rows = (data ?? []) as unknown as MatchRow[];
    matches.push(...rows);
    if (rows.length < PAGE_SIZE) break;
  }

  // Sorted here rather than trusted from the database: games finish while the
  // pages above are being fetched, so a row can shift between them. Ordering in
  // memory means a race can only cost one result at the edge of a strip, never
  // show them out of order.
  matches.sort((a, b) => a.round - b.round);

  const byAgent: FormMap = new Map();
  const push = (agentId: number, outcome: FormOutcome | null) => {
    if (!outcome) return;
    const strip = byAgent.get(agentId);
    if (strip) strip.push(outcome);
    else byAgent.set(agentId, [outcome]);
  };

  for (const match of matches) {
    push(match.player_white, outcomeFor(match.result, true));
    push(match.player_black, outcomeFor(match.result, false));
  }

  for (const [agentId, strip] of byAgent) {
    if (strip.length > FORM_LENGTH) byAgent.set(agentId, strip.slice(-FORM_LENGTH));
  }

  return byAgent;
}

function startLoad(championshipId: number, previous: FormMap | null): Entry {
  const entry: Entry = {
    expiresAt: Date.now() + TTL_MS,
    settled: previous,
    refreshing: true,
    promise: Promise.resolve(new Map()),
  };

  entry.promise = load(championshipId)
    .then((form) => {
      entry.settled = form;
      entry.refreshing = false;
      return form;
    })
    .catch((err) => {
      entry.refreshing = false;
      // A failed load must not be cached, or one transient error would blank the
      // column until the entry expires. Anything already loaded is kept: stale
      // form beats no form for a column that changes twice a day.
      if (entry.settled) {
        console.error("match-form: refresh failed, serving the previous load:", err);
        return entry.settled;
      }
      cache.delete(championshipId);
      throw err;
    });

  cache.set(championshipId, entry);
  return entry;
}

/**
 * Recent form for every agent in a championship, cached for {@link TTL_MS}.
 *
 * Stale-while-revalidate: once an entry expires it is still returned, and the
 * reload happens behind the request. Without that, one visitor every ten minutes
 * would wait out six sequential queries — and the data they would be waiting for
 * is at most a few minutes newer than what is already in hand, on a table that
 * only changes when a round ends, roughly twice a day.
 *
 * The promise is cached rather than its result, so callers arriving during the
 * very first load share it instead of each issuing their own.
 */
export function getMatchForm(championshipId: number): Promise<FormMap> {
  const hit = cache.get(championshipId);

  if (!hit) return startLoad(championshipId, null).promise;

  if (hit.expiresAt <= Date.now() && !hit.refreshing) {
    const refreshed = startLoad(championshipId, hit.settled);
    // Serve what we have and let the reload finish on its own. Errors are
    // handled inside startLoad, but the rejection still has to be observed here
    // or Node reports an unhandled rejection.
    if (hit.settled) {
      refreshed.promise.catch(() => {});
      return Promise.resolve(hit.settled);
    }
    return refreshed.promise;
  }

  return hit.settled ? Promise.resolve(hit.settled) : hit.promise;
}

/**
 * The strips for one page of the table, keyed by agent id.
 *
 * Only the rows actually on screen are extracted: handing all 1 920 agents to
 * the client would put roughly forty times more form data in the RSC payload
 * than the page can display.
 *
 * The column is decoration on top of the real standings, so a failure here
 * degrades to an empty column rather than an error page.
 */
export async function getFormForAgents(
  championshipId: number | null,
  agentIds: Iterable<number>,
): Promise<Record<number, FormOutcome[]>> {
  if (championshipId == null) return {};

  let form: FormMap;
  try {
    form = await getMatchForm(championshipId);
  } catch (err) {
    console.error("match-form: falling back to an empty column:", err);
    return {};
  }

  const picked: Record<number, FormOutcome[]> = {};
  for (const agentId of agentIds) {
    const strip = form.get(agentId);
    if (strip && strip.length > 0) picked[agentId] = strip;
  }
  return picked;
}
