import "server-only";
import { getServiceRoleClient } from "@/lib/supabase/service";
import type { AgentRow } from "@/components/agents/agent-utils";

// Cache the immutable mapping of IDs to positions. Ratings can change.

let cached: Promise<Map<number, AgentRow>> | null = null;

// PostgREST caps a single response at 1 000 rows and there are 1 920 agents, so
// the table must be walked in ranges. A plain select() silently returns a
// partial table — which surfaces as blank agent labels on exactly those matches
// whose players fell outside the first page.
const PAGE_SIZE = 1000;

async function load(): Promise<Map<number, AgentRow>> {
  const supabase = getServiceRoleClient();
  const byId = new Map<number, AgentRow>();

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("sf_agents")
      .select("id, sp_id, mini_fen, color")
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (error) throw new Error(`failed to load agents: ${error.message}`);

    const rows = (data ?? []) as unknown as AgentRow[];
    for (const agent of rows) byId.set(agent.id, agent);
    if (rows.length < PAGE_SIZE) break;
  }

  return byId;
}

/**
 * Every agent keyed by id, loaded at most once per process.
 *
 * The promise itself is cached rather than its result, so concurrent callers
 * during startup share a single query instead of racing to issue their own.
 */
export function getAgentMap(): Promise<Map<number, AgentRow>> {
  if (!cached) {
    cached = load().catch((err) => {
      // A failed load must not be cached, or one transient database error
      // would leave the process serving empty agent labels until restarted.
      cached = null;
      throw err;
    });
  }
  return cached;
}
