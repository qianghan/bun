import type { AccommodationListing } from "../types";
import type { WorldCupMatch } from "../schema";
import { MATCHES } from "../seed/data";

export interface TimelineEvent {
  time: string;
  label: string;
  type: "departure" | "transit" | "arrival" | "event" | "dining" | "return";
  detail?: string;
}

export interface MatchDayPlan {
  matchId: string;
  match: WorldCupMatch;
  timeline: TimelineEvent[];
  summary: string;
}

export function generateMatchDayPlan(
  listing: AccommodationListing,
  matchId: string
): MatchDayPlan | null {
  const match = MATCHES.find((m) => m.id === matchId);
  if (!match) return null;

  const attrs = listing.attributes;
  const bcDist = attrs.venueDistances[0];
  if (!bcDist) return null;

  const matchHour = parseInt(match.time.split(":")[0]);
  const matchMinute = parseInt(match.time.split(":")[1]);
  const isWalkable = bcDist.walkMinutes <= 20;

  // Calculate departure time (arrive 90 min before kickoff)
  const arriveByMinutes = matchHour * 60 + matchMinute - 90;
  const travelTime = isWalkable ? bcDist.walkMinutes : bcDist.transitMinutes;
  const departMinutes = arriveByMinutes - travelTime - 10; // 10 min buffer

  const formatTime = (totalMinutes: number) => {
    const h = Math.floor(totalMinutes / 60) % 24;
    const m = totalMinutes % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
  };

  const timeline: TimelineEvent[] = [
    {
      time: formatTime(departMinutes),
      label: "Leave your place",
      type: "departure",
      detail: `Head out from ${listing.title.split("—")[0].trim()}`,
    },
  ];

  if (!isWalkable && attrs.nearestStations.length > 0) {
    const station = attrs.nearestStations[0];
    timeline.push({
      time: formatTime(departMinutes + station.walkMinutes),
      label: `Board at ${station.stationName}`,
      type: "transit",
      detail: `${station.line.charAt(0).toUpperCase() + station.line.slice(1)} Line toward downtown`,
    });
  }

  timeline.push({
    time: formatTime(arriveByMinutes),
    label: "Arrive at BC Place",
    type: "arrival",
    detail: "Gates open 90 minutes before kickoff",
  });

  timeline.push({
    time: match.time,
    label: `${match.teamA} vs ${match.teamB}`,
    type: "event",
    detail: `${match.stage} · BC Place`,
  });

  const matchEndMinutes = matchHour * 60 + matchMinute + 120; // ~2 hours

  timeline.push({
    time: formatTime(matchEndMinutes),
    label: "Post-match atmosphere",
    type: "dining",
    detail: isWalkable
      ? "Explore nearby restaurants and bars on foot"
      : "Grab dinner downtown before heading back",
  });

  timeline.push({
    time: formatTime(matchEndMinutes + 60),
    label: "Head home",
    type: "return",
    detail: isWalkable
      ? `${bcDist.walkMinutes}-min walk back`
      : `${bcDist.transitMinutes}-min transit ride back`,
  });

  return {
    matchId,
    match,
    timeline,
    summary: `${isWalkable ? "Walk" : "Transit"} to BC Place for ${match.teamA} vs ${match.teamB}. Leave by ${formatTime(departMinutes)}, arrive 90 min before kickoff.`,
  };
}

export function generateAllMatchDayPlans(
  listing: AccommodationListing,
  matchIds: string[]
): MatchDayPlan[] {
  return matchIds
    .map((id) => generateMatchDayPlan(listing, id))
    .filter((plan): plan is MatchDayPlan => plan !== null);
}
