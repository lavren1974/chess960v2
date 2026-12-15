import { getServiceRoleClient } from "@/lib/supabase/service";
import { getServerTranslation } from "@/app/i18n";
import { PgnViewer } from "@/components/pgn/pgn-viewer";
import { BackButton } from "@/components/ui/back-button";
import type { AgentRow } from "@/components/agents/agent-utils";
import { getAgentMap } from "@/lib/services/agents";
import { AgentLabel } from "@/components/agents/agent-label";
import type { Metadata } from "next";
import { languages } from "@/app/i18n/settings";
import { notFound } from "next/navigation";
import { Eye } from "lucide-react";

// Dynamic route: render on demand so PGN/agents are always fresh.
export const dynamic = "force-dynamic";

// Agent labels are rendered via <AgentLabel>, showing mini-FEN images + color/id.

export default async function GamePage({
  params,
}: {
  params: Promise<{ lng: string; matchId: string }>;
}) {
  const { lng, matchId } = await params;
  const { t } = await getServerTranslation(lng, "common");
  const id = Number(matchId);

  // Return a missing page for malformed game IDs.
  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  const supabase = getServiceRoleClient();
  const { data, error } = await supabase
    .from("sf_matches")
    .select("id, pgn, player_white, player_black, result, round")
    .eq("id", id)
    .limit(1)
    .maybeSingle();

  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-4 pb-20">
        <div className="alert alert-error shadow-lg rounded-2xl">
          <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current flex-shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="font-medium">{t("results.gameLoadError")}</span>
        </div>
      </div>
    );
  }

  // An id nobody ever played is a different case from a match whose PGN has not
  // been written yet: the first does not exist, the second is a real page that
  // will fill in. Only the second deserves a 200.
  if (!data) {
    notFound();
  }

  // The participant list is cached across requests.
  let aWhite: AgentRow | undefined;
  let aBlack: AgentRow | undefined;
  if (data?.player_white != null && data?.player_black != null) {
    const agents = await getAgentMap();
    aWhite = agents.get(data.player_white);
    aBlack = agents.get(data.player_black);
  }

  function splitScores(result: string | null | undefined): [string, string] {
    const r = (result || "").trim();
    if (r === "1-0") return ["1", "0"];
    if (r === "0-1") return ["0", "1"];
    if (r === "1/2-1/2" || r === "½-½") return ["1/2", "1/2"];
    return ["-", "-"];
  }
  const [wScore, bScore] = splitScores(data?.result);

  const HeaderBlock = (
    <div className="card bg-base-100 shadow-xl border border-base-content/5 rounded-[2rem] p-2 sm:p-6 space-y-4 sm:space-y-6 min-w-0">
      <h2 className="text-2xl md:text-3xl font-black text-center tracking-tight">
        {t("results.matchDetails", { defaultValue: "Match Details" })}
      </h2>
      <div className="flex justify-center">
        <div className="card bg-base-200/50 backdrop-blur-sm border border-base-content/5 rounded-2xl w-full min-w-0 px-1 sm:px-3">
          <table className="table table-fixed">
            <tbody>
              <tr>
                <td className="text-center px-0 sm:px-2 py-4">
                  {aWhite ? (
                    <a href={`/${lng}/results/player/${aWhite.id}`} className="block min-w-0 rounded-full hover:brightness-110">
                      <AgentLabel agent={aWhite} fit />
                    </a>
                  ) : (
                    <span className="badge badge-ghost">-</span>
                  )}
                </td>
                <td className="w-10 sm:w-16 px-0 font-black text-base sm:text-2xl text-center align-middle py-4">{wScore}</td>
              </tr>
              <tr>
                <td className="text-center px-0 sm:px-2 py-4">
                  {aBlack ? (
                    <a href={`/${lng}/results/player/${aBlack.id}`} className="block min-w-0 rounded-full hover:brightness-110">
                      <AgentLabel agent={aBlack} fit />
                    </a>
                  ) : (
                    <span className="badge badge-ghost">-</span>
                  )}
                </td>
                <td className="w-10 sm:w-16 px-0 font-black text-base sm:text-2xl text-center align-middle py-4">{bScore}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="flex justify-center">
        <a className="btn btn-primary sm:btn-lg max-w-full rounded-full" href={`/${lng}/results/all`}>
          {t("nav.allResults", { defaultValue: "All Results" })}
        </a>
      </div>
    </div>
  );

  if (!data.pgn) {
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
              <Eye className="size-4" />
              <span className="uppercase tracking-wider">{t("results.gameBadge", { defaultValue: "Game Viewer" })}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-black tracking-tight">
              {t("results.gameTitle", { id, defaultValue: `Game ${id}` })}
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-neutral-content/70 font-medium leading-relaxed">
              {t("results.gameDescription", { defaultValue: "Watch and analyze this chess game with interactive replay." })}
            </p>
          </div>
        </header>

        <div className="space-y-8">
          <div className="flex">
            <BackButton fallbackHref={`/${lng}/results/all`}>← {t("viewer.back")}</BackButton>
          </div>

          {HeaderBlock}

          <div className="alert alert-warning shadow-lg rounded-2xl">
            <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current flex-shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span className="font-medium">{t("results.noGamePgn")}</span>
          </div>
        </div>
      </div>
    );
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
            <Eye className="size-4" />
            <span className="uppercase tracking-wider">{t("results.gameBadge", { defaultValue: "Game Viewer" })}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-black tracking-tight">
            {t("results.gameTitle", { id, defaultValue: `Game ${id}` })}
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-neutral-content/70 font-medium leading-relaxed">
            {t("results.gameDescription", { defaultValue: "Watch and analyze this chess game with interactive replay." })}
          </p>
        </div>
      </header>

      <div className="space-y-8">
        <div className="flex">
          <BackButton fallbackHref={`/${lng}/results/all`}>← {t("viewer.back")}</BackButton>
        </div>
        <PgnViewer pgn={data.pgn} asideTop={HeaderBlock} enableAnalysis />
      </div>
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lng: string; matchId: string }>;
}): Promise<Metadata> {
  const { lng, matchId } = await params;
  const currentLng = languages.includes(lng) ? lng : languages[0];
  const { t } = await getServerTranslation(currentLng, "common");
  const gameLabel = t("results.headers.game", { defaultValue: "Game" }) as string;
  return {
    title: `${gameLabel} ${matchId}`,
  };
}
