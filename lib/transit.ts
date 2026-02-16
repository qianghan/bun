import type { Coordinate } from "@/kernel/schema";
import { haversineDistance, BC_PLACE } from "./geo";
import { STATIONS } from "@/domains/accommodation/seed/data";

export function estimateTransitTime(from: Coordinate, to: Coordinate = BC_PLACE): number {
  const distKm = haversineDistance(from, to);
  // Rough estimate: ~3 min per km by transit (incl. walking + waiting)
  return Math.round(distKm * 3 + 5);
}

export function findNearestStations(location: Coordinate, limit = 3) {
  return STATIONS.map((station) => ({
    ...station,
    distanceKm: haversineDistance(location, station.coordinate),
    walkMinutes: Math.round(haversineDistance(location, station.coordinate) * 12), // ~12 min/km walking
  }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

export function getRouteToBCPlace(stationId: string): string[] {
  // Simplified route descriptions
  const routes: Record<string, string[]> = {
    "stadium-chinatown": ["Walk to BC Place (3 min)"],
    waterfront: ["Expo Line to Stadium-Chinatown (4 min)", "Walk to BC Place (3 min)"],
    granville: ["Expo Line to Stadium-Chinatown (3 min)", "Walk to BC Place (3 min)"],
    burrard: ["Expo Line to Stadium-Chinatown (5 min)", "Walk to BC Place (3 min)"],
    "main-st": ["Expo Line to Stadium-Chinatown (3 min)", "Walk to BC Place (3 min)"],
    "commercial-broadway": ["Expo Line to Stadium-Chinatown (8 min)", "Walk to BC Place (3 min)"],
    metrotown: ["Expo Line to Stadium-Chinatown (22 min)", "Walk to BC Place (3 min)"],
    "yaletown-roundhouse": ["Canada Line to Waterfront (3 min)", "Expo Line to Stadium-Chinatown (3 min)", "Walk to BC Place (3 min)"],
    "olympic-village": ["Canada Line to Waterfront (5 min)", "Expo Line to Stadium-Chinatown (3 min)", "Walk to BC Place (3 min)"],
    "broadway-city-hall": ["Canada Line to Waterfront (7 min)", "Expo Line to Stadium-Chinatown (3 min)", "Walk to BC Place (3 min)"],
    "richmond-brighouse": ["Canada Line to Waterfront (25 min)", "Expo Line to Stadium-Chinatown (3 min)", "Walk to BC Place (3 min)"],
    lansdowne: ["Canada Line to Waterfront (22 min)", "Expo Line to Stadium-Chinatown (3 min)", "Walk to BC Place (3 min)"],
  };
  return routes[stationId] || ["Take SkyTrain to Stadium-Chinatown", "Walk to BC Place (3 min)"];
}

export function formatTransitTime(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}
