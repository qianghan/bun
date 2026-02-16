"use client";

import { AmenityBadges } from "@/components/results/amenity-badges";
import { formatCurrency } from "@/lib/utils";

interface ListingPreviewProps {
  title: string;
  description: string;
  propertyType: string;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  amenities: string[];
  basePrice: number;
  neighborhood: string;
  photos: string[];
}

export function ListingPreview({
  title,
  description,
  propertyType,
  bedrooms,
  bathrooms,
  maxGuests,
  amenities,
  basePrice,
  photos,
}: ListingPreviewProps) {
  return (
    <div className="rounded-xl border border-sand bg-white overflow-hidden">
      {/* Image */}
      <div className="h-48 bg-cream flex items-center justify-center overflow-hidden">
        {photos.length > 0 ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photos[0]} alt="Property" className="w-full h-full object-cover" />
        ) : (
          <div className="text-center text-stone">
            <div className="text-4xl mb-1">🏠</div>
            <p className="text-xs">{propertyType}</p>
          </div>
        )}
      </div>

      <div className="p-4 space-y-3">
        <div>
          <h3 className="text-base font-semibold text-charcoal">{title}</h3>
          <p className="text-xs text-stone mt-0.5">
            {bedrooms > 0 ? `${bedrooms} bed` : "Studio"} · {bathrooms} bath · {maxGuests} guests
          </p>
        </div>

        <p className="text-sm text-charcoal-light leading-relaxed line-clamp-3">{description}</p>

        <AmenityBadges amenities={amenities.slice(0, 6)} />

        <div className="flex items-center justify-between pt-2 border-t border-sand">
          <span className="text-lg font-bold text-charcoal">
            {formatCurrency(basePrice)}
            <span className="text-xs font-normal text-stone"> /night</span>
          </span>
        </div>
      </div>
    </div>
  );
}
