"use client";

import { NEIGHBORHOODS } from "@/domains/accommodation/seed/data";
import type { PropertyType } from "@/domains/accommodation/schema";
import { cn } from "@/lib/utils";

interface ListingFormData {
  neighborhood: string;
  propertyType: PropertyType;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  amenities: string[];
  basePrice: number;
}

interface ListingFormProps {
  data: ListingFormData;
  onChange: (data: ListingFormData) => void;
}

const PROPERTY_TYPES: { value: PropertyType; label: string }[] = [
  { value: "apartment", label: "Apartment" },
  { value: "condo", label: "Condo" },
  { value: "townhouse", label: "Townhouse" },
  { value: "studio", label: "Studio" },
  { value: "private-room", label: "Private Room" },
  { value: "basement-suite", label: "Basement Suite" },
];

const ALL_AMENITIES = [
  "WiFi", "Kitchen", "AC", "Washer/Dryer", "TV", "Parking",
  "Gym", "Pool", "Balcony", "Patio", "BBQ", "Workspace",
  "Dishwasher", "Coffee Maker", "Hair Dryer",
];

export function ListingForm({ data, onChange }: ListingFormProps) {
  const update = (field: keyof ListingFormData, value: unknown) => {
    onChange({ ...data, [field]: value });
  };

  const toggleAmenity = (amenity: string) => {
    const current = data.amenities;
    update(
      "amenities",
      current.includes(amenity) ? current.filter((a) => a !== amenity) : [...current, amenity]
    );
  };

  return (
    <div className="space-y-5">
      {/* Neighborhood */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-charcoal">Neighborhood</label>
        <select
          value={data.neighborhood}
          onChange={(e) => update("neighborhood", e.target.value)}
          className="w-full px-3 py-2.5 rounded-lg border border-sand bg-white text-sm focus:outline-none focus:border-sage"
          aria-label="Select neighborhood"
        >
          <option value="">Select neighborhood</option>
          {NEIGHBORHOODS.map((n) => (
            <option key={n.id} value={n.id}>{n.name}</option>
          ))}
        </select>
      </div>

      {/* Property Type */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-charcoal">Property Type</label>
        <div className="grid grid-cols-2 gap-2">
          {PROPERTY_TYPES.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => update("propertyType", value)}
              className={cn(
                "px-3 py-2 rounded-lg border text-sm text-left transition-colors",
                data.propertyType === value
                  ? "border-sage bg-sage/10 text-moss font-medium"
                  : "border-sand text-charcoal-light hover:border-sage/50"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Bedrooms / Bathrooms / Guests */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Bedrooms", field: "bedrooms" as const, value: data.bedrooms },
          { label: "Bathrooms", field: "bathrooms" as const, value: data.bathrooms },
          { label: "Max Guests", field: "maxGuests" as const, value: data.maxGuests },
        ].map(({ label, field, value }) => (
          <div key={field} className="space-y-1.5">
            <label className="text-xs font-medium text-charcoal">{label}</label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => update(field, Math.max(field === "maxGuests" ? 1 : 0, value - 1))}
                className="w-8 h-8 rounded-full border border-sand flex items-center justify-center text-charcoal hover:bg-cream"
                aria-label={`Decrease ${label}`}
              >
                -
              </button>
              <span className="text-sm font-medium w-4 text-center">{value}</span>
              <button
                onClick={() => update(field, value + 1)}
                className="w-8 h-8 rounded-full border border-sand flex items-center justify-center text-charcoal hover:bg-cream"
                aria-label={`Increase ${label}`}
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Price */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-charcoal">Nightly Rate (CAD)</label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone text-sm">$</span>
          <input
            type="number"
            value={data.basePrice || ""}
            onChange={(e) => update("basePrice", parseInt(e.target.value) || 0)}
            className="w-full pl-7 pr-3 py-2.5 rounded-lg border border-sand bg-white text-sm focus:outline-none focus:border-sage"
            placeholder="150"
            aria-label="Nightly rate in CAD"
          />
        </div>
      </div>

      {/* Amenities */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-charcoal">Amenities</label>
        <div className="flex flex-wrap gap-2">
          {ALL_AMENITIES.map((amenity) => (
            <button
              key={amenity}
              onClick={() => toggleAmenity(amenity)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs transition-colors",
                data.amenities.includes(amenity)
                  ? "bg-moss text-white"
                  : "bg-cream text-charcoal-light hover:bg-sand"
              )}
            >
              {amenity}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
