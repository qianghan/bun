"use client";

import { MapPin } from "lucide-react";
import { NEIGHBORHOODS } from "@/domains/accommodation/seed/data";
import { cn } from "@/lib/utils";

interface NeighborhoodGuideProps {
  neighborhoodId: string;
}

export function NeighborhoodGuide({ neighborhoodId }: NeighborhoodGuideProps) {
  const neighborhood = NEIGHBORHOODS.find((n) => n.id === neighborhoodId);
  if (!neighborhood) return null;

  return (
    <div className="rounded-xl border border-sand bg-white p-4 space-y-3">
      <div className="flex items-start gap-2">
        <MapPin className="h-4 w-4 text-sage mt-0.5" />
        <div>
          <h3 className="text-sm font-semibold text-charcoal">{neighborhood.name}</h3>
          <p className="text-xs text-stone mt-0.5">{neighborhood.description}</p>
        </div>
      </div>

      {/* Vibe tags */}
      <div className="flex flex-wrap gap-1.5">
        {neighborhood.vibe.map((v) => (
          <span
            key={v}
            className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-sage/10 text-moss"
          >
            {v}
          </span>
        ))}
      </div>

      {/* Walk score */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs">
          <span className="text-stone">Walk Score</span>
          <span className="font-medium text-charcoal">{neighborhood.walkScore}/100</span>
        </div>
        <div className="h-1.5 rounded-full bg-cream overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              neighborhood.walkScore >= 80
                ? "bg-sage"
                : neighborhood.walkScore >= 60
                  ? "bg-terracotta-light"
                  : "bg-stone"
            )}
            style={{ width: `${neighborhood.walkScore}%` }}
          />
        </div>
      </div>

      {/* Highlights */}
      <div className="space-y-1">
        {neighborhood.highlights.map((h) => (
          <div key={h} className="flex items-center gap-2 text-xs text-charcoal-light">
            <span className="w-1 h-1 rounded-full bg-sage flex-shrink-0" />
            {h}
          </div>
        ))}
      </div>

      {/* Avg rate */}
      <div className="text-xs text-stone pt-1 border-t border-sand">
        Avg. nightly rate in this area: <span className="font-medium text-charcoal">${neighborhood.avgNightlyRate}</span>
      </div>
    </div>
  );
}
