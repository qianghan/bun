import type { EntityId, Coordinate, PriceAmount, ConfidenceLevel, MatchScore } from "./types";

export interface EntityMedia {
  url: string;
  alt: string;
  type: "photo" | "video";
  isPrimary?: boolean;
}

export interface EntityPricing {
  basePrice: PriceAmount;
  dynamicPricing?: Record<string, PriceAmount>; // date → price
  cleaningFee?: PriceAmount;
  serviceFee?: PriceAmount;
}

export interface EntityProvider {
  id: string;
  name: string;
  avatar?: string;
  rating?: number;
  responseRate?: number;
}

export interface ConfidenceSignal {
  label: string;
  level: ConfidenceLevel;
  detail: string;
}

export interface EntityConfidence {
  overall: ConfidenceLevel;
  score: number; // 0-100
  signals: ConfidenceSignal[];
  summary: string;
}

export interface Entity {
  id: EntityId;
  title: string;
  description: string;
  location: Coordinate;
  media: EntityMedia[];
  pricing: EntityPricing;
  provider: EntityProvider;
  attributes: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
}

export interface MatchResult<T extends Entity = Entity> {
  entity: T;
  score: MatchScore;
  confidence: EntityConfidence;
  highlights: string[];
}
