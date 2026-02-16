import type { Coordinate, GeoPolygon, PriceAmount } from "@/kernel/schema";

export type PropertyType = "apartment" | "private-room" | "basement-suite" | "condo" | "townhouse" | "studio";

export interface NeighborhoodInfo {
  id: string;
  name: string;
  slug: string;
  description: string;
  vibe: string[];
  walkScore: number;
  polygon: GeoPolygon;
  center: Coordinate;
  avgNightlyRate: number;
}

export interface TransitInfo {
  stationName: string;
  line: "expo" | "canada" | "millennium";
  walkMinutes: number;
  coordinate: Coordinate;
}

export interface VenueDistance {
  venueName: string;
  transitMinutes: number;
  walkMinutes: number;
  description: string;
}

export interface MatchDayPrice {
  matchId: string;
  date: string;
  surchargePercent: number;
  nightlyRate: PriceAmount;
}

export interface WorldCupMatch {
  id: string;
  date: string; // ISO date
  time: string; // e.g. "19:00"
  teamA: string;
  teamB: string;
  stage: string;
  venue: string;
  venueCoord: Coordinate;
}

export interface Neighborhood {
  id: string;
  name: string;
  slug: string;
  description: string;
  vibe: string[];
  walkScore: number;
  polygon: GeoPolygon;
  center: Coordinate;
  avgNightlyRate: number;
  highlights: string[];
}

export interface SkyTrainStation {
  id: string;
  name: string;
  line: "expo" | "canada" | "millennium";
  coordinate: Coordinate;
}

export interface AccommodationAttributes {
  propertyType: PropertyType;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  amenities: string[];
  neighborhood: string; // neighborhood ID
  nearestStations: TransitInfo[];
  venueDistances: VenueDistance[];
  matchDayPricing: MatchDayPrice[];
  houseRules: string[];
  instantBook: boolean;
  superhost: boolean;
}

export interface GuestIntent {
  guestCount: number;
  dateRange: { checkIn: string; checkOut: string } | null;
  budget: { min: number; max: number } | null;
  preferredNeighborhoods: string[];
  targetMatches: string[]; // match IDs
  teamAffiliation: string | null;
  amenityPreferences: string[];
  priorities: string[]; // e.g. "close to stadium", "budget-friendly"
  transitPreference: "walking" | "transit" | "any";
}
