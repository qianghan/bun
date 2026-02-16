import type { Entity, EntityPricing, EntityMedia, EntityProvider } from "@/kernel/schema";
import type { AccommodationAttributes } from "./schema";

export interface AccommodationListing extends Entity {
  attributes: AccommodationAttributes & Record<string, unknown>;
}

export interface RefinementChip {
  id: string;
  label: string;
  field: string;
  value: unknown;
  type: "add" | "remove" | "modify";
  icon?: string;
}

export function isAccommodationListing(entity: Entity): entity is AccommodationListing {
  return "propertyType" in (entity.attributes || {});
}
