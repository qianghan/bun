"use client";

import type { GuestIntent } from "@/domains/accommodation/schema";

interface RefinementChipsProps {
  intent: GuestIntent;
  onRefine: (refinement: string) => void;
}

export function RefinementChips({ intent, onRefine }: RefinementChipsProps) {
  const chips: { label: string; refinement: string }[] = [];

  if (!intent.budget) {
    chips.push({ label: "Under $150/night", refinement: "budget under $150" });
    chips.push({ label: "Under $250/night", refinement: "budget under $250" });
  }

  if (intent.preferredNeighborhoods.length === 0) {
    chips.push({ label: "Near stadium", refinement: "close to stadium, walkable" });
    chips.push({ label: "Local vibe", refinement: "neighborhood feel, breweries" });
  }

  if (!intent.dateRange) {
    chips.push({ label: "Group stage", refinement: "all group stage games" });
  }

  if (intent.guestCount <= 2) {
    chips.push({ label: "More space", refinement: "looking for 2 bedrooms" });
  }

  chips.push({ label: "With parking", refinement: "need parking" });
  chips.push({ label: "Instant book", refinement: "instant book only" });

  return (
    <div className="flex flex-wrap gap-2">
      {chips.slice(0, 5).map((chip) => (
        <button
          key={chip.label}
          onClick={() => onRefine(chip.refinement)}
          className="px-3 py-1.5 rounded-full text-xs font-medium bg-cream text-charcoal-light hover:bg-sand border border-sand transition-colors"
        >
          {chip.label}
        </button>
      ))}
    </div>
  );
}
