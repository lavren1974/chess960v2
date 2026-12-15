import { evaluateDisplayNameAvailability } from "@/lib/services/name-availability";
import { check, clientKey, rateLimitHeaders } from "@/lib/ratelimit";
import { NextResponse } from "next/server";

const MIN_NAME_LENGTH = 6;

export async function POST(request: Request) {
  const rl = check({ key: `name-availability:${clientKey(request)}` });
  const headers = rateLimitHeaders(rl);
  if (!rl.ok) {
    return NextResponse.json(
      { available: null, reason: "rate_limited" },
      { status: 429, headers },
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const name = (body?.name as string | undefined)?.trim();

    if (!name) {
      return NextResponse.json(
        { available: false, reason: "invalid_name" },
        { status: 400, headers },
      );
    }

    if (name.length < MIN_NAME_LENGTH) {
      return NextResponse.json(
        { available: false, reason: "too_short" },
        { status: 200, headers },
      );
    }

    const result = await evaluateDisplayNameAvailability(name);
    return NextResponse.json(result, { headers });
  } catch (error) {
    console.error("Name availability API error:", error);
    return NextResponse.json(
      { available: null, reason: "unexpected" },
      { status: 200, headers },
    );
  }
}
