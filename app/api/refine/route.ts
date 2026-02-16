import { NextResponse } from "next/server";
import type { GuestIntent } from "@/domains/accommodation/schema";
import { matchListings } from "@/domains/accommodation/skills/match-listings";
import { LISTINGS } from "@/domains/accommodation/seed/data";
import { createAgentClient } from "@/kernel/agent/client";
import { PARSE_INTENT_SYSTEM_PROMPT } from "@/domains/accommodation/prompts/parse-intent";

export async function POST(request: Request) {
  try {
    const { currentIntent, refinement } = (await request.json()) as {
      currentIntent: GuestIntent;
      refinement: string;
    };

    if (!currentIntent || !refinement) {
      return NextResponse.json({ error: "currentIntent and refinement required" }, { status: 400 });
    }

    // Parse the refinement as a new intent and merge
    const client = createAgentClient();
    const refinedResult = await client.parse<string, GuestIntent>(
      refinement,
      "parse-intent",
      PARSE_INTENT_SYSTEM_PROMPT
    );
    const refined = refinedResult.data;

    // Merge: refined fields override current if they're non-default
    const merged: GuestIntent = {
      guestCount: refined.guestCount !== 2 ? refined.guestCount : currentIntent.guestCount,
      dateRange: refined.dateRange || currentIntent.dateRange,
      budget: refined.budget || currentIntent.budget,
      preferredNeighborhoods: refined.preferredNeighborhoods.length > 0
        ? refined.preferredNeighborhoods
        : currentIntent.preferredNeighborhoods,
      targetMatches: refined.targetMatches.length > 0
        ? [...new Set([...currentIntent.targetMatches, ...refined.targetMatches])]
        : currentIntent.targetMatches,
      teamAffiliation: refined.teamAffiliation || currentIntent.teamAffiliation,
      amenityPreferences: [...new Set([...currentIntent.amenityPreferences, ...refined.amenityPreferences])],
      priorities: [...new Set([...currentIntent.priorities, ...refined.priorities])],
      transitPreference: refined.transitPreference !== "any"
        ? refined.transitPreference
        : currentIntent.transitPreference,
    };

    const results = matchListings(merged, LISTINGS, 10);

    return NextResponse.json({
      intent: merged,
      results,
      total: results.length,
      confidence: refinedResult.confidence,
    });
  } catch (error) {
    console.error("Refine error:", error);
    return NextResponse.json({ error: "Failed to refine" }, { status: 500 });
  }
}
