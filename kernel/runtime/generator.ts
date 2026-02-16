import { SemanticCache } from "./cache";
import type { GuestIntent } from "@/domains/accommodation/schema";
import type { AccommodationListing } from "@/domains/accommodation/types";
import type { MatchResult } from "@/kernel/schema/entity";
import parseIntent from "@/domains/accommodation/skills/parse-intent";
import { matchListings } from "@/domains/accommodation/skills/match-listings";
import { LISTINGS } from "@/domains/accommodation/seed/data";

interface PipelineResult {
  intent: GuestIntent;
  matches: MatchResult<AccommodationListing>[];
  confidence: number;
  cached: boolean;
}

const intentCache = new SemanticCache<PipelineResult>(1000, 30);

export async function runIntentPipeline(rawInput: string): Promise<PipelineResult> {
  const key = intentCache.fingerprint({ input: rawInput });

  // Check cache
  const cached = intentCache.get(key);
  if (cached) {
    return { ...cached, cached: true };
  }

  // Parse intent
  const parsed = await parseIntent(rawInput);
  const intent = parsed.data;

  // Match listings
  const matches = matchListings(intent, LISTINGS, 10);

  const result: PipelineResult = {
    intent,
    matches,
    confidence: parsed.confidence,
    cached: false,
  };

  // Cache result
  intentCache.set(key, result);

  return result;
}
