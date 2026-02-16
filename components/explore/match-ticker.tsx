"use client";

import { MATCHES } from "@/domains/accommodation/seed/data";
import { HorizontalScroll } from "@/components/ui/horizontal-scroll";
import { formatDate } from "@/lib/utils";
import { Calendar, MapPin } from "lucide-react";

export function MatchTicker() {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-stone uppercase tracking-wider px-1">
        Vancouver Matches
      </h3>
      <HorizontalScroll>
        {MATCHES.map((match) => (
          <div
            key={match.id}
            className="flex-shrink-0 w-[200px] snap-start rounded-xl border border-sand bg-white p-3 space-y-2"
          >
            <div className="flex items-center gap-1.5 text-xs text-stone">
              <Calendar className="h-3 w-3" />
              <span>{formatDate(match.date)}</span>
              <span className="text-sage font-medium ml-auto">{match.time}</span>
            </div>
            <div className="text-sm font-semibold text-charcoal">
              {match.teamA} vs {match.teamB}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs px-2 py-0.5 rounded-full bg-cream text-charcoal-light font-medium">
                {match.stage}
              </span>
              <div className="flex items-center gap-1 text-xs text-stone">
                <MapPin className="h-3 w-3" />
                BC Place
              </div>
            </div>
          </div>
        ))}
      </HorizontalScroll>
    </div>
  );
}
