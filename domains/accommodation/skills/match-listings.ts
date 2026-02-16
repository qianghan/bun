import type { GuestIntent } from "../schema";
import type { AccommodationListing } from "../types";
import type { MatchResult, EntityConfidence, ConfidenceSignal } from "@/kernel/schema/entity";
import type { MatchScore } from "@/kernel/schema/types";
import { haversineDistance, BC_PLACE } from "@/lib/geo";
import { MATCHES } from "../seed/data";

const WEIGHTS = {
  dateAvailability: 0.20,
  budgetFit: 0.20,
  locationScore: 0.15,
  transitScore: 0.15,
  guestFit: 0.10,
  amenityMatch: 0.10,
  matchDayValue: 0.10,
};

function scoreDateAvailability(intent: GuestIntent): number {
  // If no dates specified, neutral score
  if (!intent.dateRange) return 70;
  // All our listings are available in the seed data
  return 90;
}

function scoreBudgetFit(intent: GuestIntent, listing: AccommodationListing): number {
  const price = listing.pricing.basePrice.value;
  if (!intent.budget) return 70;

  const { min, max } = intent.budget;
  if (price >= min && price <= max) return 95;
  if (price < min) return 60; // under budget is ok but not ideal
  // Over budget
  const overPercent = ((price - max) / max) * 100;
  if (overPercent <= 10) return 70;
  if (overPercent <= 25) return 50;
  if (overPercent <= 50) return 30;
  return 10;
}

function scoreLocation(intent: GuestIntent, listing: AccommodationListing): number {
  const attrs = listing.attributes;
  if (intent.preferredNeighborhoods.length === 0) {
    // Score by proximity to BC Place
    const distKm = haversineDistance(listing.location, BC_PLACE);
    if (distKm < 1) return 95;
    if (distKm < 3) return 80;
    if (distKm < 7) return 60;
    return 40;
  }

  if (intent.preferredNeighborhoods.includes(attrs.neighborhood)) return 95;
  return 50;
}

function scoreTransit(listing: AccommodationListing): number {
  const attrs = listing.attributes;
  const distances = attrs.venueDistances;
  if (distances.length === 0) return 50;

  const bcPlaceDist = distances[0];
  if (bcPlaceDist.walkMinutes <= 10) return 95;
  if (bcPlaceDist.walkMinutes <= 20) return 85;
  if (bcPlaceDist.transitMinutes <= 15) return 80;
  if (bcPlaceDist.transitMinutes <= 25) return 65;
  if (bcPlaceDist.transitMinutes <= 35) return 50;
  return 35;
}

function scoreGuestFit(intent: GuestIntent, listing: AccommodationListing): number {
  const maxGuests = listing.attributes.maxGuests;
  if (intent.guestCount <= maxGuests) {
    // Perfectly fits or has some room
    const ratio = intent.guestCount / maxGuests;
    if (ratio >= 0.5 && ratio <= 1.0) return 95;
    if (ratio < 0.5) return 70; // too spacious (paying for what you don't need)
    return 50;
  }
  // Too small
  return 10;
}

function scoreAmenityMatch(intent: GuestIntent, listing: AccommodationListing): number {
  if (intent.amenityPreferences.length === 0) return 75;
  const listingAmenities = listing.attributes.amenities.map((a) => a.toLowerCase());
  const matched = intent.amenityPreferences.filter((a) =>
    listingAmenities.some((la) => la.includes(a.toLowerCase()))
  ).length;
  return Math.round((matched / intent.amenityPreferences.length) * 100);
}

function scoreMatchDayValue(intent: GuestIntent, listing: AccommodationListing): number {
  if (intent.targetMatches.length === 0) return 70;

  const attrs = listing.attributes;
  const matchDayPrices = attrs.matchDayPricing;
  const relevantPrices = matchDayPrices.filter((p) => intent.targetMatches.includes(p.matchId));

  if (relevantPrices.length === 0) return 50;

  // Lower surcharge = better value
  const avgSurcharge = relevantPrices.reduce((sum, p) => sum + p.surchargePercent, 0) / relevantPrices.length;
  if (avgSurcharge <= 20) return 90;
  if (avgSurcharge <= 30) return 75;
  if (avgSurcharge <= 45) return 60;
  return 40;
}

function generateConfidence(
  intent: GuestIntent,
  listing: AccommodationListing,
  overallScore: number
): EntityConfidence {
  const signals: ConfidenceSignal[] = [];
  const attrs = listing.attributes;

  // Guest fit
  if (intent.guestCount <= attrs.maxGuests) {
    signals.push({ label: "Guest capacity", level: "high", detail: `Fits ${intent.guestCount} of ${attrs.maxGuests} max` });
  } else {
    signals.push({ label: "Guest capacity", level: "low", detail: `Only fits ${attrs.maxGuests}, need ${intent.guestCount}` });
  }

  // Transit
  const bcDist = attrs.venueDistances[0];
  if (bcDist) {
    if (bcDist.walkMinutes <= 15) {
      signals.push({ label: "Stadium proximity", level: "high", detail: `${bcDist.walkMinutes} min walk to BC Place` });
    } else if (bcDist.transitMinutes <= 20) {
      signals.push({ label: "Stadium proximity", level: "medium", detail: `${bcDist.transitMinutes} min by transit` });
    } else {
      signals.push({ label: "Stadium proximity", level: "low", detail: `${bcDist.transitMinutes} min by transit` });
    }
  }

  // Budget
  if (intent.budget) {
    const price = listing.pricing.basePrice.value;
    if (price <= intent.budget.max) {
      signals.push({ label: "Budget fit", level: "high", detail: `$${price}/night within budget` });
    } else {
      signals.push({ label: "Budget fit", level: "low", detail: `$${price}/night exceeds $${intent.budget.max} max` });
    }
  }

  // Superhost
  if (attrs.superhost) {
    signals.push({ label: "Superhost", level: "high", detail: "Experienced host with top ratings" });
  }

  const level = overallScore >= 75 ? "high" : overallScore >= 50 ? "medium" : "low";
  const summary =
    level === "high"
      ? "Strong match for your World Cup stay"
      : level === "medium"
        ? "Decent option with some trade-offs"
        : "May not fully meet your needs";

  return { overall: level, score: overallScore, signals, summary };
}

function generateHighlights(intent: GuestIntent, listing: AccommodationListing): string[] {
  const highlights: string[] = [];
  const attrs = listing.attributes;

  if (attrs.superhost) highlights.push("Superhost");
  if (attrs.instantBook) highlights.push("Instant Book");

  const bcDist = attrs.venueDistances[0];
  if (bcDist && bcDist.walkMinutes <= 15) {
    highlights.push(`${bcDist.walkMinutes}-min walk to BC Place`);
  }

  if (intent.teamAffiliation) {
    const teamMatches = MATCHES.filter(
      (m) => m.teamA === intent.teamAffiliation || m.teamB === intent.teamAffiliation
    );
    if (teamMatches.length > 0) {
      highlights.push(`Perfect for ${intent.teamAffiliation} games`);
    }
  }

  if (attrs.nearestStations.length > 0) {
    highlights.push(`${attrs.nearestStations[0].walkMinutes}-min walk to ${attrs.nearestStations[0].stationName}`);
  }

  return highlights.slice(0, 4);
}

export function matchListings(
  intent: GuestIntent,
  listings: AccommodationListing[],
  limit = 10
): MatchResult<AccommodationListing>[] {
  const results = listings
    .map((listing) => {
      const dimensions: Record<string, number> = {
        dateAvailability: scoreDateAvailability(intent),
        budgetFit: scoreBudgetFit(intent, listing),
        locationScore: scoreLocation(intent, listing),
        transitScore: scoreTransit(listing),
        guestFit: scoreGuestFit(intent, listing),
        amenityMatch: scoreAmenityMatch(intent, listing),
        matchDayValue: scoreMatchDayValue(intent, listing),
      };

      const overall = Math.round(
        Object.entries(WEIGHTS).reduce(
          (sum, [key, weight]) => sum + (dimensions[key] || 0) * weight,
          0
        )
      );

      const score: MatchScore = {
        overall,
        dimensions,
        explanation: `Scored ${overall}% overall match based on ${Object.keys(dimensions).length} dimensions.`,
      };

      return {
        entity: listing,
        score,
        confidence: generateConfidence(intent, listing, overall),
        highlights: generateHighlights(intent, listing),
      } satisfies MatchResult<AccommodationListing>;
    })
    .filter((r) => r.score.overall > 20) // filter out terrible matches
    .sort((a, b) => b.score.overall - a.score.overall)
    .slice(0, limit);

  return results;
}
