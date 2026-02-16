import type { DateRange, PriceAmount, ConfidenceLevel } from "./types";

export interface IntentConstraint {
  field: string;
  operator: "eq" | "gte" | "lte" | "between" | "contains" | "near";
  value: unknown;
  confidence: ConfidenceLevel;
}

export interface IntentPreference {
  field: string;
  value: unknown;
  weight: number; // 0-1
  confidence: ConfidenceLevel;
}

export interface Intent {
  id: string;
  rawInput: string;
  constraints: IntentConstraint[];
  preferences: IntentPreference[];
  dateRange?: DateRange;
  budget?: { min?: PriceAmount; max?: PriceAmount };
  guestCount?: number;
  createdAt: number;
}

export interface ParsedIntent<T = Record<string, unknown>> extends Intent {
  domain: string;
  parsed: T;
  confidence: ConfidenceLevel;
  missingFields: string[];
  suggestedRefinements: string[];
}

export interface Refinement {
  type: "add" | "remove" | "modify";
  field: string;
  value: unknown;
  source: "user" | "agent";
}
