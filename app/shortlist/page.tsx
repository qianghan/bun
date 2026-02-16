"use client";

import { MobileShell } from "@/components/ui/mobile-shell";
import { PageHeader } from "@/components/ui/page-header";
import { ListingCard } from "@/components/results/listing-card";
import { useIntent } from "@/lib/intent-context";
import { LISTINGS } from "@/domains/accommodation/seed/data";
import { matchListings } from "@/domains/accommodation/skills/match-listings";
import { Heart } from "lucide-react";

export default function ShortlistPage() {
  const { state, removeFromShortlist } = useIntent();

  const shortlistedResults = state.shortlist
    .map((id) => {
      const listing = LISTINGS.find((l) => l.id === id);
      if (!listing) return null;
      const intent = state.currentIntent || {
        guestCount: 2, dateRange: null, budget: null,
        preferredNeighborhoods: [], targetMatches: [],
        teamAffiliation: null, amenityPreferences: [],
        priorities: [], transitPreference: "any" as const,
      };
      const results = matchListings(intent, [listing], 1);
      return results[0] || null;
    })
    .filter(Boolean);

  return (
    <MobileShell>
      <PageHeader title="Shortlist" />

      <div className="px-4 py-4 space-y-3">
        {shortlistedResults.length > 0 ? (
          shortlistedResults.map((result, i) => (
            <ListingCard
              key={result!.entity.id}
              result={result!}
              index={i}
              onShortlist={(id) => removeFromShortlist(id)}
              isShortlisted
            />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Heart className="h-12 w-12 text-sand mb-4" />
            <h2 className="text-lg font-semibold text-charcoal">No saved stays yet</h2>
            <p className="text-sm text-stone mt-1 max-w-[200px]">
              Tap the heart on any listing to save it here
            </p>
          </div>
        )}
      </div>
    </MobileShell>
  );
}
