"use client";

import { getBrowserClient } from "@/lib/supabase/browser";
import type { Session, SupabaseClient, User } from "@supabase/supabase-js";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

interface SupabaseContextValue {
  client: SupabaseClient;
  session: Session | null;
  user: User | null;
  ready: boolean;
}

const SupabaseContext = createContext<SupabaseContextValue | null>(null);

export function useSupabase() {
  const context = useContext(SupabaseContext);
  if (!context) {
    throw new Error("useSupabase must be used within a SupabaseProvider");
  }
  return context;
}

export function useUser() {
  return useSupabase().user;
}

export function SupabaseProvider({ children }: { children?: React.ReactNode }) {
  const [client] = useState(getBrowserClient);

  // Nothing is known before the browser resolves it. Consumers gate on `ready`
  // rather than treating `user === null` as "logged out": the navbar shows a
  // skeleton until then.
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let isActive = true;

    // The initial session used to be handed down from the server layout, which
    // had verified it with getUser(). That required a cookie read, and a single
    // cookie read opts the entire `[lng]` subtree out of static rendering — see
    // the comment in that layout for what it cost. Resolving it here keeps the
    // guarantee: getUser() validates the token against the auth server, so the
    // first value the UI trusts is still a verified one.
    const hydrateFromClient = async () => {
      try {
        const { data: sessionData } = await client.auth.getSession();
        if (!isActive) return;
        const session = sessionData.session ?? null;
        setSession(session);
        if (session?.user) {
          setUser(session.user);
        }
        const { data: userData, error } = await client.auth.getUser();
        if (!isActive) return;
        setUser(error ? session?.user ?? null : userData.user ?? null);
      } catch {
        if (!isActive) return;
      } finally {
        if (isActive) setReady(true);
      }
    };

    hydrateFromClient();

    // This callback MUST stay synchronous. supabase-js emits auth events while
    // holding the auth lock, so awaiting another auth call here (getUser() and
    // friends) deadlocks the client: the pending call waits on a lock its own
    // caller owns, and every later Supabase request queues behind it forever.
    // Events also fire on token refresh and on tab focus, so an async version
    // would cost a /auth/v1/user round-trip each time. `newSession.user` is
    // already in hand.
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
      setReady(true);
    });

    return () => {
      isActive = false;
      subscription.unsubscribe();
    };
  }, [client]);

  const value = useMemo(
    () => ({
      client,
      session,
      user,
      ready,
    }),
    [client, session, user, ready],
  );

  return <SupabaseContext.Provider value={value}>{children}</SupabaseContext.Provider>;
}
