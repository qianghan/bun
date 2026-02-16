"use client";

import { Wifi, UtensilsCrossed, Car, Wind, Tv, Waves, Dumbbell, Shirt } from "lucide-react";

const AMENITY_ICONS: Record<string, React.ReactNode> = {
  WiFi: <Wifi className="h-3 w-3" />,
  Kitchen: <UtensilsCrossed className="h-3 w-3" />,
  Kitchenette: <UtensilsCrossed className="h-3 w-3" />,
  Parking: <Car className="h-3 w-3" />,
  AC: <Wind className="h-3 w-3" />,
  TV: <Tv className="h-3 w-3" />,
  Pool: <Waves className="h-3 w-3" />,
  Gym: <Dumbbell className="h-3 w-3" />,
  "Washer/Dryer": <Shirt className="h-3 w-3" />,
};

interface AmenityBadgesProps {
  amenities: string[];
}

export function AmenityBadges({ amenities }: AmenityBadgesProps) {
  return (
    <div className="flex flex-wrap gap-1">
      {amenities.map((amenity) => (
        <span
          key={amenity}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cream text-[10px] text-charcoal-light"
        >
          {AMENITY_ICONS[amenity] || null}
          {amenity}
        </span>
      ))}
    </div>
  );
}
