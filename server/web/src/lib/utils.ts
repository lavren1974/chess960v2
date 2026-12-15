import clsx, { ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Navigates with a full document load instead of a client-side transition.
 *
 * Sign-in and sign-up run as server actions: they set the session cookie on the
 * response, but the browser Supabase client is a module-level singleton that
 * never observes it — `onAuthStateChange` does not fire, because the sign-in did
 * not go through that client. After a `router.push()` the provider keeps the
 * state it mounted with, so the navbar still offers "Login" and anything reading
 * the client context renders the visitor as a stranger. Reloading the document
 * remounts the provider, which then reads the fresh cookie.
 *
 * The path is resolved against the current origin: a bare relative destination
 * is ambiguous, and `@next/next/no-location-assign-relative-destination` is
 * right to flag it.
 *
 * Browser-only — call it from client components.
 */
export function reloadTo(path: string) {
  window.location.assign(new URL(path, window.location.origin).toString());
}
