"use client";

import { useParams } from "next/navigation";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { Star, Zap, Shield } from "lucide-react";
import { MobileShell } from "@/components/ui/mobile-shell";
import { PageHeader } from "@/components/ui/page-header";
import { ImageGallery } from "@/components/confidence/image-gallery";
import { ConfidenceCard } from "@/components/confidence/confidence-card";
import { MatchDayPlanView } from "@/components/confidence/match-day-plan";
import { NeighborhoodGuide } from "@/components/confidence/neighborhood-guide";
import { PriceBreakdown } from "@/components/results/price-breakdown";
import { AmenityBadges } from "@/components/results/amenity-badges";
import { ZoneMap } from "@/components/explore/zone-map";
import { useIntent } from "@/lib/intent-context";
import { LISTINGS, MATCHES } from "@/domains/accommodation/seed/data";
import { generateAllMatchDayPlans } from "@/domains/accommodation/skills/generate-plan";
import { matchListings } from "@/domains/accommodation/skills/match-listings";
import type { GuestIntent } from "@/domains/accommodation/schema";
import { formatCurrency } from "@/lib/utils";

export default function ListingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state } = useIntent();

  const listing = LISTINGS.find((l) => l.id === id);

  const matchResult = useMemo(() => {
    if (!listing) return null;
    const intent: GuestIntent = state.currentIntent || {
      guestCount: 2,
      dateRange: null,
      budget: null,
      preferredNeighborhoods: [],
      targetMatches: [],
      teamAffiliation: null,
      amenityPreferences: [],
      priorities: [],
      transitPreference: "any",
    };
    const results = matchListings(intent, [listing], 1);
    return results[0] || null;
  }, [listing, state.currentIntent]);

  const matchDayPlans = useMemo(() => {
    if (!listing) return [];
    const matchIds = state.currentIntent?.targetMatches.length
      ? state.currentIntent.targetMatches
      : MATCHES.slice(0, 2).map((m) => m.id);
    return generateAllMatchDayPlans(listing, matchIds);
  }, [listing, state.currentIntent]);

  if (!listing) {
    return (
      <MobileShell>
        <PageHeader title="Not Found" showBack />
        <div className="flex items-center justify-center h-[60vh]">
          <p className="text-stone">Listing not found</p>
        </div>
      </MobileShell>
    );
  }

  const attrs = listing.attributes;
  const bcDist = attrs.venueDistances[0];

  return (
    <MobileShell>
      <PageHeader title="" showBack />

      <div className="space-y-4 pb-24">
        {/* Image Gallery */}
        <div className="px-4">
          <ImageGallery media={listing.media} propertyType={attrs.propertyType} />
        </div>

        {/* Title & basics */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 space-y-2"
        >
          <h1 className="text-xl font-bold text-charcoal leading-tight">{listing.title}</h1>
          <div className="flex items-center gap-3 text-sm text-stone">
            <span>
              {attrs.bedrooms > 0 ? `${attrs.bedrooms} bed` : "Studio"} · {attrs.bathrooms} bath · {attrs.maxGuests} guests
            </span>
            {listing.provider.rating && (
              <span className="flex items-center gap-0.5">
                <Star className="h-3.5 w-3.5 fill-terracotta text-terracotta" />
                {listing.provider.rating}
              </span>
            )}
          </div>
          <div className="flex gap-2">
            {attrs.superhost && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sage/10 text-moss text-xs font-medium">
                <Shield className="h-3 w-3" /> Superhost
              </span>
            )}
            {attrs.instantBook && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-terracotta/10 text-terracotta text-xs font-medium">
                <Zap className="h-3 w-3" /> Instant Book
              </span>
            )}
          </div>
        </motion.div>

        {/* Description */}
        <div className="px-4">
          <p className="text-sm text-charcoal-light leading-relaxed">{listing.description}</p>
        </div>

        {/* Confidence Card */}
        {matchResult && (
          <div className="px-4">
            <ConfidenceCard confidence={matchResult.confidence} />
          </div>
        )}

        {/* Match Day Plans */}
        {matchDayPlans.length > 0 && (
          <div className="px-4">
            <MatchDayPlanView plans={matchDayPlans} />
          </div>
        )}

        {/* Price Breakdown */}
        <div className="px-4">
          <div className="rounded-xl border border-sand bg-white p-4">
            <PriceBreakdown
              listing={listing}
              checkIn={state.currentIntent?.dateRange?.checkIn}
              checkOut={state.currentIntent?.dateRange?.checkOut}
            />
          </div>
        </div>

        {/* Amenities */}
        <div className="px-4">
          <div className="rounded-xl border border-sand bg-white p-4 space-y-2">
            <h3 className="text-sm font-semibold text-charcoal">Amenities</h3>
            <AmenityBadges amenities={attrs.amenities} />
          </div>
        </div>

        {/* Neighborhood Guide */}
        <div className="px-4">
          <NeighborhoodGuide neighborhoodId={attrs.neighborhood} />
        </div>

        {/* Map */}
        <div className="px-4">
          <ZoneMap
            center={listing.location}
            zoom={15}
            height="200px"
            showNeighborhoods={false}
            showStations
          />
        </div>

        {/* House Rules */}
        <div className="px-4">
          <div className="rounded-xl border border-sand bg-white p-4 space-y-2">
            <h3 className="text-sm font-semibold text-charcoal">House Rules</h3>
            <ul className="space-y-1">
              {attrs.houseRules.map((rule) => (
                <li key={rule} className="text-xs text-charcoal-light flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-stone flex-shrink-0" />
                  {rule}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Host Info */}
        <div className="px-4">
          <div className="rounded-xl border border-sand bg-white p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-sage/20 flex items-center justify-center text-moss font-semibold text-sm">
              {listing.provider.name.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-semibold text-charcoal">Hosted by {listing.provider.name}</p>
              <p className="text-xs text-stone">
                {listing.provider.responseRate ? `${listing.provider.responseRate}% response rate` : ""}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky CTA */}
      <div className="fixed bottom-16 left-1/2 -translate-x-1/2 w-full max-w-md px-4 py-3 bg-white/90 backdrop-blur border-t border-sand z-40">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-base font-bold text-charcoal">
              {formatCurrency(listing.pricing.basePrice.value)}
              <span className="text-xs font-normal text-stone"> /night</span>
            </p>
            {bcDist && (
              <p className="text-[10px] text-stone">
                {bcDist.walkMinutes <= 20 ? `${bcDist.walkMinutes}-min walk` : `${bcDist.transitMinutes}-min transit`} to BC Place
              </p>
            )}
          </div>
          <button className="px-6 py-2.5 rounded-lg bg-moss text-white font-medium text-sm hover:bg-moss/90 transition-colors">
            Book Inquiry
          </button>
        </div>
      </div>
    </MobileShell>
  );
}
