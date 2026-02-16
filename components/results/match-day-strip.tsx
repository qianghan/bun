"use client";

import { Train } from "lucide-react";
import type { AccommodationListing } from "@/domains/accommodation/types";
import { cn } from "@/lib/utils";

interface MatchDayStripProps {
  listing: AccommodationListing;
}

export function MatchDayStrip({ listing }: MatchDayStripProps) {
  const attrs = listing.attributes;
  const bcDist = attrs.venueDistances[0];
  if (!bcDist) return null;

  const isWalkable = bcDist.walkMinutes <= 20;

  return (
    <div
      className={cn(
        "flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs",
        isWalkable ? "bg-sage/10 text-moss" : "bg-cream text-charcoal-light"
      )}
    >
      <Train className="h-3.5 w-3.5 flex-shrink-0" />
      <span className="font-medium">
        {isWalkable
          ? `${bcDist.walkMinutes}-min walk to BC Place`
          : `${bcDist.transitMinutes}-min transit to BC Place`}
      </span>
    </div>
  );
}
