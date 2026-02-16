"use client";

import { motion } from "framer-motion";
import { Heart, Zap } from "lucide-react";
import Link from "next/link";
import type { AccommodationListing } from "@/domains/accommodation/types";
import type { MatchResult } from "@/kernel/schema/entity";
import { MatchScoreBadge } from "./match-score-badge";
import { MatchDayStrip } from "./match-day-strip";
import { AmenityBadges } from "./amenity-badges";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface ListingCardProps {
  result: MatchResult<AccommodationListing>;
  index?: number;
  onShortlist?: (id: string) => void;
  isShortlisted?: boolean;
}

export function ListingCard({ result, index = 0, onShortlist, isShortlisted }: ListingCardProps) {
  const { entity: listing, score, confidence, highlights } = result;
  const attrs = listing.attributes;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link
        href={`/listing/${listing.id}`}
        className="block rounded-xl border border-sand bg-white overflow-hidden hover:shadow-md transition-shadow"
      >
        {/* Image */}
        <div className="relative h-48 bg-cream overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/20" />
          <div className="absolute inset-0 flex items-center justify-center text-stone">
            <div className="text-center">
              <div className="text-4xl mb-1">🏠</div>
              <p className="text-xs opacity-70">{attrs.propertyType}</p>
            </div>
          </div>

          {/* Score badge */}
          <div className="absolute top-3 right-3">
            <MatchScoreBadge score={score.overall} />
          </div>

          {/* Shortlist button */}
          {onShortlist && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onShortlist(listing.id);
              }}
              className="absolute top-3 left-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur flex items-center justify-center"
              aria-label={isShortlisted ? "Remove from shortlist" : "Add to shortlist"}
            >
              <Heart
                className={cn("h-4 w-4", isShortlisted ? "fill-terracotta text-terracotta" : "text-charcoal")}
              />
            </button>
          )}

          {/* Highlights */}
          {highlights.length > 0 && (
            <div className="absolute bottom-2 left-2 flex gap-1">
              {highlights.slice(0, 2).map((h) => (
                <span
                  key={h}
                  className="px-2 py-0.5 text-[10px] rounded-full bg-white/90 backdrop-blur text-charcoal font-medium"
                >
                  {h}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-3 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-charcoal leading-tight line-clamp-2">
                {listing.title}
              </h3>
              <p className="text-xs text-stone mt-0.5">
                {attrs.bedrooms > 0 ? `${attrs.bedrooms} bed` : "Studio"} · {attrs.bathrooms} bath · {attrs.maxGuests} guests
              </p>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-sm font-bold text-charcoal">
                {formatCurrency(listing.pricing.basePrice.value)}
              </p>
              <p className="text-[10px] text-stone">/night</p>
            </div>
          </div>

          {/* Match day strip */}
          <MatchDayStrip listing={listing} />

          {/* Amenities */}
          <AmenityBadges amenities={attrs.amenities.slice(0, 5)} />

          {/* Bottom row */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1 text-xs text-stone">
              {attrs.superhost && (
                <span className="px-1.5 py-0.5 rounded bg-sage/10 text-moss font-medium text-[10px]">
                  Superhost
                </span>
              )}
              {attrs.instantBook && (
                <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-terracotta/10 text-terracotta font-medium text-[10px]">
                  <Zap className="h-2.5 w-2.5" />
                  Instant
                </span>
              )}
            </div>
            <span className="text-xs text-stone">
              {confidence.overall === "high" ? "Strong match" : confidence.overall === "medium" ? "Good match" : "Possible match"}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
