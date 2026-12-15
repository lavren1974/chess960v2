import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { fallbackLng, languages } from "./app/i18n/settings";
import { getMiddlewareClient } from "@/lib/supabase/middleware";
import { checkRateLimit, clientAddressFromForwardedFor, networkKey } from "@/lib/rate-limit";

const protectedRoutes = ["/dashboard"];

// Apply request limits to database-backed game, round and player pages.
const ENUMERABLE_PREFIXES = ["/results/game/", "/results/round/", "/results/player/"];
const ENUMERABLE_WINDOW_MS = 60_000;

// Count requests independently by client address and subnet.
const ENUMERABLE_ADDRESS_LIMIT = 30;
const ENUMERABLE_NETWORK_LIMIT = 60;

export async function proxy(request: NextRequest) {
  const response = NextResponse.next();
  const pathname = request.nextUrl.pathname;

  // The locale prefix is stripped so the enumerable check works both before and
  // after the redirect below. The lookahead keeps the two-letter strip from
  // eating the first characters of an already locale-less path like "/results/…".
  const pathForLimit = pathname.replace(/^\/[a-z]{2}(?=\/)/, "");
  const enumerablePrefix = ENUMERABLE_PREFIXES.find((prefix) => pathForLimit.startsWith(prefix));

  // Static assets and API routes need none of what follows. Enumerable paths are
  // exempted from the exemption: a dot anywhere in the path short-circuits here,
  // so /results/game/1.5 used to skip both the throttle and the id check and
  // still render a page.
  const isStaticOrApi =
    pathname.includes(".") || pathname.startsWith("/_next/") || pathname.startsWith("/api/");
  if (isStaticOrApi && !enumerablePrefix) {
    return response;
  }

  // Throttle before the locale redirect below: a crawler hitting the
  // locale-less /results/game/N would otherwise collect a 307 without ever
  // being counted.
  if (enumerablePrefix) {
    // Avoid assigning all direct requests to the same counter.
    const address =
      clientAddressFromForwardedFor(request.headers.get("x-forwarded-for")) ??
      request.headers.get("x-real-ip");
    if (address) {
      // Both counters always advance: a rejected request still happened, and
      // letting it slip past the network tally would reward retrying.
      const byAddress = checkRateLimit(address, ENUMERABLE_ADDRESS_LIMIT, ENUMERABLE_WINDOW_MS);
      const byNetwork = checkRateLimit(
        networkKey(address),
        ENUMERABLE_NETWORK_LIMIT,
        ENUMERABLE_WINDOW_MS,
      );

      if (!byAddress.allowed || !byNetwork.allowed) {
        const retryAfter = Math.max(byAddress.retryAfterSeconds, byNetwork.retryAfterSeconds);
        return new NextResponse("Too Many Requests", {
          status: 429,
          headers: {
            "Retry-After": String(retryAfter),
            "Cache-Control": "no-store",
          },
        });
      }
    }

    // Reject malformed IDs before a streamed response sends its headers.
    const idSegment = pathForLimit.slice(enumerablePrefix.length).split("/")[0];
    if (!/^[1-9][0-9]*$/.test(idSegment)) {
      return new NextResponse("Not Found", {
        status: 404,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
      });
    }
  }

  const pathnameHasLocale = languages.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`,
  );

  if (!pathnameHasLocale) {
    const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value;
    const locale = languages.includes(cookieLocale || "") ? cookieLocale! : fallbackLng;
    const newUrl = request.nextUrl.clone();
    newUrl.pathname = `/${locale}${pathname}`;
    const redirect = NextResponse.redirect(newUrl);
    // also propagate preference on redirect
    redirect.cookies.set("NEXT_LOCALE", locale, { path: "/", maxAge: 60 * 60 * 24 * 365 });
    return redirect;
  }

  const pathWithoutLocale = pathname.replace(/^\/[a-z]{2}/, "");

  // Keep cookie in sync with path locale when present
  const currentLocale = pathname.split("/")[1];
  if (languages.includes(currentLocale)) {
    response.cookies.set("NEXT_LOCALE", currentLocale, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  }

  if (protectedRoutes.some((route) => pathWithoutLocale.startsWith(route))) {
    const supabase = getMiddlewareClient(request, response);
    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      const locale = pathname.split("/")[1];
      const loginUrl = new URL(`/${locale}/login`, request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return response;
}

export const config = {
  // Keep all Next.js internals, including the dev HMR socket, out of locale redirects.
  matcher: ["/((?!api|_next|images|favicon.ico).*)"],
};
