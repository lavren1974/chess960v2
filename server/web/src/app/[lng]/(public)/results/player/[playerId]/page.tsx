import { getServiceRoleClient } from "@/lib/supabase/service";
import { PlayerResultsLive, type PlayerMatchRow } from "@/components/results/player-results-live";
import { getServerTranslation } from "@/app/i18n";
import type { AgentRow } from "@/components/agents/agent-utils";
import { AgentLabel } from "@/components/agents/agent-label";
import type { Metadata } from "next";
import { languages } from "@/app/i18n/settings";
import { notFound } from "next/navigation";
import { getAgentMap } from "@/lib/services/agents";
import { User, TrendingUp } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PlayerResultsPage({
  params,
  searchParams,
}: {
  params: Promise<{ lng: string; playerId: string }>;
  searchParams?: Promise<Record<string, string | string[]>>;
}) {
  const { lng, playerId } = await params;
  const sp = (searchParams ? await searchParams : {}) as Record<string, string | string[]>;
  const { t } = await getServerTranslation(lng, "common");
  const id = Number(playerId);
  const champRaw = sp.champ ?? sp.championship ?? null;
  const champInput = Array.isArray(champRaw) ? champRaw[0] : champRaw;

  // 404 rather than a 200 error page, for the same reason as the game viewer:
  // a 200 tells a crawler the URL is real. The agent map is already resident in
  // the process, so checking that the player actually exists is free and closes
  // off everything outside the 1 920 seeded agents.
  if (!Number.isInteger(id) || id <= 0 || !(await getAgentMap()).has(id)) {
    notFound();
  }

  function parsePositiveInt(v: unknown, fallback: number): number {
    const n = typeof v === "string" ? parseInt(v, 10) : NaN;
    return Number.isFinite(n) && n > 0 ? n : fallback;
  }

  const perPageDefault = 30;
  const perPageRaw = sp.perPage ?? String(perPageDefault);
  const perPageInput = Array.isArray(perPageRaw) ? perPageRaw[0] : perPageRaw;
  const perPage = parsePositiveInt(perPageInput, perPageDefault);

  const pageRaw = sp.page ?? "1";
  const pageInput = Array.isArray(pageRaw) ? pageRaw[0] : pageRaw;
  const page = parsePositiveInt(pageInput, 1);
  const requestedChamp = parsePositiveInt(champInput, NaN);
  const envDefaultChamp = parsePositiveInt(process.env.DEFAULT_CHAMPIONSHIP_ID, NaN);

  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  const supabase = getServiceRoleClient();
  const { data: champs } = await supabase
    .from("sf_championships")
    .select("id, status, start_date")
    .order("start_date", { ascending: false });
  const championships = Array.isArray(champs) ? champs : [];
  const champIdSet = new Set(championships.map((c) => c.id));
  const latestActiveChamp =
    championships.find((c) => c.status === "active")?.id ?? (championships[0]?.id ?? null);
  let champId: number | null = null;
  for (const candidate of [requestedChamp, envDefaultChamp, latestActiveChamp]) {
    if (Number.isFinite(candidate) && champIdSet.has(candidate as number)) {
      champId = candidate as number;
      break;
    }
  }

  let total = 0;
  let matchQuery = supabase
    .from("sf_matches")
    .select("id, created_at, player_white, player_black, round, championship_id, result", { count: "exact" })
    .eq("status", true)
    .not("result", "is", null)
    .or(`player_white.eq.${id},player_black.eq.${id}`);
  if (champId) matchQuery = matchQuery.eq("championship_id", champId);
  const { data, error, count } = await matchQuery.order("id", { ascending: false }).range(from, to);

  const initial: PlayerMatchRow[] = Array.isArray(data) ? (data as unknown as PlayerMatchRow[]) : [];
  if (typeof count === "number") total = count;

  // Fetch agents (both sides from initial rows) plus the requested player id
  let agentsMap: Record<number, AgentRow> = {};
  {
    const idSet = new Set<number>([id]);
    for (const m of initial) {
      idSet.add(m.player_white);
      idSet.add(m.player_black);
    }
    const ids = Array.from(idSet);
    const { data: agents } = await supabase
      .from("sf_agents")
      .select("id, sp_id, mini_fen, color")
      .in("id", ids);
    if (Array.isArray(agents)) {
      agentsMap = Object.fromEntries((agents as unknown as AgentRow[]).map((a) => [a.id, a]));
    }
  }

  // Fetch current ELO for this player
  let currentElo: number | null = null;
  {
    const { data: eloRow } = await supabase
      .from("sf_agents")
      .select("current_elo")
      .eq("id", id)
      .maybeSingle();
    if (eloRow && typeof eloRow.current_elo === "number") {
      currentElo = eloRow.current_elo as number;
    }
  }

  const displayName = agentsMap[id] ? `${agentsMap[id].color}-${agentsMap[id].sp_id}` : String(id);
  const titleTemplate = t("results.playerTitle", { name: "__NAME__" });
  const [titleBefore, titleAfter] = titleTemplate.split("__NAME__");

  return (
    <div className="max-w-6xl mx-auto px-4 pb-20 space-y-24">
      {/* Premium Header with Blueprint Background */}
      <header className="relative py-8 md:py-12 text-center overflow-hidden rounded-[2rem] md:rounded-[3rem] bg-neutral text-neutral-content min-h-[200px] flex flex-col items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-secondary/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral via-neutral/50 to-transparent" />
        <div className="absolute top-0 left-0 w-full h-full opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }} />

        {/* Animated Blobs */}
        <div className="absolute top-1/4 -left-20 w-72 h-72 bg-primary/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-secondary/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '75ms' }} />

        <div className="relative z-10 space-y-4 max-w-3xl px-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/20 backdrop-blur-md text-primary text-sm font-bold border border-primary/20 animate-fade-in">
            <User className="size-4" />
            <span className="uppercase tracking-wider">{t("results.playerBadge", { defaultValue: "Player Profile" })}</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight flex flex-wrap items-center justify-center gap-3">
              <span>{titleBefore}</span>
              {agentsMap[id] ? (
                <span className="inline-block">
                  <AgentLabel agent={agentsMap[id]} />
                </span>
              ) : (
                <span>{displayName}</span>
              )}
              <span>{titleAfter}</span>
            </h1>

            {currentElo != null ? (
              <div className="flex items-center justify-center gap-2 text-base md:text-lg font-medium text-neutral-content/80">
                <TrendingUp className="size-4" />
                <span>{t("results.currentElo", { defaultValue: "Current ELO" })}: </span>
                <span className="badge badge-success badge-md font-black text-sm">{currentElo}</span>
              </div>
            ) : null}
          </div>

          <p className="text-sm sm:text-base md:text-lg text-neutral-content/70 font-medium leading-relaxed">
            {t("results.playerDescription", { defaultValue: "View all match results and game history for this position." })}
          </p>
        </div>
      </header>

      <PlayerResultsLive
        initial={initial}
        playerId={id}
        lng={lng}
        agents={agentsMap}
        perPage={perPage}
        page={page}
        total={total}
        champId={champId}
        championships={championships}
      />

      {error ? (
        <div className="alert alert-warning shadow-lg rounded-2xl">
          <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current flex-shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span className="font-medium">Unable to fetch initial results: {error.message}</span>
        </div>
      ) : null}
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lng: string; playerId: string }>;
}): Promise<Metadata> {
  const { lng, playerId } = await params;
  const currentLng = languages.includes(lng) ? lng : languages[0];
  const { t } = await getServerTranslation(currentLng, "common");
  const title = t("results.playerTitle", { name: playerId, defaultValue: `Player ${playerId} Results` }) as string;
  return {
    title,
  };
}
