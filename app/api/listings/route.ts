import { NextResponse } from "next/server";
import type { GuestIntent } from "@/domains/accommodation/schema";
import { matchListings } from "@/domains/accommodation/skills/match-listings";
import { LISTINGS } from "@/domains/accommodation/seed/data";

export async function POST(request: Request) {
  try {
    const { intent, limit = 10 } = (await request.json()) as {
      intent: GuestIntent;
      limit?: number;
    };

    if (!intent) {
      return NextResponse.json({ error: "intent is required" }, { status: 400 });
    }

    const results = matchListings(intent, LISTINGS, limit);

    return NextResponse.json({ results, total: results.length });
  } catch (error) {
    console.error("Listings match error:", error);
    return NextResponse.json({ error: "Failed to match listings" }, { status: 500 });
  }
}
