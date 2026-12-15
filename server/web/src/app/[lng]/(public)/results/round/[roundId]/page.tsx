import { getServerClient } from "@/lib/supabase/server";
import { getServiceRoleClient } from "@/lib/supabase/service";
import { RoundResultsLive, type RoundMatchRow } from "@/components/results/round-results-live";
import { getServerTranslation } from "@/app/i18n";
import type { AgentRow } from "@/components/agents/agent-utils";
import type { Metadata } from "next";
import { languages } from "@/app/i18n/settings";
import { notFound, redirect } from "next/navigation";
import { Swords, Trophy } from "lucide-react";

export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[]>;

export default async function RoundResultsPage({
  params,
  searchParams,
}: {
  params: Promise<{ lng: string; roundId: string }>;
  searchParams?: Promise<SearchParams>;
}) {
  const { lng, roundId } = await params;
  const sp = (searchParams ? await searchParams : {}) as SearchParams;
  const { t } = await getServerTranslation(lng, "common");
  const favoritesLoginPrompt = t("standings.favoritesLoginPrompt", {
    defaultValue: "Sign in to unlock your favorite positions.",
  });
  const loginLabel = t("nav.login", { defaultValue: "Login" });
  const id = Number(roundId);
  const champRaw = sp.champ ?? sp.championship ?? null;
  const champInput = Array.isArray(champRaw) ? champRaw[0] : champRaw;

  function parsePositiveInt(v: unknown, fallback: number): number {
    const n = typeof v === "string" ? parseInt(v, 10) : NaN;
    return Number.isFinite(n) && n > 0 ? n : fallback;
  }

  // 404 rather than a 200 error page: a 200 invites a crawler to keep the URL.
  // Round numbers come from the data, so existence is not checked here — the
  // cheap part is refusing anything that is not a positive integer.
  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  const supabase = getServiceRoleClient();
  const auth = await getServerClient();
  const { data: userData } = await auth.auth.getUser();
  const user = userData.user;
  const scope = (Array.isArray(sp.scope) ? sp.scope[0] : sp.scope) === "all" ? "all" : "latest";
  const pageSizeDefault = scope === "all" ? 200 : 30;
  const perPageRaw = sp.perPage ?? String(pageSizeDefault);
  const perPageInput = Array.isArray(perPageRaw) ? perPageRaw[0] : perPageRaw;
  const perPageCandidate = Number.parseInt(perPageInput, 10);
  const perPage = Number.isFinite(perPageCandidate) && perPageCandidate > 0 ? perPageCandidate : pageSizeDefault;

  const pageRaw = sp.page ?? "1";
  const pageInput = Array.isArray(pageRaw) ? pageRaw[0] : pageRaw;
  const pageCandidate = Number.parseInt(pageInput, 10);
  const page = Number.isFinite(pageCandidate) && pageCandidate > 0 ? pageCandidate : 1;

  const requestedChamp = parsePositiveInt(champInput, NaN);
  const envDefaultChamp = parsePositiveInt(process.env.DEFAULT_CHAMPIONSHIP_ID, NaN);

  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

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

  const favoritesRaw = sp.favorites ?? sp.fav ?? null;
  const favoritesInput = Array.isArray(favoritesRaw) ? favoritesRaw[0] : favoritesRaw;
  const favoritesOnlyRequested =
    typeof favoritesInput === "string" &&
    ["1", "true", "yes", "on"].includes(favoritesInput.toLowerCase());
  const canUseFavorites = Boolean(user);
  const favoritesOnly = canUseFavorites && favoritesOnlyRequested;
  if (favoritesOnlyRequested && !canUseFavorites) {
    const q = new URLSearchParams();
    if (scope === "all") q.set("scope", "all");
    if (champId) q.set("champ", String(champId));
    if (page > 1) q.set("page", String(page));
    if (perPage !== pageSizeDefault) q.set("perPage", String(perPage));
    redirect(`/${lng}/results/round/${id}${q.toString() ? `?${q.toString()}` : ""}`);
  }

  // Fetch current user's favorites (ids) to mark crowns client-side and filter if needed
  let favoriteIds: number[] = [];
  if (user) {
    const { data: favRows } = await supabase
      .from("sf_agent_favorites")
      .select("agent_id")
      .eq("user_id", user.id);
    if (Array.isArray(favRows)) favoriteIds = favRows.map((r: { agent_id: number }) => r.agent_id);
  }

  let matchQuery = supabase
    .from("sf_matches")
    .select("id, created_at, player_white, player_black, round, championship_id, result", { count: "exact" })
    .eq("status", true)
    .not("result", "is", null)
    .eq("round", id);
  if (champId) matchQuery = matchQuery.eq("championship_id", champId);
  if (favoritesOnly && favoriteIds.length > 0) {
    const ids = favoriteIds.join(",");
    matchQuery = matchQuery.or(`player_white.in.(${ids}),player_black.in.(${ids})`);
  }
  if (favoritesOnly && favoriteIds.length === 0) {
    const empty: RoundMatchRow[] = [];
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
              <Swords className="size-4" />
              <span className="uppercase tracking-wider">{t("results.badge", { defaultValue: "Round Results" })}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-black tracking-tight">
              {t("results.roundTitle", { id, defaultValue: `Round ${id} Results` })}
            </h1>
            <p className="text-sm sm:text-base md:text-xl text-neutral-content/70 font-medium leading-relaxed">
              {t("results.roundDescription", { defaultValue: "View all game results and match outcomes for this round." })}
            </p>
          </div>
        </header>

        {!user ? (
          <div className="card bg-base-200/50 backdrop-blur-sm border border-base-content/5 p-8 md:p-12 text-center space-y-4 rounded-[2rem]">
            <div className="size-16 bg-base-100 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
              <Trophy className="size-8 opacity-20" />
            </div>
            <p className="text-lg md:text-xl font-medium opacity-70">
              {favoritesLoginPrompt}{" "}
              <a className="link link-primary font-bold" href={`/${lng}/login`}>
                {loginLabel}
              </a>
            </p>
          </div>
        ) : null}

        <RoundResultsLive
          initial={empty}
          roundId={id}
          lng={lng}
          perPage={perPage}
          page={page}
          total={0}
          agents={{}}
          scope={scope}
          champId={champId}
          championships={championships}
          favoriteIds={favoriteIds}
          favoritesOnly={favoritesOnly}
          showFavoritesToggle={canUseFavorites}
        />
      </div>
    );
  }
  const { data, error, count } = await matchQuery.order("id", { ascending: false }).range(from, to);

  const initial: RoundMatchRow[] = Array.isArray(data) ? (data as unknown as RoundMatchRow[]) : [];
  const total = typeof count === "number" && count > 0 ? count : from + initial.length;

  // Fetch agents for current slice
  let agentsMap: Record<number, AgentRow> = {};
  if (initial.length > 0) {
    const idSet = new Set<number>();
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
            <Swords className="size-4" />
            <span className="uppercase tracking-wider">{t("results.badge", { defaultValue: "Round Results" })}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-black tracking-tight">
            {t("results.roundTitle", { id, defaultValue: `Round ${id} Results` })}
          </h1>
          <p className="text-sm sm:text-base md:text-xl text-neutral-content/70 font-medium leading-relaxed">
            {t("results.roundDescription", { defaultValue: "View all game results and match outcomes for this round." })}
          </p>
        </div>
      </header>

      {!user ? (
        <div className="card bg-base-200/50 backdrop-blur-sm border border-base-content/5 p-8 md:p-12 text-center space-y-4 rounded-[2rem]">
          <div className="size-16 bg-base-100 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
            <Trophy className="size-8 opacity-20" />
          </div>
          <p className="text-lg md:text-xl font-medium opacity-70">
            {favoritesLoginPrompt}{" "}
            <a className="link link-primary font-bold" href={`/${lng}/login`}>
              {loginLabel}
            </a>
          </p>
        </div>
      ) : null}

      <RoundResultsLive
        initial={initial}
        roundId={id}
        lng={lng}
        perPage={perPage}
        page={page}
        total={total}
        agents={agentsMap}
        scope={scope}
        champId={champId}
        championships={championships}
        favoriteIds={favoriteIds}
        favoritesOnly={favoritesOnly}
        showFavoritesToggle={canUseFavorites}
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
  params: Promise<{ lng: string; roundId: string }>;
}): Promise<Metadata> {
  const { lng, roundId } = await params;
  const currentLng = languages.includes(lng) ? lng : languages[0];
  const { t } = await getServerTranslation(currentLng, "common");
  const id = Number(roundId);
  const title = Number.isFinite(id)
    ? t("results.roundTitle", { id, defaultValue: `Round ${roundId} Results` })
    : t("results.roundTitle", { id: roundId, defaultValue: "Round Results" });
  return {
    title: title as string,
  };
}
