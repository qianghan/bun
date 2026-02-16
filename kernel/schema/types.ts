// Domain-agnostic core types — zero accommodation references

export type EntityId = string;

export interface Coordinate {
  lat: number;
  lng: number;
}

export interface PriceAmount {
  value: number;
  currency: string;
}

export interface DateRange {
  checkIn: string; // ISO date string
  checkOut: string;
}

export interface GeoPolygon {
  coordinates: Coordinate[];
}

export type ConfidenceLevel = "high" | "medium" | "low";

export interface MatchScore {
  overall: number; // 0-100
  dimensions: Record<string, number>;
  explanation: string;
}

export interface AgentMessage {
  id: string;
  role: "user" | "agent" | "system";
  content: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}
