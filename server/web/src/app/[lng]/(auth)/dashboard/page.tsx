import { getServerClient } from "@/lib/supabase/server";
import { getServiceRoleClient } from "@/lib/supabase/service";
import { DashboardClient } from "./page-client";
import type { AgentRow } from "@/components/agents/agent-utils";
import type { Metadata } from "next";
import { getServerTranslation } from "@/app/i18n";
import { languages } from "@/app/i18n/settings";
import { User } from "lucide-react";

export default async function Dashboard({
  params,
}: {
  params: Promise<{ lng: string }>;
}) {
  const { lng } = await params;
  const { t } = await getServerTranslation(lng, "common");
  const supabase = await getServerClient();
  const service = getServiceRoleClient();

  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;

  if (!user) {
    return (
      <div className="max-w-6xl mx-auto px-4 pb-20">
        <div className="alert alert-error shadow-lg rounded-2xl">
          <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current flex-shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h3 className="font-bold">Authentication Required</h3>
            <div className="text-xs">Please log in to access your dashboard.</div>
          </div>
        </div>
      </div>
    );
  }

  // Load user's favorite starting positions, newest first, max 100
  let favorites: AgentRow[] = [];
  let favoriteIds: number[] = [];
  try {
    const { data: favRows } = await service
      .from("sf_agent_favorites")
      .select("agent_id, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100);

    const ids = Array.isArray(favRows) ? favRows.map((f) => f.agent_id) : [];
    favoriteIds = ids as number[];
    if (ids.length > 0) {
      const { data: agents } = await service
        .from("sf_agents")
        .select("id, sp_id, mini_fen, color")
        .in("id", ids);
      const byId = new Map((agents ?? []).map((a: AgentRow) => [a.id, a]));
      favorites = ids
        .map((id) => byId.get(id))
        .filter(Boolean) as unknown as AgentRow[];
    }
  } catch {
    // best-effort, ignore errors
  }

  // Preload first Positions page (White and Black first pages), 60 rows
  const perPage = 60;
  const page = 1;
  const from1 = 0;
  const to1 = perPage - 1;
  const from2 = perPage;
  const to2 = perPage * 2 - 1;
  const initialPositions: {
    view: "white" | "black";
    page: number;
    perPage: number;
    rows: AgentRow[];
    total: number;
    favoriteIds: number[];
    counts: { white: number; black: number };
    initialPages?: Partial<Record<"white" | "black", { page: number; perPage: number; rows: AgentRow[]; total: number }>>;
    initialExtra?: Array<{ view: "white" | "black"; page: number; perPage: number; rows: AgentRow[]; total: number }>;
  } = {
    view: "white",
    page,
    perPage,
    rows: [],
    total: 0,
    favoriteIds,
    counts: { white: 0, black: 0 },
    initialPages: {},
    initialExtra: [],
  };
  try {
    // Counts
    const [cw, cb] = await Promise.all([
      service.from("sf_agents").select("id", { count: "planned", head: true }).eq("color", "w"),
      service.from("sf_agents").select("id", { count: "planned", head: true }).eq("color", "b"),
    ]);
    initialPositions.counts = {
      white: typeof cw.count === "number" ? cw.count : 0,
      black: typeof cb.count === "number" ? cb.count : 0,
    };

    // First page (white)
    const { data: dataW } = await service
      .from("sf_agents")
      .select("id, sp_id, mini_fen, color")
      .eq("color", "w")
      .order("color", { ascending: true })
      .order("sp_id", { ascending: true })
      .order("id", { ascending: true })
      .range(from1, to1);
    initialPositions.rows = (Array.isArray(dataW) ? dataW : []) as AgentRow[];
    initialPositions.total = initialPositions.counts.white;
    initialPositions.initialPages!.white = {
      page,
      perPage,
      rows: initialPositions.rows,
      total: initialPositions.total,
    };

    // First page (black)
    const { data: dataB } = await service
      .from("sf_agents")
      .select("id, sp_id, mini_fen, color")
      .eq("color", "b")
      .order("color", { ascending: true })
      .order("sp_id", { ascending: true })
      .order("id", { ascending: true })
      .range(from1, to1);
    initialPositions.initialPages!.black = {
      page,
      perPage,
      rows: (Array.isArray(dataB) ? dataB : []) as AgentRow[],
      total: initialPositions.counts.black,
    };

    // Second page (white)
    const { data: dataW2 } = await service
      .from("sf_agents")
      .select("id, sp_id, mini_fen, color")
      .eq("color", "w")
      .order("color", { ascending: true })
      .order("sp_id", { ascending: true })
      .order("id", { ascending: true })
      .range(from2, to2);
    initialPositions.initialExtra!.push({ view: "white", page: 2, perPage, rows: (Array.isArray(dataW2) ? dataW2 : []) as AgentRow[], total: initialPositions.counts.white });

    // Second page (black)
    const { data: dataB2 } = await service
      .from("sf_agents")
      .select("id, sp_id, mini_fen, color")
      .eq("color", "b")
      .order("color", { ascending: true })
      .order("sp_id", { ascending: true })
      .order("id", { ascending: true })
      .range(from2, to2);
    initialPositions.initialExtra!.push({ view: "black", page: 2, perPage, rows: (Array.isArray(dataB2) ? dataB2 : []) as AgentRow[], total: initialPositions.counts.black });
  } catch {
    // ignore errors; client will fetch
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
            <User className="size-4" />
            <span className="uppercase tracking-wider">{t("dashboard.badge", { defaultValue: "User Dashboard" })}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-black tracking-tight">
            {t("nav.dashboard", { defaultValue: "Dashboard" })}
          </h1>
          <p className="text-sm sm:text-base md:text-xl text-neutral-content/70 font-medium leading-relaxed">
            {t("dashboard.description", { defaultValue: "Manage your profile, favorites, and browse Chess960 positions." })}
          </p>
        </div>
      </header>

      {/* `user` is handed down rather than read from the client context. This
          page is per-user and dynamic, so the server copy is both cheaper and
          authoritative — it came from getUser(), which validates the token.
          Reading it from the browser context made the profile render blank right
          after registration: the session is established by a server action, so
          the singleton browser client never fires onAuthStateChange, and the
          provider had already mounted with no session. */}
      <DashboardClient
        lng={lng}
        user={{
          id: user.id,
          email: user.email ?? null,
          createdAt: user.created_at ?? null,
          name: (user.user_metadata?.name as string | undefined) ?? null,
        }}
        favorites={favorites}
        initialPositions={initialPositions}
      />
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ lng: string }> }): Promise<Metadata> {
  const { lng } = await params;
  const currentLng = languages.includes(lng) ? lng : languages[0];
  const { t } = await getServerTranslation(currentLng, "common");
  return { title: t("nav.dashboard", { defaultValue: "Dashboard" }) as string };
}
